import type { ForumLocale, ForumPostStatus } from "./types";

/** Shapes kept in IndexedDB (`forum:topics`, `forum:replies:<topicId>`) and used by the sample data. Local adapter only. */
export interface StoredTopic {
  id: string;
  slugBase: string;
  categorySlug: string;
  title: string;
  body: string;
  authorId: string;
  locale: ForumLocale;
  status: ForumPostStatus;
  pinned: boolean;
  locked: boolean;
  acceptedReplyId: string | null;
  productCodes: string[];
  helpful: number;
  createdAt: string;
  editedAt: string | null;
}

export interface StoredReply {
  id: string;
  topicId: string;
  authorId: string;
  body: string;
  status: ForumPostStatus;
  helpful: number;
  createdAt: string;
  editedAt: string | null;
}
