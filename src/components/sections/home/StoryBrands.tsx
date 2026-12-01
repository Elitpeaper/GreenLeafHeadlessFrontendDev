import Image from "next/image";
import Link from "@/lib/i18n/Link";
import type { BrandFacet } from "@/lib/products";
import { t } from "@/components/sections/copy";
import { ScrollSvg } from "@/components/motion";
import { SceneMembership } from "@/components/illustrations/scenes";
import logos from "@data/content/brand-logos.json";
import { BrandSlider } from "./BrandSlider";
import { MountWhen } from "./MountWhen";
import { Eyebrow } from "../parts";

type Logo = { src: string; width: number; height: number };
const LOGOS = logos as Record<string, Logo>;

/**
 * "Markalarımız" (K-307, replaces the K-236 lime typographic marquee): official brand logos (greenleaf-global.com, K-102)
 * on white tiles, one continuous Swiper row (BrandSlider), grey at rest and in brand colours on hover/focus, product count
 * under each logo. Calm cream ground with a thin signature rule; only brands that have both a logo and listed products.
 * The block still runs 2.25 rem under the footer's rounded forest sheet (negative bottom margin + matching padding).
 */
export function Brands({ brands }: { brands: BrandFacet[] }) {
  const items = brands.filter((b) => LOGOS[b.slug] && b.count > 0);
  if (items.length < 4) return null;
  return (
    <section aria-labelledby="brands-title" className="relative -mb-[2.25rem] overflow-hidden bg-cream-50 pb-[calc(var(--spacing-section)+2.25rem)] pt-section">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 grid grid-rows-[3px_2px_2px]">
        <span className="bg-brand-green" />
        <span className="bg-brand-lime" />
        <span className="bg-brand-blue" />
      </div>
      <div className="relative mx-auto max-w-wide px-gutter">
        <MountWhen query="(min-width: 1024px)">
          <ScrollSvg mode="near" className="pointer-events-none absolute -top-6 right-gutter hidden w-32 lg:block">
            <SceneMembership interact="scatter" className="h-auto w-full" />
          </ScrollSvg>
        </MountWhen>
        <div className="flex flex-col items-center text-center">
          <Eyebrow center>{t("home.v2.brands.eyebrow")}</Eyebrow>
          <h2 id="brands-title" className="mt-4 text-3xl text-ink lg:text-4xl">
            {t("home.v2.brands.title")}
          </h2>
          <p className="mt-3 max-w-xl text-lg text-ink-muted">{t("home.v2.brands.lead", { sayi: items.length })}</p>
        </div>
      </div>
      <div className="relative mt-10 [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]">
        <BrandSlider label={t("home.v2.brands.title")} pauseLabel={t("home.v2.brands.pause")} playLabel={t("home.v2.brands.play")}>
          {items.map((b) => {
            const logo = LOGOS[b.slug]!;
            return (
              <Link
                key={b.slug}
                href={`/arama?marka=${b.slug}`}
                data-brand-tile=""
                aria-label={t("home.v2.brands.linkLabel", { ad: b.title })}
                className="swiper-slide group !flex !h-auto !w-[200px] shrink-0 flex-col items-center gap-3 rounded-tile bg-surface px-6 pb-4 pt-6 shadow-xs ring-1 ring-line transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-tile sm:!w-[228px]"
              >
                <span className="grid h-16 w-full place-items-center">
                  <Image
                    data-brand-logo=""
                    src={logo.src}
                    alt=""
                    width={logo.width}
                    height={logo.height}
                    sizes="180px"
                    className="max-h-16 w-auto max-w-full object-contain"
                  />
                </span>
                <span className="h-px w-10 bg-line transition-[width,background-color] duration-300 group-hover:w-16 group-hover:bg-green-700" />
                <span className="text-sm text-ink-muted">
                  <span className="font-semibold text-ink">{b.title}</span> · {t("home.v2.brands.count", { sayi: b.count })}
                </span>
              </Link>
            );
          })}
        </BrandSlider>
      </div>
    </section>
  );
}
