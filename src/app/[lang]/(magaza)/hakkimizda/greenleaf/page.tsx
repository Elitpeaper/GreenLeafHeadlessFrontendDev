import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/lib/i18n/Link";
import { AboutSwitch } from "@/components/about/AboutSwitch";
import { t } from "@/components/sections/copy";
import { Manifesto } from "@/components/sections/home/Manifesto";
import { HeroPhoto, PageHero, creamCta, creamLink } from "@/components/sections/PageHero";
import { Tag } from "@/components/ui/icons";
import { ArrowRight, Leaf, ShieldCheck } from "@/components/ui/lucide";
import { getStockImage } from "@/lib/images";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return {
    title: t("about.greenleaf.title"),
    description: t("about.greenleaf.body"),
    alternates: localeAlternates("/hakkimizda/greenleaf"),
  };
}

/**
 * K-315: the brand half of the former /hakkimizda (story, manifesto + "Neden Greenleaf", trust strip — K-178).
 * The franchise owner, gallery and contact details live on /hakkimizda/biz-kimiz.
 */
export default async function GreenleafPage() {
  await initLocale();
  const life = ["about.family", "about.home", "about.growth"].flatMap((k) => {
    const p = getStockImage(k);
    return p ? [p] : [];
  });
  // Verifiable statements only
  const trust = [
    { icon: Tag, text: t("home.trust.prices") },
    { icon: Leaf, text: t("brand.originNote") },
    { icon: ShieldCheck, text: t("common.currencyNote") },
  ];

  return (
    <>
      <PageHero
        id="about-title"
        eyebrow={t("about.eyebrow")}
        title={t("about.greenleaf.title")}
        body={t("about.greenleaf.body")}
        actions={
          <>
            <Link href="/urunler" className={creamCta}>
              {t("about.greenleaf.products")}
            </Link>
            <Link href="/sertifikalar" className={creamLink}>
              {t("home.certificates.title")} <span aria-hidden="true">→</span>
            </Link>
          </>
        }
        visual={<HeroPhoto slot="page.hakkimizda.hero" />}
      />
      <AboutSwitch current="greenleaf" />

      <Manifesto showStoryLink={false} panel />
      <section aria-labelledby="trust-title" className="mx-auto max-w-page px-gutter">
        <h2 id="trust-title" className="sr-only">
          {t("about.trust.title")}
        </h2>
        <ul className="grid gap-3 rounded-lg bg-surface-muted p-4 sm:grid-cols-3 sm:p-5">
          {trust.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-ink">
              <Icon size={24} className="shrink-0 text-green-700" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      {life.length > 0 && (
        <section aria-label={t("about.greenleaf.title")} className="mx-auto max-w-page px-gutter pt-section">
          <ul className="grid grid-cols-3 gap-3 sm:gap-grid-gap">
            {life.map((p) => (
              <li key={p.src} className="relative aspect-[3/4] overflow-hidden rounded-tile bg-surface-muted shadow-card">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(min-width: 1280px) 400px, 33vw"
                  className="object-cover"
                  placeholder={p.blurDataURL ? "blur" : "empty"}
                  blurDataURL={p.blurDataURL}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="meet-us" className="mx-auto max-w-page px-gutter py-section">
        <div className="flex flex-col gap-6 rounded-panel bg-gradient-forest-deep p-7 text-cream-100 shadow-long sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="meet-us" className="text-3xl text-cream-200">
              {t("about.greenleaf.meet.title")}
            </h2>
            <p className="mt-3 max-w-prose text-lg">{t("about.greenleaf.meet.body")}</p>
          </div>
          <Link href="/hakkimizda/biz-kimiz" className={`${creamCta} shrink-0`}>
            {t("about.switch.biz-kimiz")}
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </>
  );
}
