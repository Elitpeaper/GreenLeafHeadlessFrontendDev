/**
 * Translated content next to the Turkish sources (K-321). Server-only; the only module that reads the overlay files:
 *   data/content/products.<en|ru>.json       { "<product id>": { t, s, d?, f?, u?, c? } }
 *   data/content/catalog.<en|ru>.json        { categories: { slug: title }, images: { slot: alt } }
 *   data/content/blog.<en|ru>.json           { "<slug>": { title, excerpt, category, coverAlt, body_html } }
 *   data/content/business-news.<lang>.json   same shape as the Turkish file
 * Completeness is enforced by translations.test.ts. English overlays follow the Turkish copy. Russian products without
 * an overlay show the official source text unchanged (title_ru + shortDescription_ru): user decision K-322, which
 * overrides K-024 and the claim check for Russian product texts only. content-ru.json (long texts) is not used.
 */
import type { Product } from "@data/schema";
import blogEn from "@data/content/blog.en.json";
import blogRu from "@data/content/blog.ru.json";
import businessEn from "@data/content/business-news.en.json";
import businessRu from "@data/content/business-news.ru.json";
import businessTr from "@data/content/business-news.tr.json";
import catalogEn from "@data/content/catalog.en.json";
import catalogRu from "@data/content/catalog.ru.json";
import productsEn from "@data/content/products.en.json";
import productsRu from "@data/content/products.ru.json";
import type { Locale } from "./config";
import { localizeVolume } from "./volume";

export { localizeVolume };

interface ProductOverlay {
  t: string;
  s: string;
  d?: string;
  f?: string[];
  u?: string;
  c?: string[];
}
interface CatalogOverlay {
  categories: Record<string, string>;
  images: Record<string, string>;
}
interface PostOverlay {
  title: string;
  excerpt: string;
  category: string;
  coverAlt: string;
  body_html: string;
}

const productOverlays: Partial<Record<Locale, Record<string, ProductOverlay>>> = {
  en: productsEn as unknown as Record<string, ProductOverlay>,
  ru: productsRu as unknown as Record<string, ProductOverlay>,
};
const postOverlays: Partial<Record<Locale, Record<string, PostOverlay>>> = {
  en: blogEn as unknown as Record<string, PostOverlay>,
  ru: blogRu as unknown as Record<string, PostOverlay>,
};
const NO_OVERLAY: CatalogOverlay = { categories: {}, images: {} };
const catalogOverlays: Record<Locale, CatalogOverlay> = { tr: NO_OVERLAY, en: catalogEn, ru: catalogRu };

/** Visible texts of one product, or null when it is not translated yet (the product is then hidden in that language). */
export function productText(locale: Locale, p: Product) {
  if (locale === "tr") {
    return {
      title: p.title_tr,
      short: p.shortDescription_tr,
      description: p.description_tr,
      features: p.features_tr,
      usage: p.usage_tr,
      setContents: p.setContents_tr,
    };
  }
  const o = productOverlays[locale]?.[p.id];
  if (!o?.t) {
    // K-322: source text as is. A title with lost characters ("?????520e????") is unreadable, not content: needs an overlay.
    if (locale !== "ru" || !p.title_ru || p.title_ru.includes("??")) return null;
    return { title: p.title_ru, short: p.shortDescription_ru, description: null, features: [], usage: null, setContents: [] };
  }
  return { title: o.t, short: o.s, description: o.d ?? null, features: o.f ?? [], usage: o.u ?? null, setContents: o.c ?? [] };
}

export const catalogText = (locale: Locale): CatalogOverlay => catalogOverlays[locale];

/** Overlay fields of a post ({} for Turkish), or null when it is not translated. */
export function postText<C extends { alt: string } | null>(locale: Locale, p: { slug: string; cover: C }): object | null {
  if (locale === "tr") return {};
  const o = postOverlays[locale]?.[p.slug];
  if (!o) return null;
  const { coverAlt, ...text } = o;
  return { ...text, cover: p.cover ? { ...p.cover, alt: coverAlt } : p.cover };
}

export const businessNewsFile = (locale: Locale): typeof businessTr =>
  ({ tr: businessTr, en: businessEn as unknown as typeof businessTr, ru: businessRu as unknown as typeof businessTr })[locale];
