/**
 * Tiny session pointer (K-370 §3.2). The header reads ONLY this file (never the adapter, so IndexedDB stays out of the
 * first load). `gl-session-v1` lives in localStorage ("remember me", 30 days) or sessionStorage (until the browser
 * closes). Not authoritative: the facade re-validates against the adapter on hydration and clears it when stale.
 * No e-mail, no password, no token — only what the header paints.
 */
import { useSyncExternalStore } from "react";
import type { SessionHint } from "./types.ts";

export const SESSION_KEY = "gl-session-v1";
const EVENT = "gl-session-change";

export interface StoredHint extends SessionHint {
  remember: boolean;
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function parseHint(raw: string | null, now = Date.now()): StoredHint | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<StoredHint>;
    if (typeof v.memberId !== "string" || typeof v.displayName !== "string" || typeof v.expiresAt !== "string") return null;
    if (Date.parse(v.expiresAt) <= now) return null;
    return {
      memberId: v.memberId,
      displayName: v.displayName,
      avatarThumb: typeof v.avatarThumb === "string" ? v.avatarThumb : null,
      level: v.level === "greenleaf" ? "greenleaf" : "site",
      expiresAt: v.expiresAt,
      remember: v.remember === true,
    };
  } catch {
    return null;
  }
}

export function readHint(): StoredHint | null {
  return parseHint(readRaw());
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function writeHint(hint: SessionHint, remember: boolean): void {
  const value = JSON.stringify({ ...hint, remember } satisfies StoredHint);
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, value);
  } catch {
    /* storage blocked: the session just will not persist */
  }
  emit();
}

export function clearHint(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

/** Patches the visible fields (display name, avatar thumb, level) keeping the same expiry and storage. */
export function patchHint(patch: Partial<Pick<SessionHint, "displayName" | "avatarThumb" | "level">>): void {
  const cur = readHint();
  if (!cur) return;
  const { remember, ...rest } = cur;
  writeHint({ ...rest, ...patch }, remember);
}

export function subscribeHint(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

let cachedRaw: string | null | undefined;
let cachedValue: StoredHint | null = null;
function snapshot(): StoredHint | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parseHint(raw);
  }
  return cachedValue;
}

/** Header hook: null on the server and on the first client render (hydration-safe), then the stored hint. */
export function useSessionHint(): SessionHint | null {
  return useSyncExternalStore(subscribeHint, snapshot, () => null);
}
