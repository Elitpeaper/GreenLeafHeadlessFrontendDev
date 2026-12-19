import type { ForumCapabilities } from "./types.ts";

/** Capabilities of the in-browser adapter. Server code (robots metadata) imports this instead of the adapter. */
export const LOCAL_FORUM_CAPABILITIES: ForumCapabilities = { sharedData: false, premoderation: false };
