"use client";

import { usePathname as useNextPathname } from "next/navigation";
import { useContext, type ReactNode } from "react";
import { stripLocale, type Locale } from "./config";
import { LocaleContext } from "./context";

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = (): Locale => useContext(LocaleContext);

/** Current path WITHOUT the locale prefix ("/urunler" in every language). Use instead of next/navigation's. */
export const usePathname = (): string => stripLocale(useNextPathname());
