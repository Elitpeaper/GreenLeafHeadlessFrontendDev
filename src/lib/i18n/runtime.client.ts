/**
 * "#i18n-runtime" for the client layer (SSR + browser); package.json › imports picks the file.
 * `use(Context)` may be called conditionally, so t()/formatPrice() work like plain functions — but only while rendering.
 * In event handlers and effects read the value during render first (useT(), useLocale()).
 */
import { use } from "react";
import type { Locale } from "./config.ts";
import { DictContext, LocaleContext } from "./context.ts";

/* eslint-disable react-hooks/rules-of-hooks -- `use` is allowed outside hooks/conditions; callers are render-time helpers */
export const getLocale = (): Locale => use(LocaleContext);
export const getDict = (): Readonly<Record<string, unknown>> => use(DictContext);
