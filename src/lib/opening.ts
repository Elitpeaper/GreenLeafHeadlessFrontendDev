/**
 * Opening trailer content. Server-only: the only module that reads data/content/opening.<lang>.json.
 * The file holds realistic sample content until the franchise panel delivers the real one; only this module
 * changes then. Never shows "sample/placeholder" wording in the UI.
 *
 * Empty-slot rules (ana-sayfa-v3):
 *  - owner name = src/config/site.ts (single source); owner photo: opening file -> Biz Kimiz owner photo -> null
 *    (null = typographic initials portrait, never a fake photo);
 *  - owner quote: opening file -> Biz Kimiz first message, but never while biz-kimiz.placeholder (lorem ipsum) is true;
 *  - photo fields accept a stock slot key, a list of slot candidates (first registered one wins, e.g. a future
 *    "opening.istanbul" slot before its fallback) or a full { src, alt, width, height } object (franchise photo).
 */
import { getLocale } from "#i18n-runtime";
import tr from "@data/content/opening.tr.json";
import en from "@data/content/opening.en.json";
import ru from "@data/content/opening.ru.json";
import { site } from "@/config/site";
import { getBizKimiz } from "@/lib/content/biz-kimiz";
import type { Locale } from "@/lib/i18n/config";
import { getStockImage } from "@/lib/images";

export interface OpeningImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  blurDataURL?: string;
}

export interface OpeningLink {
  label: string;
  href: string;
}

export interface OpeningData {
  /** Modal replay rule: localStorage gl-opening keeps the last closed version (ana-sayfa-v3). */
  contentVersion: number;
  /** ISO date of the opening. */
  openingDate: string;
  /** Display form for the small top line ("16 KASIM 2026"). */
  dateLabel: string;
  /** Full sentence: the accessible h1 (pin) / dialog title (modal). */
  headline: string;
  /** Giant wordmark text shown under the logo (decorative, the headline carries the meaning). */
  brandWord: string;
  tagline: string;
  journey: { origin: string; destination: string; sentence: string; originPhoto: OpeningImage | null; destinationPhoto: OpeningImage | null };
  /** Photos that flash behind the three numbers (S4), in order. */
  flash: OpeningImage[];
  /** Backdrop of the closing product scene (rainforest with water). */
  jungle: OpeningImage | null;
  stats: { products: string; categories: string; brands: string; sentence: string };
  owner: { name: string; initials: string; title: string; quote: string | null; photo: OpeningImage | null };
  finale: { kicker: string; word: string; lead: string };
  cta: { primary: OpeningLink; secondary: OpeningLink };
  labels: { region: string; skipIntro: string; skipTrailer: string; close: string; timecode: string; scroll: string };
}

type PhotoField = string | string[] | OpeningImage | null;

interface OpeningFile {
  contentVersion: number;
  openingDate: string;
  dateLabel: string;
  headline: string;
  brandWord: string;
  tagline: string;
  journey: { origin: string; destination: string; sentence: string };
  photos: { origin: PhotoField; destination: PhotoField; flash: PhotoField[]; jungle?: PhotoField };
  stats: OpeningData["stats"];
  owner: { title: string; quote: string | null; photo: PhotoField };
  finale: OpeningData["finale"];
  cta: OpeningData["cta"];
  labels: OpeningData["labels"];
}

const FILES: Record<Locale, OpeningFile> = {
  tr: tr as unknown as OpeningFile,
  en: en as unknown as OpeningFile,
  ru: ru as unknown as OpeningFile,
};

function photo(field: PhotoField | undefined): OpeningImage | null {
  if (!field) return null;
  if (typeof field === "object" && !Array.isArray(field)) return field.src ? field : null;
  for (const key of Array.isArray(field) ? field : [field]) {
    const s = getStockImage(key);
    if (s) return { src: s.src, alt: s.alt, width: s.width, height: s.height, blurDataURL: s.blurDataURL };
  }
  return null;
}

function initials(name: string, locale: Locale): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!)
    .slice(0, 2)
    .join("")
    .toLocaleUpperCase(locale);
}

export async function getOpening(): Promise<OpeningData> {
  const locale = getLocale();
  const f = FILES[locale] ?? FILES.tr;
  const biz = getBizKimiz();
  const bizPhoto = biz.owner.photo ? { src: biz.owner.photo.src, alt: biz.owner.photo.alt } : null;
  // biz-kimiz.tr.json is Turkish only: its text never stands in for another language
  const bizQuote = !biz.placeholder && locale === "tr" ? (biz.owner.message[0] ?? null) : null;
  return {
    contentVersion: f.contentVersion,
    openingDate: f.openingDate,
    dateLabel: f.dateLabel,
    headline: f.headline,
    brandWord: f.brandWord,
    tagline: f.tagline,
    journey: { ...f.journey, originPhoto: photo(f.photos.origin), destinationPhoto: photo(f.photos.destination) },
    flash: f.photos.flash.map(photo).filter((p): p is OpeningImage => p !== null),
    jungle: photo(f.photos.jungle),
    stats: f.stats,
    owner: {
      name: site.sellerName,
      initials: initials(site.sellerName, locale),
      title: f.owner.title,
      quote: f.owner.quote || bizQuote,
      photo: photo(f.owner.photo) ?? bizPhoto,
    },
    finale: f.finale,
    cta: f.cta,
    labels: f.labels,
  };
}
