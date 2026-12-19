import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { initLocale, localeAlternates } from "@/lib/i18n/server";
import { CampaignSection } from "@/components/sections/home/CampaignSection";
import { CounterBand } from "@/components/sections/home/CounterBand";
import { OpeningStage } from "@/components/sections/home/opening/OpeningStage";
import { VideoBand } from "@/components/sections/home/VideoBand";
import { HomeDoors, type DoorDef } from "@/components/sections/home/HomeDoors";
import { HomeHero } from "@/components/sections/home/HomeHero";
import { Showcase } from "@/components/sections/home/Showcase";
import { Brands } from "@/components/sections/home/StoryBrands";
import { TabbedShowcase } from "@/components/sections/home/TabbedShowcase";
import { isPagePassive } from "@/config/page-status";
import { home, type OpeningMode } from "@/config/storefront";
import { getHomeCounts } from "@/lib/home-counts";
import { getOpening } from "@/lib/opening";
import { getBrands, getCategoryTree, getCollection, getProducts, getProductsByCodes, type ProductSummary } from "@/lib/products";
import { t } from "@/components/sections/copy";
import { DividerLeafVine } from "@/components/illustrations/dividers";
import { ScrollSvg } from "@/components/motion";
import { HomeSmoothScroll } from "@/components/motion/HomeSmoothScroll";

const featurable = (p: ProductSummary) => !p.regulated; // K-095: regulated items are never featured

/**
 * /haberler (K-180, built by another stream). If the route is ever unavailable set true: the door renders without a link and
 * with the "Çok yakında" pill (K-182).
 */
const NEWS_SOON = false;

/**
 * Home v3 "Türkiye'de açıldı" (K-347, K-352, K-353; brief ana-sayfa-v3.md §1). `home.opening` picks the top:
 *  - "pin"   (default): the franchise trailer scene (OpeningStage); HomeHero is NOT rendered (code stays), the doors are a strip;
 *  - "modal": hero slider + closable full-screen opening box; doors keep the pin scene;
 *  - "none":  hero slider only.
 * Then counters → Vitrin 1 → video → campaigns → Vitrin 2 (tabs) → Kapılar → brands. The shelf wall is gone (K-351).
 * Preview: ?opening=pin|modal|none re-renders the top (and doors) for that request via a dynamic hole; the default
 * stays in the static shell and is only hidden by CSS, so normal visitors pay nothing. No product repeats (K-008).
 */
export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { alternates: localeAlternates("/") };
}

type HomeSearch = Promise<{ opening?: string | string[] }>;

const isOpeningMode = (v: unknown): v is OpeningMode => v === "pin" || v === "modal" || v === "none";
/** Hides the statically rendered default while a preview override is shown (display only: the default still hydrates). */
const HIDE_DEFAULT = "[data-opening-default]{display:none!important}";

/** Preview only (?opening=): a dynamic hole, so the page itself stays static. Renders nothing for no/unknown/default values. */
async function OpeningOverride({ searchParams, part, variants }: { searchParams: HomeSearch; part: "top" | "doors"; variants: Record<OpeningMode, ReactNode> }) {
  const raw = (await searchParams).opening;
  const mode = Array.isArray(raw) ? raw[0] : raw;
  if (!isOpeningMode(mode) || mode === home.opening) return null;
  if (part === "doors" && (mode === "pin") === (home.opening === "pin")) return null; // modal and none share the pinned doors
  return (
    <>
      <style>{HIDE_DEFAULT}</style>
      {variants[mode]}
    </>
  );
}

export default async function HomePage({ searchParams }: { searchParams: HomeSearch }) {
  await initLocale();
  const [hero, primary, premium, tree, brands, counts, opening] = await Promise.all([
    getProductsByCodes(home.heroCodes),
    getCollection(home.primaryCollection, { limit: 20 }),
    getCollection(home.premiumCollection, { limit: 6 }),
    getCategoryTree(),
    getBrands(),
    getHomeCounts(),
    getOpening(),
  ]);

  const primaryItems = (primary?.products ?? []).filter(featurable);
  const withImage = primaryItems.filter((p) => p.image);
  const vitrin1 = withImage.slice(0, 8);
  const slideTr = withImage.slice(8, 11).length === 3 ? withImage.slice(8, 11) : withImage.slice(0, 3);
  const slidePv = withImage.slice(11, 14).length === 3 ? withImage.slice(11, 14) : withImage.slice(0, 3);
  const shownIds = new Set(vitrin1.map((p) => p.id));

  const tabs = await Promise.all(
    home.tabs.map(async (root) => {
      const node = tree.find((c) => c.root === root);
      const page = await getProducts({ category: root, excludeIds: [...shownIds], pageSize: 24 });
      return {
        key: root,
        label: node?.title ?? root,
        href: node?.href ?? `/kategori/${root}`,
        linkLabel: t("home.showcase2.allIn", { kategori: node?.title ?? root }),
        products: page.items.filter(featurable),
      };
    }),
  );

  const premiumLead = premium?.products.find((p) => p.image) ?? null;
  const doors: DoorDef[] = [
    { key: "pv", href: "/pv-nedir", title: t("home.v2.gates.pv.title"), body: t("home.v2.gates.pv.body"), soon: isPagePassive("/pv-nedir") },
    { key: "finder", href: "/cilt-tipine-gore", title: t("home.v2.gates.finder.title"), body: t("home.v2.gates.finder.body") },
    ...(premium ? [{ key: "premium" as const, href: premium.href, title: t("home.v2.gates.premium.title"), body: t("home.v2.gates.premium.body") }] : []),
    { key: "membership", href: "/uye-ol", title: t("home.v2.gates.member.title"), body: t("home.v2.gates.member.body"), soon: isPagePassive("/uye-ol") },
    { key: "news", href: "/haberler", title: t("home.v2.gates.news.title"), body: t("home.v2.gates.news.body"), soon: NEWS_SOON },
  ];

  const trBrands = [...brands].sort((a, b) => b.count - a.count);
  const vitrinCodes = vitrin1.map((p) => p.code);
  /** Trailer packshots: hero codes first, then more Türkiye products that are not in Vitrin 1 (price-less, hero exception K-062). */
  const stageProducts = [...hero, ...withImage.slice(8)].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i).slice(0, 8);

  const top = (mode: OpeningMode) => {
    const stage = <OpeningStage mode={mode === "pin" ? "pin" : "modal"} data={opening} products={stageProducts} counts={counts} />;
    const slider = <HomeHero heroProducts={hero} trProducts={slideTr} premium={premium} pvProducts={slidePv} />;
    if (mode === "pin") return stage;
    if (mode === "modal") return (<>{slider}{stage}</>);
    return slider;
  };
  const doorsFor = (mode: OpeningMode) => <HomeDoors items={doors} premiumProduct={premiumLead} pvProducts={slidePv} strip={mode === "pin"} />;

  const topVariants: Record<OpeningMode, ReactNode> = { pin: top("pin"), modal: top("modal"), none: top("none") };
  const doorVariants: Record<OpeningMode, ReactNode> = { pin: doorsFor("pin"), modal: doorsFor("modal"), none: doorsFor("none") };

  return (
    <>
      <HomeSmoothScroll />
      <div data-opening-default="" className="contents">
        {topVariants[home.opening]}
      </div>
      <Suspense fallback={null}>
        <OpeningOverride searchParams={searchParams} part="top" variants={topVariants} />
      </Suspense>
      <CounterBand counts={counts} />
      {primary && (
        <div id="vitrin1" className="scroll-mt-24">
          <Showcase
            id="vitrin1-title"
            eyebrow={t("home.v2.showcase1.eyebrow")}
            title={t("home.v2.showcase1.title")}
            lead={t("home.showcase1.body")}
            href={primary.href}
            total={primary.total}
            products={vitrin1}
          />
        </div>
      )}
      <VideoBand />
      <CampaignSection exclude={vitrinCodes} />
      <TabbedShowcase tabs={tabs} />
      <div className="bg-cream-50 px-gutter">
        <ScrollSvg mode="draw" className="pointer-events-none mx-auto hidden max-w-page lg:block">
          <DividerLeafVine className="h-auto w-full" />
        </ScrollSvg>
      </div>
      <div data-opening-default="" className="contents">
        {doorVariants[home.opening]}
      </div>
      <Suspense fallback={null}>
        <OpeningOverride searchParams={searchParams} part="doors" variants={doorVariants} />
      </Suspense>
      <Brands brands={trBrands} />
    </>
  );
}
