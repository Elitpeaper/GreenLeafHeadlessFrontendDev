/**
 * Business-opportunity summaries for /pv-nedir#is-firsati (K-085, K-099).
 * The ONLY module that reads data/content/business-news.tr.json (@data/* only under src/lib).
 * Internal fields (`needsVerification`, `_note`) never leave this module (K-181).
 */
import { getLocale } from "#i18n-runtime";
import { businessNewsFile } from "@/lib/i18n/content";

export interface BusinessNewsItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  facts: string[];
  caveat: string | null;
  sourceUrl: string;
}

export interface BusinessNews {
  disclaimer: string;
  attribution: string;
  items: BusinessNewsItem[];
}

/**
 * Items hidden until Turkey validity is confirmed (S-069). Match by id or by sourceUrl.
 * To enable one, delete its entry here.
 */
export const BUSINESS_NEWS_HIDDEN: ReadonlyArray<string> = [
  "oto-promosyon-2026-2027",
  "https://global.green-leaf.shop/novosti-kompanii-greenleaf/avtopromoushen-greenleaf",
  "uluslararasi-seyahat-promosyonu",
  "https://global.green-leaf.shop/novosti-kompanii-greenleaf/puteshestvujte-s-greenleaf-promoushen-2026-2027",
];

export function getBusinessNews(): BusinessNews | null {
  const raw = businessNewsFile(getLocale());
  const items = (raw.items as Array<Record<string, unknown>>)
    .filter((i) => !BUSINESS_NEWS_HIDDEN.includes(String(i.id)) && !BUSINESS_NEWS_HIDDEN.includes(String(i.sourceUrl)))
    .map((i) => ({
      id: String(i.id),
      date: String(i.date),
      title: String(i.title),
      summary: String(i.summary),
      facts: Array.isArray(i.facts) ? (i.facts as string[]) : [],
      caveat: typeof i.caveat === "string" ? i.caveat : null,
      sourceUrl: String(i.sourceUrl),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
  if (items.length === 0 || !raw.disclaimer) return null;
  return { disclaimer: raw.disclaimer, attribution: raw.attribution, items };
}
