/**
 * Atmosphere image slots (K-102: licensed photos only). Source of truth = ui-tasarimci's manifest
 * data/content/stock-images.json, read ONLY through the typed accessor `@/lib/images` (frontend-mimar review 1 #1).
 * A missing slot returns null and the section falls back to the brand composition.
 */
import { getStockImage, type StockImage } from "@/lib/images";

export type { StockImage };

/** Getters, not values: the alt text depends on the request's language. */
export const ATMOSPHERE = {
  get homeHero() {
    return getStockImage("home.hero.1");
  },
  get homeHeroMobile() {
    return getStockImage("home.hero.1", { mobile: true });
  },
  get homeHero2() {
    return getStockImage("home.hero.2");
  },
  get homeHero3() {
    return getStockImage("home.hero.3");
  },
  get homeStory() {
    return getStockImage("brand.story.1");
  },
  get homeStory2() {
    return getStockImage("brand.story.2");
  },
  get finderHero() {
    return getStockImage("skinFinder.hero");
  },
  get finderDewy() {
    return getStockImage("skinFinder.texture.dewy");
  },
  get membershipHero() {
    return getStockImage("membership.scene");
  },
  get pvHero() {
    return getStockImage("pv.scene");
  },
  get premium() {
    return getStockImage("premium.gold.1");
  },
} satisfies Record<string, StockImage | null>;
