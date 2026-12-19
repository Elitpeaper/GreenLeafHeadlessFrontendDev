/**
 * Campaign facade, server side (K-373). `getCampaignCards` returns display-safe candidates; the client slot applies
 * the exact time filter with `getActiveCampaigns` (./select). Members-only `body` and `code` never enter static HTML.
 * Nothing is applied to the cart (checkout is closed, K-068).
 */
import { cacheLife, cacheTag } from "next/cache";
import { runWithLocale } from "@/lib/i18n/server";
import { CAMPAIGNS_ENABLED } from "@/config/features";
import type { Locale } from "@/lib/i18n/config";
import { getStockImage } from "@/lib/images";
import { getCollection, getProducts, getProductsByCodes, type ProductSummary } from "@/lib/products";
import { readCampaignDefs } from "./json-source";
import type { CampaignCard, CampaignDef, CampaignPlacement } from "./types";

const MAX_CARDS = 4;

/** Sellable, imaged, not regulated (K-095): the only products a campaign may put on a card. */
const showable = (p: ProductSummary) => p.sellable && !!p.image && !p.regulated;

async function resolveCodes(def: CampaignDef, exclude: ReadonlySet<string>): Promise<string[]> {
  const t = def.target;
  if (!t) return [];
  let list: ProductSummary[] = [];
  if (t.kind === "products") list = await getProductsByCodes(t.codes);
  else if (t.kind === "category") list = (await getProducts({ category: t.key, availability: "tr", pageSize: 24 })).items;
  else list = (await getCollection(t.key, { limit: 24 }))?.products ?? [];
  return list.filter((p) => showable(p) && !exclude.has(p.code)).slice(0, MAX_CARDS).map((p) => p.code);
}

function toCard(def: CampaignDef, productCodes: string[]): CampaignCard {
  const open = def.audience === "all";
  const slot = def.media ? getStockImage(def.media.src) : null;
  return {
    id: def.id,
    audience: def.audience,
    startsAt: def.startsAt,
    endsAt: def.endsAt,
    priority: def.priority,
    eyebrow: def.eyebrow ?? null,
    title: def.title,
    teaser: def.teaser ?? def.eyebrow ?? null,
    body: open ? (def.body ?? null) : null,
    media:
      def.media && slot
        ? { ...def.media, src: slot.src, width: slot.width, height: slot.height, blurDataURL: slot.blurDataURL }
        : null,
    theme: def.theme ?? "brand",
    cta: def.cta,
    productCodes,
    showCountdown: !!def.showCountdown && def.endsAt !== null,
  };
}

/**
 * Candidates for a placement: published, not yet ended, already started at cache time. Cached for an hour
 * (the prerender clock is only used here, inside the cache scope). `exclude` = codes already shown elsewhere (K-008).
 */
export async function getCampaignCards(locale: Locale, placement: CampaignPlacement, exclude: readonly string[] = []): Promise<CampaignCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaigns");
  if (!CAMPAIGNS_ENABLED) return [];
  const now = Date.now();
  const skip = new Set(exclude);
  return runWithLocale(locale, async () => {
    const defs = readCampaignDefs(locale).filter(
      (d) =>
        d.status === "active" &&
        (d.placements ?? ["home"]).includes(placement) &&
        Date.parse(d.startsAt) <= now &&
        (d.endsAt === null || Date.parse(d.endsAt) > now),
    );
    const cards: CampaignCard[] = [];
    for (const def of defs) {
      const codes = await resolveCodes(def, skip);
      codes.forEach((c) => skip.add(c)); // no product on two campaign cards
      cards.push(toCard(def, codes));
    }
    return cards;
  });
}
