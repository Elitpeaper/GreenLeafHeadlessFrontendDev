/**
 * "#i18n-runtime" for the react-server layer (Server Components, route handlers); package.json › imports picks the file.
 *
 * The locale is request-scoped, never a module variable (concurrent requests in different languages share the module):
 *  - Server Components: React cache() slot, filled by `await initLocale()` at the top of every layout, page and
 *    generateMetadata (./server.ts);
 *  - route handlers and generateStaticParams (no React request): runWithLocale().
 * Reading it before it is set throws on purpose: a forgotten initLocale() must break the build, not render Turkish.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { cache } from "react";
import type { Locale } from "./config";
import { dictionaries } from "./dictionaries";

const slot = cache((): { locale: Locale | null } => ({ locale: null }));
const storage = new AsyncLocalStorage<Locale>();

export function setRequestLocale(locale: Locale): void {
  slot().locale = locale;
}

export function runWithLocale<T>(locale: Locale, fn: () => T): T {
  return storage.run(locale, fn);
}

export function getLocale(): Locale {
  const locale = storage.getStore() ?? slot().locale;
  if (!locale) throw new Error("[i18n] locale is not set: call `await initLocale()` first (layout, page, generateMetadata) or use runWithLocale().");
  return locale;
}

export const getDict = (): Readonly<Record<string, unknown>> => dictionaries[getLocale()];
