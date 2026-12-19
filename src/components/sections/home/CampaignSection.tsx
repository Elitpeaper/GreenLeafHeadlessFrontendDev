import type { ReactNode } from "react";
import { getLocale } from "#i18n-runtime";
import { ProductCard } from "@/components/product/ProductCard";
import { t } from "@/components/sections/copy";
import { isPagePassive } from "@/config/page-status";
import { home } from "@/config/storefront";
import { getCampaignCards } from "@/lib/campaigns";
import { getStockImage } from "@/lib/images";
import { getCollection, getProductsByCodes, type ProductSummary } from "@/lib/products";
import { CampaignSlot, type BannerModel, type CampaignLabels } from "./CampaignSlot";

const FALLBACK_ID = "fallback";
const FALLBACK_MEDIA_SLOT = "premium.gold.1";

const productRow = (products: ProductSummary[]) =>
  products.length === 0 ? null : (
    <ul className="-mx-gutter flex scroll-px-gutter snap-x snap-mandatory gap-grid-gap overflow-x-auto px-gutter pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0">
      {products.map((p) => (
        <li key={p.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
          <ProductCard product={p} sizes="(min-width:1024px) 290px, 78vw" />
        </li>
      ))}
    </ul>
  );

/**
 * Server half of the campaign area (K-348, K-379): reads the cached candidate cards, resolves each card's products into
 * white ProductCards (full price + member price + PV, K-036) and the "Altın seri" fallback (S-078), then hands everything
 * to the client slot that applies the exact time filter. `exclude` = codes already shown in Vitrin 1 (K-008).
 */
export async function CampaignSection({ exclude }: { exclude: readonly string[] }) {
  const locale = getLocale();
  const cards = await getCampaignCards(locale, "home", exclude);

  const slots: Record<string, ReactNode> = {};
  const used = new Set(exclude);
  for (const c of cards) {
    const products = (await getProductsByCodes(c.productCodes)).filter((p) => p.sellable && p.image && !p.regulated);
    products.forEach((p) => used.add(p.code));
    slots[c.id] = productRow(products);
  }

  let fallback: BannerModel | null = null;
  let fallbackSlot: ReactNode = null;
  if (home.campaignFallback === "premium-collection") {
    const premium = await getCollection(home.premiumCollection, { limit: 12 });
    if (premium) {
      const img = getStockImage(FALLBACK_MEDIA_SLOT);
      fallback = {
        id: FALLBACK_ID,
        eyebrow: t("home.v3.campaign.fallbackEyebrow"),
        title: premium.title,
        body: premium.description,
        media: img ? { src: img.src, alt: img.alt, width: img.width, height: img.height, blurDataURL: img.blurDataURL } : null,
        theme: "gold",
        cta: { label: t("home.v2.gates.premium.cta"), href: premium.href },
        card: null,
      };
      fallbackSlot = productRow(premium.products.filter((p) => p.sellable && p.image && !p.regulated && !used.has(p.code)).slice(0, 4));
    }
  }
  if (cards.length === 0 && !fallback) return null;

  const labels: CampaignLabels = {
    eyebrow: t("home.v3.campaign.eyebrow"),
    title: t("home.v3.campaign.title"),
    membersBadge: t("home.v3.campaign.members"),
    signUp: t("home.v3.campaign.signUp"),
    countdownLabel: t("home.v3.campaign.countdownLabel"),
    countdown: t("home.v3.campaign.countdown"),
  };
  return (
    <CampaignSlot
      cards={cards}
      slots={slots}
      fallback={fallback}
      fallbackSlot={fallbackSlot}
      labels={labels}
      signUp={{ href: "/uye-ol", soon: isPagePassive("/uye-ol") }}
    />
  );
}
