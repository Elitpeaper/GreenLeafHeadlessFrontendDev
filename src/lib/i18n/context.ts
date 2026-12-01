"use client";

import { createContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./config.ts";

/** Browser/SSR side of the locale runtime. Provided by <LocaleProvider> (root layout) and <UiTextProvider>. */
export const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);
export const DictContext = createContext<Readonly<Record<string, unknown>>>({});
