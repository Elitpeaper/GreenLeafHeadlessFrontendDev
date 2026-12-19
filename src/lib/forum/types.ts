/**
 * Forum contract (K-349, K-372). UI depends only on these types and the facade `src/lib/forum/index.ts` (G-030).
 * Kept separate from the account adapter on purpose: neither Medusa nor Shopify has a forum, so the forum backend
 * (self-hosted or third-party) can change independently. Whole feature behind `FORUM_ENABLED` (src/config/features.ts).
 * Spec: docs/teknik/UYELIK-TEKNIK-TASARIM.md §6.
 *
 * Bodies are PLAIN TEXT (line breaks kept, URLs auto-linked with rel="ugc nofollow noopener"). Never render as HTML.
 */
import type { AccountResult, IsoDateTime, MembershipLevel, MemberRole } from "@/lib/account/types";

export type ForumLocale = "tr" | "en" | "ru";

/** Categories are configuration (src/config/forum.ts), titles via ui-text `forum.category.<slug>.*`. */
export interface ForumCategory {
  slug: string;
  order: number;
  /** true -> only moderators can open topics (announcements / rules). */
  staffOnly: boolean;
  topicCount: number;
  lastActivityAt: IsoDateTime | null;
}

/** Public author card. Never contains e-mail, real surname or phone. */
export interface ForumAuthor {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  level: Exclude<MembershipLevel, "guest">;
  roles: MemberRole[];
  /** true for the site owner / franchise account ("Greenleaf Türkiye" badge). */
  official: boolean;
  joinedAt: IsoDateTime;
}

/**
 * published = visible · pending = waiting for pre-moderation (visible only to its author + moderators)
 * hidden = removed by a moderator (placeholder line shown) · deleted = removed by its author (placeholder line shown)
 */
export type ForumPostStatus = "published" | "pending" | "hidden" | "deleted";

export interface ForumTopicSummary {
  id: string;
  /** URL segment: `${slug}-${id}`; the id part is authoritative, a stale slug redirects. */
  slug: string;
  categorySlug: string;
  title: string;
  /** First ~180 chars of the body, plain text. */
  excerpt: string;
  author: ForumAuthor;
  locale: ForumLocale;
  status: ForumPostStatus;
  pinned: boolean;
  locked: boolean;
  /** Question & answer: the topic author marked a reply as the answer. */
  answered: boolean;
  replyCount: number;
  helpfulCount: number;
  createdAt: IsoDateTime;
  lastActivityAt: IsoDateTime;
}

export interface ForumTopic extends ForumTopicSummary {
  body: string;
  editedAt: IsoDateTime | null;
  acceptedReplyId: string | null;
  /** Up to 3 linked products (codes) rendered as product cards under the body. */
  productCodes: string[];
}

export interface ForumReply {
  id: string;
  topicId: string;
  author: ForumAuthor;
  body: string;
  status: ForumPostStatus;
  helpfulCount: number;
  createdAt: IsoDateTime;
  editedAt: IsoDateTime | null;
}

export type ForumTopicSort = "son-etkinlik" | "yeni" | "cevapsiz";

export interface ForumTopicQuery {
  categorySlug?: string;
  /** Default: current locale; null = all languages. */
  locale?: ForumLocale | null;
  sort?: ForumTopicSort;
  q?: string;
  authorId?: string;
  page?: number;
  pageSize?: number;
}

export interface ForumPage<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

export type ForumReportReason = "spam" | "hakaret" | "saglik-iddiasi" | "kisisel-veri" | "satis-reklam" | "diger";

export interface ForumReportInput {
  target: { type: "topic" | "reply"; id: string };
  reason: ForumReportReason;
  note: string | null;
}

export interface NewTopicInput {
  categorySlug: string;
  title: string;
  body: string;
  productCodes: string[];
  locale: ForumLocale;
}

export const FORUM_LIMITS = {
  titleMin: 10,
  titleMax: 120,
  bodyMin: 20,
  bodyMax: 5000,
  replyMin: 2,
  replyMax: 3000,
  productCodesMax: 3,
  /** Local adapter throttle; backend enforces its own. */
  postsPerTenMinutes: 5,
} as const;

export interface ForumCapabilities {
  /** Other people can see posts (false = this browser only, noindex). */
  sharedData: boolean;
  /** Posts go to `pending` first. */
  premoderation: boolean;
}

export interface ForumAdapter {
  readonly capabilities: ForumCapabilities;

  listCategories(): Promise<ForumCategory[]>;
  listTopics(query: ForumTopicQuery): Promise<ForumPage<ForumTopicSummary>>;
  getTopic(id: string): Promise<ForumTopic | null>;
  listReplies(topicId: string, page?: number): Promise<ForumPage<ForumReply>>;

  // Writing requires a session (facade checks; adapter re-checks).
  createTopic(input: NewTopicInput): Promise<AccountResult<ForumTopic>>;
  createReply(input: { topicId: string; body: string }): Promise<AccountResult<ForumReply>>;
  editPost(input: { type: "topic" | "reply"; id: string; body: string; title?: string }): Promise<AccountResult<void>>;
  deletePost(input: { type: "topic" | "reply"; id: string }): Promise<AccountResult<void>>;
  markAnswer(input: { topicId: string; replyId: string | null }): Promise<AccountResult<void>>;
  toggleHelpful(input: { type: "topic" | "reply"; id: string }): Promise<AccountResult<{ helpful: boolean; count: number }>>;
  report(input: ForumReportInput): Promise<AccountResult<void>>;

  // Moderation placeholders (no UI in G-030; types reserve the shape).
  moderate?(input: { type: "topic" | "reply"; id: string; action: "publish" | "hide" | "lock" | "unlock" | "pin" | "unpin" }): Promise<AccountResult<void>>;
}
