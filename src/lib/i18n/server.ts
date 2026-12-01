/** Server-only entry points of the locale layer (K-321). See runtime.server.ts for how the locale travels. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, localizeHref, LOCALES, type Locale } from "./config";
import { getLocale, setRequestLocale } from "./runtime.server";

export { getLocale, runWithLocale } from "./runtime.server";

/** Reads app/[lang] and stores it for this request. First line of every layout, page and generateMetadata. */
export async function initLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  setRequestLocale(value);
  return value;
}

/** canonical + hreflang for an unprefixed path ("/sss"). Call after initLocale(). */
export function localeAlternates(path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localizeHref(getLocale(), path),
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [l, localizeHref(l, path)])),
      "x-default": localizeHref(DEFAULT_LOCALE, path),
    },
  };
}
