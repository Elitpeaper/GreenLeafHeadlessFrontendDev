/**
 * Local (in-browser) forum adapter — K-349, K-372 §6.4. The visitor's own topics/replies live in the same IndexedDB
 * store as the account (`forum:*` keys); the conversations of `sample-data.ts` (K-378) are merged in read-only.
 * Nothing is sent anywhere. Replace this file (and the line in index.ts) when the forum service is chosen.
 */
import { FORUM_CATEGORIES } from "../../config/forum";
import { membershipLevelOf } from "../account/levels";
import { randomHex } from "../account/local-crypto";
import { kvGet, kvKeys, kvSet } from "../account/local-store";
import { readHint } from "../account/session-hint";
import { replySchema, topicSchema, validate } from "../account/schemas";
import type { AccountErrorCode, AccountResult, Member } from "../account/types";
import { LOCAL_FORUM_CAPABILITIES } from "./capabilities";
import { SAMPLE_AUTHORS, SAMPLE_REPLIES, SAMPLE_TOPICS } from "./sample-data";
import { slugify, topicSegment } from "./slug";
import type { StoredReply, StoredTopic } from "./stored";
import {
  FORUM_LIMITS,
  type ForumAdapter,
  type ForumAuthor,
  type ForumCategory,
  type ForumPage,
  type ForumReply,
  type ForumReportInput,
  type ForumTopic,
  type ForumTopicQuery,
  type ForumTopicSummary,
} from "./types";

const ok = <T>(value: T): AccountResult<T> => ({ ok: true, value });
const fail = (error: AccountErrorCode, field?: string): { ok: false; error: AccountErrorCode; field?: string } => ({ ok: false, error, ...(field ? { field } : {}) });
const nowIso = () => new Date().toISOString();
const newId = (p: string) => `${p}${Date.now().toString(36)}${randomHex(2)}`;

/** Sample + visitor content ------------------------------------------------------------------------------------------ */
const userTopics = async () => (await kvGet<StoredTopic[]>("forum:topics")) ?? [];
const userReplies = async (topicId: string) => (await kvGet<StoredReply[]>(`forum:replies:${topicId}`)) ?? [];
const allTopics = async () => [...SAMPLE_TOPICS, ...(await userTopics())];
async function allReplies(topicId: string): Promise<StoredReply[]> {
  return [...SAMPLE_REPLIES.filter((r) => r.topicId === topicId), ...(await userReplies(topicId))].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

async function members(): Promise<Record<string, Member>> {
  return (await kvGet<Record<string, Member>>("members")) ?? {};
}

function authorOf(id: string, all: Record<string, Member>): ForumAuthor {
  const sample = SAMPLE_AUTHORS[id];
  if (sample) return sample;
  const m = all[id];
  // Deleted account: the screens print the localized "deleted member" label for id "deleted".
  if (!m) return { id: "deleted", displayName: "", avatarUrl: null, level: "site", roles: ["member"], official: false, joinedAt: nowIso() };
  return { id: m.id, displayName: m.displayName, avatarUrl: m.avatar?.thumb ?? null, level: membershipLevelOf(m), roles: m.roles, official: false, joinedAt: m.createdAt };
}

async function viewer(): Promise<Member | null> {
  const hint = readHint();
  return hint ? ((await members())[hint.memberId] ?? null) : null;
}

const helpedSet = async (memberId: string | null) => new Set<string>(memberId ? ((await kvGet<string[]>(`forum:helpful:${memberId}`)) ?? []) : []);

const fold = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const excerpt = (body: string) => (body.length > 180 ? `${body.slice(0, 177).trimEnd()}…` : body);

function summarize(t: StoredTopic, replies: StoredReply[], all: Record<string, Member>, helped: Set<string>): ForumTopicSummary {
  const visible = replies.filter((r) => r.status === "published");
  const last = visible.at(-1)?.createdAt ?? t.createdAt;
  return {
    id: t.id,
    slug: topicSegment(t.slugBase, t.id),
    categorySlug: t.categorySlug,
    title: t.title,
    excerpt: excerpt(t.body),
    author: authorOf(t.authorId, all),
    locale: t.locale,
    status: t.status,
    pinned: t.pinned,
    locked: t.locked,
    answered: t.acceptedReplyId !== null,
    replyCount: visible.length,
    helpfulCount: t.helpful + (helped.has(`topic:${t.id}`) ? 1 : 0),
    createdAt: t.createdAt,
    lastActivityAt: last > t.createdAt ? last : t.createdAt,
  };
}

function paginate<T>(items: T[], page = 1, pageSize = 20): ForumPage<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const p = Math.min(Math.max(1, page), pageCount);
  return { items: items.slice((p - 1) * pageSize, p * pageSize), total: items.length, page: p, pageCount };
}

async function guard<T>(fn: () => Promise<AccountResult<T>>): Promise<AccountResult<T>> {
  try {
    return await fn();
  } catch {
    return fail("unavailable");
  }
}

/** Write throttle (5 posts / 10 min) and "same text twice" guard. */
async function throttle(memberId: string, body: string): Promise<AccountResult<true> | null> {
  const recent = ((await kvGet<number[]>(`forum:rate:${memberId}`)) ?? []).filter((t) => Date.now() - t < 600_000);
  if (recent.length >= FORUM_LIMITS.postsPerTenMinutes) return fail("rate-limited");
  if ((await kvGet<string>(`forum:last:${memberId}`)) === body) return fail("invalid-input", "body");
  await kvSet(`forum:rate:${memberId}`, [...recent, Date.now()]);
  await kvSet(`forum:last:${memberId}`, body);
  return null;
}

export const localForumAdapter: ForumAdapter = {
  capabilities: LOCAL_FORUM_CAPABILITIES,

  async listCategories() {
    const topics = (await allTopics()).filter((t) => t.status === "published");
    const out: ForumCategory[] = [];
    for (const c of FORUM_CATEGORIES) {
      const mine = topics.filter((t) => t.categorySlug === c.slug);
      let lastActivityAt: string | null = null;
      for (const t of mine) {
        const last = (await allReplies(t.id)).filter((r) => r.status === "published").at(-1)?.createdAt ?? t.createdAt;
        const v = last > t.createdAt ? last : t.createdAt;
        if (!lastActivityAt || v > lastActivityAt) lastActivityAt = v;
      }
      out.push({ slug: c.slug, order: c.order, staffOnly: c.staffOnly, topicCount: mine.length, lastActivityAt });
    }
    return out.sort((a, b) => a.order - b.order);
  },

  async listTopics(query: ForumTopicQuery) {
    const all = await members();
    const helped = await helpedSet(readHint()?.memberId ?? null);
    const q = query.q ? fold(query.q.trim()) : "";
    const rows: ForumTopicSummary[] = [];
    for (const t of await allTopics()) {
      if (t.status !== "published") continue;
      if (query.categorySlug && t.categorySlug !== query.categorySlug) continue;
      if (query.locale && t.locale !== query.locale) continue;
      if (query.authorId && t.authorId !== query.authorId) continue;
      if (q && !fold(`${t.title} ${t.body}`).includes(q)) continue;
      const s = summarize(t, await allReplies(t.id), all, helped);
      if (query.sort === "cevapsiz" && s.replyCount > 0) continue;
      rows.push(s);
    }
    const byDate = query.sort === "yeni" || query.sort === "cevapsiz";
    rows.sort((a, b) => Number(b.pinned) - Number(a.pinned) || (byDate ? b.createdAt.localeCompare(a.createdAt) : b.lastActivityAt.localeCompare(a.lastActivityAt)));
    return paginate(rows, query.page, query.pageSize);
  },

  async getTopic(id) {
    const t = (await allTopics()).find((x) => x.id === id);
    if (!t) return null;
    const all = await members();
    const helped = await helpedSet(readHint()?.memberId ?? null);
    const hidden = t.status === "hidden" || t.status === "deleted";
    return { ...summarize(t, await allReplies(id), all, helped), body: hidden ? "" : t.body, editedAt: t.editedAt, acceptedReplyId: t.acceptedReplyId, productCodes: t.productCodes } satisfies ForumTopic;
  },

  async listReplies(topicId, page = 1) {
    const all = await members();
    const helped = await helpedSet(readHint()?.memberId ?? null);
    const rows: ForumReply[] = (await allReplies(topicId)).map((r) => ({
      id: r.id,
      topicId,
      author: authorOf(r.authorId, all),
      body: r.status === "published" ? r.body : "",
      status: r.status,
      helpfulCount: r.helpful + (helped.has(`reply:${r.id}`) ? 1 : 0),
      createdAt: r.createdAt,
      editedAt: r.editedAt,
    }));
    return paginate(rows, page, 50);
  },

  createTopic(input) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      const cat = FORUM_CATEGORIES.find((c) => c.slug === input.categorySlug);
      if (!cat || (cat.staffOnly && !me.roles.some((r) => r !== "member"))) return fail("invalid-input", "categorySlug");
      const v = validate(topicSchema, input);
      if (!v.ok) return fail("invalid-input", Object.keys(v.errors)[0]);
      const blocked = await throttle(me.id, v.value.body);
      if (blocked) return blocked as AccountResult<ForumTopic>;
      const topic: StoredTopic = {
        id: newId("u"),
        slugBase: slugify(v.value.title),
        categorySlug: cat.slug,
        title: v.value.title,
        body: v.value.body,
        authorId: me.id,
        locale: input.locale,
        status: "published",
        pinned: false,
        locked: false,
        acceptedReplyId: null,
        productCodes: input.productCodes.slice(0, FORUM_LIMITS.productCodesMax),
        helpful: 0,
        createdAt: nowIso(),
        editedAt: null,
      };
      await kvSet("forum:topics", [...(await userTopics()), topic]);
      const full = await localForumAdapter.getTopic(topic.id);
      return full ? ok(full) : fail("unknown");
    });
  },

  createReply({ topicId, body }) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      const topic = (await allTopics()).find((t) => t.id === topicId);
      if (!topic || topic.status !== "published") return fail("not-found");
      if (topic.locked) return fail("unavailable");
      const v = validate(replySchema, { body });
      if (!v.ok) return fail("invalid-input", "body");
      const blocked = await throttle(me.id, v.value.body);
      if (blocked) return blocked as AccountResult<ForumReply>;
      const reply: StoredReply = { id: newId("r"), topicId, authorId: me.id, body: v.value.body, status: "published", helpful: 0, createdAt: nowIso(), editedAt: null };
      await kvSet(`forum:replies:${topicId}`, [...(await userReplies(topicId)), reply]);
      return ok({ id: reply.id, topicId, author: authorOf(me.id, await members()), body: reply.body, status: "published", helpfulCount: 0, createdAt: reply.createdAt, editedAt: null } satisfies ForumReply);
    });
  },

  editPost({ type, id, body, title }) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      if (type === "topic") {
        const list = await userTopics();
        const t = list.find((x) => x.id === id);
        if (!t || t.authorId !== me.id) return fail("not-found");
        const v = validate(topicSchema, { title: title ?? t.title, body });
        if (!v.ok) return fail("invalid-input", Object.keys(v.errors)[0]);
        await kvSet("forum:topics", list.map((x) => (x.id === id ? { ...x, title: v.value.title, slugBase: slugify(v.value.title), body: v.value.body, editedAt: nowIso() } : x)));
        return ok(undefined);
      }
      for (const k of await kvKeys()) {
        if (!k.startsWith("forum:replies:")) continue;
        const list = (await kvGet<StoredReply[]>(k)) ?? [];
        const r = list.find((x) => x.id === id);
        if (!r) continue;
        if (r.authorId !== me.id) return fail("not-found");
        const v = validate(replySchema, { body });
        if (!v.ok) return fail("invalid-input", "body");
        await kvSet(k, list.map((x) => (x.id === id ? { ...x, body: v.value.body, editedAt: nowIso() } : x)));
        return ok(undefined);
      }
      return fail("not-found");
    });
  },

  deletePost({ type, id }) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      if (type === "topic") {
        const list = await userTopics();
        if (!list.some((x) => x.id === id && x.authorId === me.id)) return fail("not-found");
        await kvSet("forum:topics", list.map((x) => (x.id === id ? { ...x, status: "deleted" as const } : x)));
        return ok(undefined);
      }
      for (const k of await kvKeys()) {
        if (!k.startsWith("forum:replies:")) continue;
        const list = (await kvGet<StoredReply[]>(k)) ?? [];
        if (!list.some((x) => x.id === id && x.authorId === me.id)) continue;
        await kvSet(k, list.map((x) => (x.id === id ? { ...x, status: "deleted" as const } : x)));
        return ok(undefined);
      }
      return fail("not-found");
    });
  },

  markAnswer({ topicId, replyId }) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      const list = await userTopics();
      if (!list.some((x) => x.id === topicId && x.authorId === me.id)) return fail("not-found");
      await kvSet("forum:topics", list.map((x) => (x.id === topicId ? { ...x, acceptedReplyId: replyId } : x)));
      return ok(undefined);
    });
  },

  toggleHelpful({ type, id }) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      const key = `${type}:${id}`;
      const set = await helpedSet(me.id);
      const helpful = !set.has(key);
      if (helpful) set.add(key);
      else set.delete(key);
      await kvSet(`forum:helpful:${me.id}`, [...set]);
      const base = type === "topic" ? ((await allTopics()).find((t) => t.id === id)?.helpful ?? 0) : (SAMPLE_REPLIES.find((r) => r.id === id)?.helpful ?? 0);
      return ok({ helpful, count: base + (helpful ? 1 : 0) });
    });
  },

  report(input: ForumReportInput) {
    return guard(async () => {
      const me = await viewer();
      if (!me) return fail("not-signed-in");
      // Stored on this device only; nobody receives it until a moderation backend exists (K-372 §6.3).
      const list = (await kvGet<unknown[]>("forum:reports")) ?? [];
      await kvSet("forum:reports", [...list, { ...input, by: me.id, at: nowIso() }]);
      return ok(undefined);
    });
  },
};
