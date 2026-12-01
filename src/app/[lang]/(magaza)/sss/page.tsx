import { getLocale, initLocale, localeAlternates } from "@/lib/i18n/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "@/lib/i18n/Link";
import { Faq } from "@/components/faq/Faq";
import type { FaqCategory, FaqData, FaqItem } from "@/components/faq/types";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { HeroPhoto, PageHero, creamCta } from "@/components/sections/PageHero";
import { t } from "@/components/sections/copy";
import { isPagePassive } from "@/config/page-status";
import { SceneFinderLeaves } from "@/components/illustrations/scenes";
import { ScrollSvg } from "@/components/motion";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("sss.title"), description: t("sss.intro"), alternates: localeAlternates("/sss") };
}

/** K-314: an answer linking to a switched-off page falls back to `aPassive`, or the question is left out. */
function resolvePassive({ aPassive, ...item }: FaqItem): FaqItem[] {
  const linksPassive = [...item.a.matchAll(/\]\(([^)\s]+)\)/g)].some((m) => isPagePassive(m[1]!));
  if (!linksPassive) return [item];
  return aPassive ? [{ ...item, a: aPassive }] : [];
}

/** data/content/sss.<lang>.json (icerik-editoru). Missing / malformed / empty file -> empty list, never a build error. */
function loadFaq(): FaqCategory[] {
  try {
    const raw = readFileSync(path.join(process.cwd(), "data", "content", `sss.${getLocale()}.json`), "utf8");
    const data = JSON.parse(raw) as FaqData;
    return (data.categories ?? [])
      .map((c) => ({ ...c, items: (c.items ?? []).filter((i) => i?.q && i?.a).flatMap(resolvePassive) }))
      .filter((c) => c.title && c.items.length > 0);
  } catch {
    return [];
  }
}

const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\n{2,}/g, " ");

/** /sss (K-269): FAQ with category anchors, client-side search, accordions and FAQPage JSON-LD. */
export default async function FaqPage() {
  await initLocale();
  const categories = loadFaq();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: categories.flatMap((c) =>
      c.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: plain(i.a) } })),
    ),
  };

  return (
    <>
      <PageHero
        id="sss-title"
        eyebrow={t("sss.eyebrow")}
        title={t("sss.title")}
        body={t("sss.intro")}
        visual={<HeroPhoto slot="page.sss.hero" />}
      />

      <div className="mx-auto max-w-page px-gutter py-section-tight">
        {categories.length > 0 ? (
          <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_20rem]">
              <Faq
                categories={categories}
                labels={{
                  searchLabel: t("sss.search.label"),
                  placeholder: t("sss.search.placeholder"),
                  empty: t("sss.search.empty"),
                  clear: t("sss.search.clear"),
                  count: t("sss.search.count", { count: "{count}" }),
                  tabsAria: t("sss.tabs.aria"),
                }}
              />
              <ScrollSvg mode="near view" className="pointer-events-none sticky top-32 hidden self-start lg:block">
                <SceneFinderLeaves className="h-auto w-full" />
              </ScrollSvg>
            </div>
          </>
        ) : (
          <p className="flex items-center gap-3 text-lg text-ink">
            {t("sss.soon")} <ComingSoonBadge />
          </p>
        )}

        <section aria-labelledby="sss-more" className="mt-16 rounded-panel bg-forest-800 p-8 text-cream-100 sm:p-10">
          <h2 id="sss-more" className="text-3xl text-cream-200">
            {t("sss.notFound.title")}
          </h2>
          <p className="mt-3 max-w-prose text-lg">{t("sss.notFound.body")}</p>
          <Link href="/hakkimizda/biz-kimiz#iletisim" className={`${creamCta} mt-6`}>
            {t("sss.notFound.cta")}
          </Link>
        </section>
      </div>
    </>
  );
}
