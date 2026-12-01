"use client";

/**
 * Client-side UI copy accessor. The dictionary is NOT imported here (that shipped ~10 KB gz of JSON in the shared
 * client chunk); the server picks the needed keys (`pickClientText`) and passes them to <UiTextProvider>.
 * Providers nest: a page may add its own keys (FinderPage) on top of StoreChrome's.
 * A missing key returns the key itself, same as the server `t()` — a test (`client-keys.test.ts`) keeps that from happening.
 */
import { useContext, useMemo, type ReactNode } from "react";
import { DictContext, LocaleContext } from "@/lib/i18n/context";
import { lookup, plural, type TextDict, type TextVars } from "./fill";

export function UiTextProvider({ dict, children }: { dict: TextDict; children: ReactNode }) {
  const parent = useContext(DictContext);
  const merged = useMemo(() => ({ ...parent, ...dict }), [parent, dict]);
  return <DictContext.Provider value={merged}>{children}</DictContext.Provider>;
}

export function useT() {
  const dict = useContext(DictContext) as TextDict;
  const locale = useContext(LocaleContext);
  return useMemo(
    () => ({
      t: (key: string, vars?: TextVars) => lookup(dict, key, vars),
      tc: (base: string, count: number, vars?: TextVars) => plural(dict, locale, base, count, vars),
    }),
    [dict, locale],
  );
}
