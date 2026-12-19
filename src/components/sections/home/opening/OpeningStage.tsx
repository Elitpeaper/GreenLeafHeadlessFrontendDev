import { InlineScript } from "@/components/InlineScript";
import type { OpeningData } from "@/lib/opening";
import type { ProductSummary } from "@/lib/products";
import { OpeningModal, openingBootScript } from "./OpeningModal";
import { OpeningPin } from "./OpeningPin";
import { OpeningScenes, type OpeningCounts } from "./OpeningScenes";
import "./opening.css";

/**
 * "Greenleaf Türkiye'de açıldı" opening trailer (K-347, K-352, K-377; senaryo docs/tasarim/briefler/acilis-fragmani.md).
 * Server component; the scene markup is server-rendered, two small client players drive it:
 *   mode "pin"   top of "/": sticky stage + one GSAP timeline scrubbed by scrolling (≈ 6 screens, mobile ≈ 4.4).
 *                The stage owns the page's h1. Logo roll (K-233) + title fade play as the CSS entrance on a full load.
 *   mode "modal" full-screen dialog over the hero slider, the same timeline played in time (≈ 21 s), once per content
 *                version on this device (localStorage gl-opening), `?acilis=1` or the "gl-opening:open" event reopen
 *                it; the hero entrance waits while it is open. Headings inside are h2/h3 (the hero keeps the h1).
 * Usage (frontend-gelistirici, page.tsx):
 *   const opening = await getOpening();   // @/lib/opening
 *   <OpeningStage mode={home.opening} data={opening} products={trWithImages} counts={{ products, categories, brands }} />
 */
export function OpeningStage(props: {
  mode: "pin" | "modal";
  data: OpeningData;
  products: ProductSummary[];
  counts: { products: number; categories: number; brands: number };
}) {
  const { mode, data, products, counts } = props;
  const headingId = mode === "pin" ? "acilis-baslik" : "acilis-kutu-baslik";
  const scenes = <OpeningScenes mode={mode} data={data} products={products} counts={counts satisfies OpeningCounts} headingId={headingId} />;

  if (mode === "modal") {
    return (
      <>
        <InlineScript html={openingBootScript(data.contentVersion)} />
        <OpeningModal headingId={headingId} version={data.contentVersion} labels={{ skipTrailer: data.labels.skipTrailer, close: data.labels.close }}>
          {scenes}
        </OpeningModal>
      </>
    );
  }
  return <OpeningPin headingId={headingId}>{scenes}</OpeningPin>;
}

export { OPENING_OPEN_EVENT } from "./shared";
