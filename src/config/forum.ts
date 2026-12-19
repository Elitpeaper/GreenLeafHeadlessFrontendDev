/**
 * Forum categories (K-372 §6.1). Structure only: titles and descriptions are ui-text `forum.category.<slug>.title|desc`.
 * The final list is a content decision (franchise list, K-336); adding a category = one row here + two ui-text keys x 3 languages.
 * Isomorphic and import-free (node:test loads it).
 */
export interface ForumCategoryDef {
  slug: string;
  order: number;
  /** Only moderators can open topics (announcements / rules). */
  staffOnly: boolean;
}

export const FORUM_CATEGORIES: readonly ForumCategoryDef[] = [
  { slug: "duyurular", order: 0, staffOnly: true },
  { slug: "cilt-bakimi", order: 1, staffOnly: false },
  { slug: "sac-ve-vucut", order: 2, staffOnly: false },
  { slug: "ev-ve-temizlik", order: 3, staffOnly: false },
  { slug: "setler-ve-kullanim", order: 4, staffOnly: false },
  { slug: "siparis-ve-uyelik", order: 5, staffOnly: false },
  { slug: "genel", order: 6, staffOnly: false },
];

/** Version of the forum rules text; stored with the member's acceptance (Consents.forumTermsVersion). */
export const FORUM_TERMS_VERSION = "2026-12";
