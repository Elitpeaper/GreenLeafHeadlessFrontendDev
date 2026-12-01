/**
 * Locales (K-321). Pure and dependency-free: safe in server, client, next.config-like scripts and node:test.
 * Turkish is the default and has no URL prefix; English lives under /en, Russian under /ru. Path segments stay the same
 * in every language (/en/urunler), so switching the language only changes the prefix.
 */
export const LOCALES = ["tr", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "tr";

/** Language names are always shown in their own language. */
export const LOCALE_NAMES: Record<Locale, string> = { tr: "Türkçe", en: "English", ru: "Русский" };
/** BCP 47 tags for Intl formatters. */
export const INTL_TAGS: Record<Locale, string> = { tr: "tr-TR", en: "en-US", ru: "ru-RU" };
export const OG_LOCALES: Record<Locale, string> = { tr: "tr_TR", en: "en_US", ru: "ru_RU" };

export const isLocale = (v: string | null | undefined): v is Locale => (LOCALES as readonly string[]).includes(v ?? "");

/** "/urunler?x=1" -> "/en/urunler?x=1". Turkish, external, hash-only and already prefixed hrefs are returned as they are. */
export function localizeHref(locale: Locale, href: string): string {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//") || /^\/(en|ru|api)(?=[/?#]|$)/.test(href)) return href;
  return `/${locale}${/^\/(?=[?#]|$)/.test(href) ? href.slice(1) : href}`;
}

/**
 * "/en/urunler" -> "/urunler", "/ru" -> "/". Also strips the internal "/tr" prefix: Turkish pages are served through a
 * rewrite, so usePathname() can report "/tr/…" while prerendering and "/…" in the browser.
 */
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(tr|en|ru)(?=\/|$)/, "") || "/";
}
