import type { Metadata } from "next";
import { LOCAL_FORUM_CAPABILITIES } from "./capabilities.ts";

/** One place decides whether forum pages are indexed: only when other people can see the posts (backend, K-372). */
export function forumRobots(): NonNullable<Metadata["robots"]> {
  return { index: LOCAL_FORUM_CAPABILITIES.sharedData, follow: true };
}
