/**
 * Forum facade (K-120 pattern, K-372). Screens import ONLY from "@/lib/forum" and "@/lib/forum/hooks".
 * To move to a forum service: change the first line to the new adapter.
 */
export { localForumAdapter as forum } from "./local-adapter";
export * from "./types";
export { LOCAL_FORUM_CAPABILITIES as forumCapabilities } from "./capabilities";
export { slugify, topicIdOf, topicSegment } from "./slug";
export { linkify, type BodyPart } from "./linkify";
