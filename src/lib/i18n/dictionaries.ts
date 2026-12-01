/**
 * UI dictionaries per locale. Server-only: imported by runtime.server.ts; the client gets a picked subset as props.
 * Turkish = ui.tr.json over pending.tr.json. ui.en.json / ui.ru.json must hold every Turkish key with the same
 * {placeholders} (src/lib/i18n/translations.test.ts).
 */
import tr from "@data/content/ui.tr.json";
import en from "@data/content/ui.en.json";
import ru from "@data/content/ui.ru.json";
import pending from "@/lib/ui-text/pending.tr.json";
import type { Locale } from "./config";

export const dictionaries: Record<Locale, Readonly<Record<string, unknown>>> = {
  tr: { ...pending, ...tr },
  en,
  ru,
};
