/**
 * UI copy accessor (MIKRO-METIN / data/content/ui.tr.json, owner icerik-editoru).
 * Language-aware (K-321): "#i18n-runtime" reads the request's dictionary on the server and the provided subset in the
 * client layer, so modules rendered on both sides may import this file. Render-time only: "use client" components with
 * event handlers use `useT()` from ./client. The subset is `pickClientText()` (StoreChrome, FinderPage).
 *
 * Added by frontend-gelistirici (no helper existed). Ownership: frontend-mimar may move/reshape — keep `t`, `tc`.
 * Dictionaries: src/lib/i18n/dictionaries.ts (Turkish = pending.tr.json under ui.tr.json).
 */
import { getDict, getLocale } from "#i18n-runtime";
import { CLIENT_TEXT_PREFIXES, fill, pluralKey, type TextVars } from "./fill";

export { fill };
export type { TextVars };

/** String entries whose key starts with a client prefix — the payload for <UiTextProvider>. */
export function pickClientText(prefixes: readonly string[] = CLIENT_TEXT_PREFIXES): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(getDict())) {
    if (typeof v === "string" && prefixes.some((p) => k.startsWith(p))) out[k] = v;
  }
  return out;
}

/** Text by key. A missing key returns the key itself (visible in review, never crashes). */
export function t(key: string, vars?: TextVars): string {
  const v = getDict()[key];
  return fill(typeof v === "string" ? v : key, vars);
}

/** Plural: picks `${base}_one` / `${base}_other`, `{count}` filled automatically. */
export function tc(base: string, count: number, vars?: TextVars): string {
  return t(pluralKey(getDict(), getLocale(), base, count), { count, ...vars });
}

/**
 * Structured copy by key (FAQ arrays, `pv.business.plan` ...). Returns `fallback` (default null) when the key is
 * missing or holds a plain string. The caller owns the shape `T`; validate before rendering optional parts.
 */
export function tRaw<T>(key: string): T | null;
export function tRaw<T>(key: string, fallback: T): T;
export function tRaw<T>(key: string, fallback: T | null = null): T | null {
  const v = getDict()[key];
  return v !== undefined && typeof v !== "string" ? (v as T) : fallback;
}
