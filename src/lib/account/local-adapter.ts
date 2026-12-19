/**
 * Local (in-browser) account adapter — K-349, K-370 §3.3. Everything lives in this browser: IndexedDB (`gl-account`)
 * plus the session pointer in storage. Nothing is sent anywhere: no fetch, no Server Action.
 * Replace this file (and the one line in index.ts) with a Medusa / Shopify adapter when the backend arrives;
 * the screens only know `AccountAdapter`.
 *
 * Honest limits: no e-mail can be sent (capabilities.outboundEmail = false) so verification and password reset continue
 * on the same device; hashing is PBKDF2 but anyone with the device can read IndexedDB (not a security boundary).
 */
import { CHANNEL, broadcast, kvDel, kvEntries, kvGet, kvKeys, kvSet } from "./local-store";
import { hashPassword, randomCode, randomHex, verifyPassword, type PasswordRecord } from "./local-crypto";
import { membershipLevelOf } from "./levels";
import { addressSchema, greenleafNoSchema, normalizeEmail, passwordMatchesEmail, passwordSchema, profileSchema, registerSchema, validate } from "./schemas";
import { clearHint, readHint, subscribeHint, writeHint } from "./session-hint";
import type {
  AccountAdapter,
  AccountErrorCode,
  AccountResult,
  Address,
  AvatarRef,
  Consents,
  GreenleafLink,
  Member,
  Session,
} from "./types";

const DAY = 86_400_000;
const REMEMBER_MS = 30 * DAY;
const SESSION_MS = DAY;
const CODE_MS = 24 * 3_600_000;
const RESET_MS = 30 * 60_000;
const MAX_ADDRESSES = 10;
const FAIL_KEY = "gl-login-fail";

const ok = <T>(value: T): AccountResult<T> => ({ ok: true, value });
const fail = (error: AccountErrorCode, field?: string): { ok: false; error: AccountErrorCode; field?: string } => ({ ok: false, error, ...(field ? { field } : {}) });
const now = () => new Date().toISOString();

type Members = Record<string, Member>;
interface CodeRecord {
  code: string;
  expiresAt: number;
}
interface ResetRecord {
  memberId: string;
  expiresAt: number;
}

async function members(): Promise<Members> {
  return (await kvGet<Members>("members")) ?? {};
}
const saveMembers = (m: Members) => kvSet("members", m);

function emptyConsents(version: string | null, marketing: boolean): Consents {
  return { privacyNoticeVersion: version, marketing, marketingAt: marketing ? now() : null, forumTermsVersion: null };
}

function toSession(member: Member, expiresAt: string): Session {
  return { member, level: membershipLevelOf(member), expiresAt };
}

/** Starts a session for `member` and returns it. */
function startSession(member: Member, remember: boolean): Session {
  const expiresAt = new Date(Date.now() + (remember ? REMEMBER_MS : SESSION_MS)).toISOString();
  const session = toSession(member, expiresAt);
  writeHint({ memberId: member.id, displayName: member.displayName, avatarThumb: member.avatar?.thumb ?? null, level: session.level, expiresAt }, remember);
  return session;
}

async function currentMember(): Promise<{ member: Member; all: Members } | null> {
  const hint = readHint();
  if (!hint) return null;
  const all = await members();
  const member = all[hint.memberId];
  return member ? { member, all } : null;
}

// ---- brute-force throttle (5 wrong passwords -> 60 s) --------------------------------------------------------------
interface FailState {
  count: number;
  until: number;
}
function readFail(): FailState {
  try {
    const v = JSON.parse(localStorage.getItem(FAIL_KEY) ?? "null") as FailState | null;
    return v && typeof v.count === "number" ? v : { count: 0, until: 0 };
  } catch {
    return { count: 0, until: 0 };
  }
}
const writeFail = (s: FailState) => {
  try {
    if (s.count === 0) localStorage.removeItem(FAIL_KEY);
    else localStorage.setItem(FAIL_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
};

/** Runs `fn`, turning storage failures (private mode, blocked IndexedDB) into the `unavailable` error. */
async function guard<T>(fn: () => Promise<AccountResult<T>>): Promise<AccountResult<T>> {
  try {
    return await fn();
  } catch {
    return fail("unavailable");
  }
}

const listeners = new Set<(s: Session | null) => void>();
async function notify() {
  const s = await localAccountAdapter.getSession();
  listeners.forEach((l) => l(s));
}

/** Device-only helper for the verify screen while no e-mail can be sent (see index.ts `deviceVerificationCode`). */
export async function peekVerificationCode(email: string): Promise<string | null> {
  const rec = await kvGet<CodeRecord>(`verify:${normalizeEmail(email)}`);
  return rec && rec.expiresAt > Date.now() ? rec.code : null;
}

async function issueCode(email: string): Promise<string> {
  const code = randomCode();
  await kvSet(`verify:${email}`, { code, expiresAt: Date.now() + CODE_MS } satisfies CodeRecord);
  return code;
}

export const localAccountAdapter: AccountAdapter = {
  capabilities: { outboundEmail: false, serverSession: false, sharedData: false, orders: false },

  async getSession() {
    try {
      const hint = readHint();
      if (!hint) return null;
      const all = await members();
      const member = all[hint.memberId];
      if (!member) {
        clearHint();
        return null;
      }
      return toSession(member, hint.expiresAt);
    } catch {
      return null;
    }
  },

  subscribe(listener) {
    listeners.add(listener);
    const off = subscribeHint(() => void notify());
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(CHANNEL);
      channel.onmessage = () => void notify();
    } catch {
      /* ignore */
    }
    return () => {
      listeners.delete(listener);
      off();
      channel?.close();
    };
  },

  register(input) {
    return guard(async () => {
      const v = validate(registerSchema, input);
      if (!v.ok) return fail("invalid-input", Object.keys(v.errors)[0]);
      const email = normalizeEmail(v.value.email);
      if (passwordMatchesEmail(input.password, email)) return fail("weak-password", "password");
      if (await kvGet<string>(`email:${email}`)) return fail("email-taken", "email");
      const all = await members();
      const id = `m_${randomHex(8)}`;
      const member: Member = {
        id,
        email,
        emailVerified: false,
        firstName: v.value.firstName,
        lastName: v.value.lastName,
        displayName: v.value.displayName,
        phone: null,
        avatar: null,
        createdAt: now(),
        roles: ["member"],
        greenleaf: { status: "none", memberNo: null, requestedAt: null, decidedAt: null },
        consents: emptyConsents(input.privacyNoticeVersion, input.marketing === true),
        locale: input.locale,
      };
      all[id] = member;
      await kvSet(`cred:${id}`, await hashPassword(input.password));
      await kvSet(`email:${email}`, id);
      await saveMembers(all);
      await issueCode(email);
      return ok({ member, needsVerification: true });
    });
  },

  verifyEmail({ email, code }) {
    return guard(async () => {
      const key = normalizeEmail(email);
      const rec = await kvGet<CodeRecord>(`verify:${key}`);
      if (!rec || rec.expiresAt < Date.now() || rec.code !== code.trim()) return fail("invalid-code", "code");
      const id = await kvGet<string>(`email:${key}`);
      const all = await members();
      const member = id ? all[id] : undefined;
      if (!id || !member) return fail("not-found");
      member.emailVerified = true;
      await saveMembers(all);
      await kvDel(`verify:${key}`);
      const session = startSession(member, false);
      broadcast("session");
      return ok(session);
    });
  },

  resendVerification(email) {
    return guard(async () => {
      const key = normalizeEmail(email);
      if (await kvGet<string>(`email:${key}`)) await issueCode(key);
      return ok(undefined);
    });
  },

  signIn(input) {
    return guard(async () => {
      const f = readFail();
      if (f.until > Date.now()) return fail("rate-limited", String(Math.ceil((f.until - Date.now()) / 1000)));
      const email = normalizeEmail(input.email);
      const id = await kvGet<string>(`email:${email}`);
      const cred = id ? await kvGet<PasswordRecord>(`cred:${id}`) : undefined;
      // Always derive once so a missing account costs the same time as a wrong password.
      const good = cred ? await verifyPassword(input.password, cred) : (await hashPassword(input.password, 1000), false);
      if (!good || !id) {
        const count = f.count + 1;
        writeFail(count >= 5 ? { count: 0, until: Date.now() + 60_000 } : { count, until: 0 });
        return count >= 5 ? fail("rate-limited", "60") : fail("invalid-credentials");
      }
      writeFail({ count: 0, until: 0 });
      const member = (await members())[id];
      if (!member) return fail("invalid-credentials");
      if (!member.emailVerified) return fail("email-not-verified", member.email);
      const session = startSession(member, input.remember);
      broadcast("session");
      return ok(session);
    });
  },

  async signOut() {
    clearHint();
    broadcast("session");
  },

  requestPasswordReset(email) {
    return guard(async () => {
      const id = await kvGet<string>(`email:${normalizeEmail(email)}`);
      if (!id) return ok<{ deviceToken: string | null }>({ deviceToken: null });
      const token = randomHex(16);
      await kvSet(`reset:${token}`, { memberId: id, expiresAt: Date.now() + RESET_MS } satisfies ResetRecord);
      return ok<{ deviceToken: string | null }>({ deviceToken: token });
    });
  },

  resetPassword({ token, newPassword }) {
    return guard(async () => {
      const rec = await kvGet<ResetRecord>(`reset:${token}`);
      if (!rec || rec.expiresAt < Date.now()) return fail("token-expired");
      const v = validate(passwordSchema, newPassword);
      if (!v.ok) return fail("weak-password", "password");
      const member = (await members())[rec.memberId];
      if (!member) return fail("not-found");
      if (passwordMatchesEmail(newPassword, member.email)) return fail("weak-password", "password");
      await kvSet(`cred:${member.id}`, await hashPassword(newPassword));
      for (const k of await kvKeys()) if (k.startsWith("reset:")) await kvDel(k);
      writeFail({ count: 0, until: 0 });
      return ok(undefined);
    });
  },

  changePassword({ current, next }) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const cred = await kvGet<PasswordRecord>(`cred:${cur.member.id}`);
      if (!cred || !(await verifyPassword(current, cred))) return fail("invalid-credentials", "current");
      if (!validate(passwordSchema, next).ok || passwordMatchesEmail(next, cur.member.email)) return fail("weak-password", "next");
      await kvSet(`cred:${cur.member.id}`, await hashPassword(next));
      return ok(undefined);
    });
  },

  updateProfile(patch) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const { locale, phone, ...names } = patch;
      const v = validate(profileSchema, { ...names, ...(phone ? { phone } : {}) });
      if (!v.ok) return fail("invalid-input", Object.keys(v.errors)[0]);
      const nextPhone = phone === undefined ? cur.member.phone : phone ? (v.value.phone ?? null) : null;
      const next: Member = { ...cur.member, ...v.value, phone: nextPhone, ...(locale ? { locale } : {}) };
      cur.all[next.id] = next;
      await saveMembers(cur.all);
      const hint = readHint();
      if (hint) writeHint({ memberId: next.id, displayName: next.displayName, avatarThumb: next.avatar?.thumb ?? null, level: hint.level, expiresAt: hint.expiresAt }, hint.remember);
      broadcast("profile");
      return ok(next);
    });
  },

  setAvatar({ image, thumb }) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      if (image.size > 2_000_000) return fail("file-too-large");
      await kvSet(`avatar:${cur.member.id}`, image);
      const ref: AvatarRef = { id: cur.member.id, thumb, updatedAt: now() };
      cur.all[cur.member.id] = { ...cur.member, avatar: ref };
      await saveMembers(cur.all);
      const hint = readHint();
      if (hint) writeHint({ memberId: cur.member.id, displayName: cur.member.displayName, avatarThumb: thumb, level: hint.level, expiresAt: hint.expiresAt }, hint.remember);
      broadcast("profile");
      return ok(ref);
    });
  },

  removeAvatar() {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      await kvDel(`avatar:${cur.member.id}`);
      cur.all[cur.member.id] = { ...cur.member, avatar: null };
      await saveMembers(cur.all);
      const hint = readHint();
      if (hint) writeHint({ memberId: cur.member.id, displayName: cur.member.displayName, avatarThumb: null, level: hint.level, expiresAt: hint.expiresAt }, hint.remember);
      broadcast("profile");
      return ok(undefined);
    });
  },

  async getAvatarUrl(ref) {
    try {
      const blob = await kvGet<Blob>(`avatar:${ref.id}`);
      return blob ? URL.createObjectURL(blob) : null;
    } catch {
      return null;
    }
  },

  updateConsents(patch) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const consents: Consents = { ...cur.member.consents };
      if (typeof patch.marketing === "boolean" && patch.marketing !== consents.marketing) {
        consents.marketing = patch.marketing;
        consents.marketingAt = now();
      }
      if (patch.forumTermsVersion !== undefined) consents.forumTermsVersion = patch.forumTermsVersion;
      const next = { ...cur.member, consents };
      cur.all[next.id] = next;
      await saveMembers(cur.all);
      return ok(next);
    });
  },

  requestGreenleafLink(memberNo) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const v = validate(greenleafNoSchema, memberNo);
      if (!v.ok) return fail("invalid-input", "memberNo");
      // Stays "pending" for good locally: approval is the franchise's / backend's job (K-374).
      const link: GreenleafLink = { status: "pending", memberNo: v.value, requestedAt: now(), decidedAt: null };
      cur.all[cur.member.id] = { ...cur.member, greenleaf: link };
      await saveMembers(cur.all);
      return ok(link);
    });
  },

  listAddresses() {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      return ok((await kvGet<Address[]>(`addresses:${cur.member.id}`)) ?? []);
    });
  },

  saveAddress(input) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const v = validate(addressSchema, input);
      if (!v.ok) return fail("invalid-input", Object.keys(v.errors)[0]);
      const list = (await kvGet<Address[]>(`addresses:${cur.member.id}`)) ?? [];
      const existing = input.id ? list.find((a) => a.id === input.id) : undefined;
      if (!existing && list.length >= MAX_ADDRESSES) return fail("invalid-input", "limit");
      const address: Address = {
        id: existing?.id ?? `a_${randomHex(6)}`,
        ...v.value,
        neighbourhood: input.neighbourhood?.trim() || null,
        postalCode: input.postalCode?.trim() || null,
        isDefault: input.isDefault || list.length === 0 || (existing?.isDefault ?? false),
      };
      let next = existing ? list.map((a) => (a.id === address.id ? address : a)) : [...list, address];
      if (address.isDefault) next = next.map((a) => ({ ...a, isDefault: a.id === address.id }));
      await kvSet(`addresses:${cur.member.id}`, next);
      return ok(address);
    });
  },

  deleteAddress(id) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      let next = ((await kvGet<Address[]>(`addresses:${cur.member.id}`)) ?? []).filter((a) => a.id !== id);
      if (next.length && !next.some((a) => a.isDefault)) next = next.map((a, i) => ({ ...a, isDefault: i === 0 }));
      await kvSet(`addresses:${cur.member.id}`, next);
      return ok(undefined);
    });
  },

  // Checkout is closed (K-068): no orders can exist, and no sample orders are ever shown (K-018 spirit).
  async listOrders() {
    return (await currentMember()) ? ok([]) : fail("not-signed-in");
  },
  async getOrder() {
    return (await currentMember()) ? fail("not-found") : fail("not-signed-in");
  },

  // Campaign details come from the campaigns facade (other developer); nothing is stored per member locally.
  async getMemberCampaignDetails() {
    return (await currentMember()) ? fail("not-found") : fail("not-signed-in");
  },

  exportData() {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const id = cur.member.id;
      const topics: unknown[] = [];
      const replies: unknown[] = [];
      for (const [k, v] of await kvEntries()) {
        if (k === "forum:topics" && Array.isArray(v)) topics.push(...v.filter((t: { authorId?: string }) => t.authorId === id));
        else if (k.startsWith("forum:replies:") && Array.isArray(v)) replies.push(...v.filter((r: { authorId?: string }) => r.authorId === id));
      }
      const data = {
        exportedAt: now(),
        member: cur.member,
        addresses: (await kvGet<Address[]>(`addresses:${id}`)) ?? [],
        forum: { topics, replies },
      };
      return ok(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    });
  },

  deleteAccount({ password }) {
    return guard(async () => {
      const cur = await currentMember();
      if (!cur) return fail("not-signed-in");
      const id = cur.member.id;
      const cred = await kvGet<PasswordRecord>(`cred:${id}`);
      if (!cred || !(await verifyPassword(password, cred))) return fail("invalid-credentials", "password");
      for (const k of await kvKeys()) {
        if (k === `cred:${id}` || k === `avatar:${id}` || k === `addresses:${id}` || k === `forum:helpful:${id}` || k === `forum:rate:${id}` || k === `email:${cur.member.email}` || k === `verify:${cur.member.email}`) await kvDel(k);
        if (k.startsWith("reset:")) {
          const r = await kvGet<ResetRecord>(k);
          if (r?.memberId === id) await kvDel(k);
        }
      }
      delete cur.all[id];
      await saveMembers(cur.all);
      clearHint();
      try {
        localStorage.removeItem(FAIL_KEY);
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k?.startsWith("gl-forum-draft:")) sessionStorage.removeItem(k);
        }
      } catch {
        /* ignore */
      }
      broadcast("session");
      return ok(undefined);
    });
  },
};
