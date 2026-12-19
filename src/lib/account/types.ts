import type { CampaignMemberDetails } from "@/lib/campaigns/types";

/**
 * Account contract (K-349, K-370). The UI depends ONLY on these types and on the facade in `src/lib/account/index.ts`
 * (written in G-030). Today an in-browser adapter implements `AccountAdapter`; when a backend (Medusa / Shopify) arrives,
 * only the adapter file changes. Spec: docs/teknik/UYELIK-TEKNIK-TASARIM.md §3.
 *
 * Rules:
 *  - No plaintext password ever leaves the form handler or is stored; adapters receive it, derive/forward, forget it.
 *  - Every adapter method is async and returns `AccountResult` (never throws for expected failures).
 *  - No Server Actions / fetch to our own server while the local adapter is active (K-349: data is not sent anywhere).
 */

/** ISO 8601 string with offset, e.g. "2026-12-18T10:00:00+03:00". */
export type IsoDateTime = string;

// ---------------------------------------------------------------------------------------------------------------------
// Membership level (S-074a is open: the UI must support both readings)
// ---------------------------------------------------------------------------------------------------------------------

/**
 * guest     = not signed in
 * site      = signed-in site member (K-337)
 * greenleaf = site member whose official Greenleaf membership the franchise approved
 */
export type MembershipLevel = "guest" | "site" | "greenleaf";

export type GreenleafLinkStatus = "none" | "pending" | "approved" | "rejected";

export interface GreenleafLink {
  status: GreenleafLinkStatus;
  /** Official Greenleaf member number the user typed; verified by the franchise/backend, never by the browser. */
  memberNo: string | null;
  requestedAt: IsoDateTime | null;
  decidedAt: IsoDateTime | null;
}

export type MemberRole = "member" | "moderator" | "admin";

// ---------------------------------------------------------------------------------------------------------------------
// Member / profile
// ---------------------------------------------------------------------------------------------------------------------

export interface AvatarRef {
  /** Opaque id. Local adapter: IndexedDB key; backend: file id / URL path. Resolve with `adapter.getAvatarUrl()`. */
  id: string;
  /** Small data URL (96 px webp, ≤ 6 KB) cached for the header so it can paint without loading the adapter. */
  thumb: string | null;
  updatedAt: IsoDateTime;
}

export interface Consents {
  /** KVKK aydınlatma metni read (not a consent, a record of which text version was shown). */
  privacyNoticeVersion: string | null;
  /** Explicit, separate, opt-in: commercial e-mail / SMS (İYS). Default false, never pre-checked. */
  marketing: boolean;
  marketingAt: IsoDateTime | null;
  /** Forum terms accepted (only needed before the first post). */
  forumTermsVersion: string | null;
}

export interface Member {
  id: string;
  email: string;
  emailVerified: boolean;
  firstName: string;
  lastName: string;
  /** Public name in the forum and the header. Never the e-mail. */
  displayName: string;
  phone: string | null;
  avatar: AvatarRef | null;
  createdAt: IsoDateTime;
  roles: MemberRole[];
  greenleaf: GreenleafLink;
  consents: Consents;
  locale: "tr" | "en" | "ru";
}

export interface Session {
  member: Member;
  /** Derived by the facade (`membershipLevelOf`), stored for convenience. */
  level: Exclude<MembershipLevel, "guest">;
  expiresAt: IsoDateTime;
}

/**
 * Tiny, non-sensitive hint kept in localStorage (`gl-session-v1`) so the header can show "signed in" + avatar
 * without importing the adapter. Never authoritative: the facade re-validates on hydration.
 */
export interface SessionHint {
  memberId: string;
  displayName: string;
  avatarThumb: string | null;
  level: Exclude<MembershipLevel, "guest">;
  expiresAt: IsoDateTime;
}

// ---------------------------------------------------------------------------------------------------------------------
// Addresses and orders
// ---------------------------------------------------------------------------------------------------------------------

export interface Address {
  id: string;
  /** "Ev", "İş" ... free text, ≤ 30 chars. */
  label: string;
  fullName: string;
  phone: string;
  /** One of the 81 provinces (static list). */
  province: string;
  district: string;
  neighbourhood: string | null;
  line1: string;
  postalCode: string | null;
  isDefault: boolean;
}

export type AddressInput = Omit<Address, "id">;

export type OrderStatus = "received" | "preparing" | "shipped" | "delivered" | "cancelled" | "returned";

export interface OrderLine {
  code: string;
  name: string;
  qty: number;
  /** Kuruş (integer) — same unit as cart totals. */
  unitPrice: number;
  pv: number | null;
}

export interface OrderSummary {
  no: string;
  createdAt: IsoDateTime;
  status: OrderStatus;
  itemCount: number;
  total: number;
  totalPv: number | null;
}

export interface OrderDetail extends OrderSummary {
  lines: OrderLine[];
  shippingAddress: Address;
  trackingUrl: string | null;
}

// ---------------------------------------------------------------------------------------------------------------------
// Inputs, results, errors
// ---------------------------------------------------------------------------------------------------------------------

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  displayName: string;
  marketing: boolean;
  privacyNoticeVersion: string;
  locale: Member["locale"];
}

export interface SignInInput {
  email: string;
  password: string;
  /** true -> 30 days; false -> ends with the browser session. */
  remember: boolean;
}

export type ProfilePatch = Partial<Pick<Member, "firstName" | "lastName" | "displayName" | "phone" | "locale">>;

/** Maps 1:1 to ui-text keys `auth.error.<code>`. Messages never reveal whether an e-mail is registered (except register). */
export type AccountErrorCode =
  | "invalid-input"
  | "email-taken"
  | "invalid-credentials"
  | "email-not-verified"
  | "invalid-code"
  | "token-expired"
  | "rate-limited"
  | "weak-password"
  | "file-too-large"
  | "file-type"
  | "not-signed-in"
  | "not-found"
  | "unavailable"
  | "unknown";

export type AccountResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: AccountErrorCode; field?: string };

export interface AccountCapabilities {
  /** Real e-mails can be sent (verification, reset). false -> local flows continue on the same device. */
  outboundEmail: boolean;
  /** Session lives in an httpOnly cookie readable on the server (protected pages could be gated server-side). */
  serverSession: boolean;
  /** Data is shared across devices/users (false = this browser only). Drives the "only on this device" notice. */
  sharedData: boolean;
  /** Orders can exist (checkout open). */
  orders: boolean;
}

// ---------------------------------------------------------------------------------------------------------------------
// Adapter
// ---------------------------------------------------------------------------------------------------------------------

export interface AccountAdapter {
  readonly capabilities: AccountCapabilities;

  getSession(): Promise<Session | null>;
  /** Cross-tab / cross-component change notifications. Returns unsubscribe. */
  subscribe(listener: (session: Session | null) => void): () => void;

  register(input: RegisterInput): Promise<AccountResult<{ member: Member; needsVerification: boolean }>>;
  /** `code` from the e-mail, or (local adapter, outboundEmail=false) the device token returned by `register`. */
  verifyEmail(input: { email: string; code: string }): Promise<AccountResult<Session>>;
  resendVerification(email: string): Promise<AccountResult<void>>;

  signIn(input: SignInInput): Promise<AccountResult<Session>>;
  signOut(): Promise<void>;

  /** Always resolves ok (no account enumeration). `deviceToken` is set only when outboundEmail=false. */
  requestPasswordReset(email: string): Promise<AccountResult<{ deviceToken: string | null }>>;
  resetPassword(input: { token: string; newPassword: string }): Promise<AccountResult<void>>;
  changePassword(input: { current: string; next: string }): Promise<AccountResult<void>>;

  updateProfile(patch: ProfilePatch): Promise<AccountResult<Member>>;
  /** `image` is already cropped/resized by the client pipeline (512 px webp) + its 96 px thumb data URL. */
  setAvatar(input: { image: Blob; thumb: string }): Promise<AccountResult<AvatarRef>>;
  removeAvatar(): Promise<AccountResult<void>>;
  /** Local: object URL (caller revokes). Backend: absolute URL. */
  getAvatarUrl(ref: AvatarRef): Promise<string | null>;

  updateConsents(patch: Partial<Pick<Consents, "marketing" | "forumTermsVersion">>): Promise<AccountResult<Member>>;
  requestGreenleafLink(memberNo: string): Promise<AccountResult<GreenleafLink>>;

  listAddresses(): Promise<AccountResult<Address[]>>;
  saveAddress(input: AddressInput & { id?: string }): Promise<AccountResult<Address>>;
  deleteAddress(id: string): Promise<AccountResult<void>>;

  listOrders(): Promise<AccountResult<OrderSummary[]>>;
  getOrder(no: string): Promise<AccountResult<OrderDetail>>;

  /** Members-only campaign body + code; only for eligible members (K-373). */
  getMemberCampaignDetails(id: string): Promise<AccountResult<CampaignMemberDetails>>;

  /** KVKK: export everything stored about the member (JSON). */
  exportData(): Promise<AccountResult<Blob>>;
  /** KVKK: erase the account and everything tied to it (local: IndexedDB records, avatar, session). */
  deleteAccount(input: { password: string }): Promise<AccountResult<void>>;
}
