import Image from "next/image";
import Link from "@/lib/i18n/Link";
import { t } from "@/components/sections/copy";
import { ArrowRight } from "@/components/ui/lucide";
import { home } from "@/config/storefront";
import videos from "@data/content/stock-videos.json";
import { LoopVideo, type LoopSource } from "./LoopVideo";

interface VideoSlot {
  label: string;
  poster: { file: string; width: number; height: number; blurDataURL?: string };
  sources: Array<{ src: string; type: string; media?: string }>;
}
const slot = (videos as unknown as { slots: Record<string, VideoSlot> }).slots[home.video.manifestKey];

/**
 * "Video bandı" (K-348, K-357; ana-sayfa-v3 §4) under Vitrin 1: full-width muted loop with a forest-950 scrim behind the
 * text (worst-case contrast 5.85:1), one eyebrow + 2-line heading + one cream CTA. No price, no product card, no controls.
 * The video is decorative (aria-hidden); the heading carries the meaning. Manifest: data/content/stock-videos.json.
 */
export function VideoBand() {
  if (!slot) return null;
  const sources: LoopSource[] = slot.sources;
  return (
    <section aria-labelledby="video-title" data-video-band="" className="relative isolate flex h-[64svh] min-h-[440px] items-center overflow-hidden bg-forest-950 text-cream-100 md:h-[72svh]">
      <Image
        src={slot.poster.file}
        alt=""
        fill
        sizes="100vw"
        placeholder={slot.poster.blurDataURL ? "blur" : "empty"}
        blurDataURL={slot.poster.blurDataURL}
        draggable={false}
        className="-z-20 object-cover"
      />
      <LoopVideo sources={sources} className="-z-10" />
      <span aria-hidden="true" className="absolute inset-0 -z-[5] bg-forest-950/70 md:bg-[linear-gradient(90deg,rgb(10_42_24/0.7)_0%,rgb(10_42_24/0.7)_55%,rgb(10_42_24/0)_90%)]" />
      <div className="relative mx-auto w-full max-w-wide px-gutter">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-role-accent)] text-sm font-bold text-lime-200">{t("home.v3.video.eyebrow")}</p>
          <h2 id="video-title" className="mt-3 text-balance text-4xl text-cream-50">
            {t("home.v3.video.title")}
          </h2>
          <Link
            href="/urunler"
            className="group/cta mt-8 inline-flex min-h-control-lg items-center gap-3 rounded-pill bg-[linear-gradient(180deg,var(--color-cream-50),var(--color-cream-200))] py-2 pl-7 pr-2 text-lg font-semibold text-forest-900 shadow-cta-cream"
          >
            {t("home.v3.video.cta")}
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-forest-900 text-cream-50">
              <ArrowRight size={20} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
