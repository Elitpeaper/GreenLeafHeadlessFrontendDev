import type { Locale } from "./config.ts";

/** Units used in data/products.json › volume ("30 ml", "100 g", "10 ml × 5 adet", "%70 bambu lifi"). */
const UNITS: Record<Exclude<Locale, "tr">, Array<[RegExp, string]>> = {
  en: [
    [/%\s?([\d.,]+) bambu lifi/g, "$1% bamboo fibre"],
    [/Kıl kalınlığı/g, "Bristle thickness"],
    [/kapsül/g, "capsules"],
    [/ürün/g, "products"],
    [/adet/g, "pcs"],
  ],
  ru: [
    [/%\s?([\d.,]+) bambu lifi/g, "$1% бамбукового волокна"],
    [/Kıl kalınlığı/g, "Толщина щетинок"],
    [/kapsül/g, "капсул"],
    [/ürün/g, "шт."],
    [/adet/g, "шт."],
    [/(\d\s?)ml(?![a-z])/g, "$1мл"],
    [/(\d\s?)mm(?![a-z])/g, "$1мм"],
    [/(\d\s?)kg(?![a-z])/g, "$1кг"],
    [/(\d\s?)g(?![a-z])/g, "$1г"],
    [/(\d\s?)L(?![a-z])/g, "$1л"],
  ],
};

/** Turkish decimals use a comma, as in Russian; English needs a point. */
export function localizeVolume(locale: Locale, volume: string | null): string | null {
  if (!volume || locale === "tr") return volume;
  const text = UNITS[locale].reduce((s, [re, to]) => s.replace(re, to), volume);
  return locale === "en" ? text.replace(/(\d),(\d)/g, "$1.$2") : text;
}
