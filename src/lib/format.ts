/**
 * Display formatters (server + client, language-aware; render-time only unless `locale` is passed).
 * K-059: "₺1.299,90"; whole amounts without kuruş: "₺1.300". No rounding of the source value (K-013).
 * Prices are TRY in every language; only the notation changes: EN "₺1,299.90", RU "1 299,90 ₺" (K-321).
 */
import { getLocale } from "#i18n-runtime";
import { INTL_TAGS, type Locale } from "./i18n/config.ts";

const cache = new Map<string, Intl.NumberFormat>();
function formatter(locale: Locale, kind: "whole" | "cents" | "pv"): Intl.NumberFormat {
  const key = `${locale}:${kind}`;
  let f = cache.get(key);
  if (!f) {
    const digits = kind === "cents" ? 2 : 0;
    f = new Intl.NumberFormat(
      INTL_TAGS[locale],
      kind === "pv"
        ? { maximumFractionDigits: 2 }
        : { style: "currency", currency: "TRY", currencyDisplay: "narrowSymbol", minimumFractionDigits: digits, maximumFractionDigits: digits },
    );
    cache.set(key, f);
  }
  return f;
}

/** Rounds away binary float noise (e.g. 0.1 + 0.2) before deciding whole vs. kuruş. */
const cents = (value: number) => Math.round(value * 100);

export function formatPrice(value: number, locale: Locale = getLocale()): string {
  const c = cents(value);
  return formatter(locale, c % 100 === 0 ? "whole" : "cents").format(c / 100);
}

/** "0,5" (EN "0.5") */
export const formatPv = (value: number, locale: Locale = getLocale()) => formatter(locale, "pv").format(value);

/** "PV 0,5" (K-098). Callers must not render anything when pv is null. */
export const formatPvLabel = (value: number, locale: Locale = getLocale()) => `PV ${formatPv(value, locale)}`;
