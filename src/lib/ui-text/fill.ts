/** Pure text helpers shared by server (`index.ts`) and client (`client.tsx`) accessors. No dictionary import here. */
import type { Locale } from "../i18n/config.ts";

export type TextVars = Record<string, string | number>;

/** Fills "{name}" placeholders. Unknown placeholders are left as-is so missing vars are visible in review. */
export function fill(template: string, vars?: TextVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export type TextDict = Record<string, string>;

export function lookup(dict: TextDict, key: string, vars?: TextVars): string {
  const v = dict[key];
  return fill(typeof v === "string" ? v : key, vars);
}

/** Plural key by CLDR category: `_one`, `_few`, `_many` (Russian needs all of them), then `_other`, then the bare key. */
export function pluralKey(dict: Readonly<Record<string, unknown>>, locale: Locale, base: string, count: number): string {
  const exact = `${base}_${new Intl.PluralRules(locale).select(count)}`;
  if (exact in dict) return exact;
  return `${base}_other` in dict ? `${base}_other` : base;
}

export function plural(dict: TextDict, locale: Locale, base: string, count: number, vars?: TextVars): string {
  return lookup(dict, pluralKey(dict, locale, base, count), { count, ...vars });
}

/** Extra keys of the finder pages (FinderApp, EmailCard), provided by FinderPage on top of CLIENT_TEXT_PREFIXES. */
export const FINDER_TEXT_PREFIXES = ["finder.", "pv.example."] as const;

/** Key prefixes that client components read through `useT()`. The server picks exactly these into the provider. */
export const CLIENT_TEXT_PREFIXES = [
  "common.",
  "comingSoon.badge",
  "header.",
  "megaMenu.",
  "footer.link.",
  "cart.",
  "search.",
  "listing.",
  "favorites.",
  "blog.share.",
  "product.card.",
  "product.price.",
  "product.memberPrice.",
  "product.badge.",
  "product.pv.",
  "product.qty.",
] as const;

/** G-030 screens (sign-in, account area, forum) provide their own subset on top of the shell's (K-263). */
export const AUTH_TEXT_PREFIXES = ["auth."] as const;
export const MEMBER_TEXT_PREFIXES = ["auth.", "member."] as const;
export const FORUM_TEXT_PREFIXES = ["auth.", "forum."] as const;
