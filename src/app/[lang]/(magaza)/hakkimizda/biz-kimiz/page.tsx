import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/lib/i18n/Link";
import { AboutSwitch } from "@/components/about/AboutSwitch";
import { ContactSection } from "@/components/about/ContactSection";
import { PhotoGallery } from "@/components/about/PhotoGallery";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { siteReady } from "@/components/coming-soon/placeholders";
import { t } from "@/components/sections/copy";
import { HeroPhoto, PageHero, creamCta, creamLink } from "@/components/sections/PageHero";
import { InlineStripe } from "@/components/sections/parts";
import { Tag } from "@/components/ui/icons";
import { Leaf, Package, User } from "@/components/ui/lucide";
import { site } from "@/config/site";
import { getBizKimiz } from "@/lib/content/biz-kimiz";
import { getStockImage } from "@/lib/images";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return {
    title: t("about.us.title"),
    description: t("about.us.body"),
    alternates: localeAlternates("/hakkimizda/biz-kimiz"),
    robots: { index: !getBizKimiz().placeholder, follow: true },
  };
}

/**
 * K-315 "Biz Kimiz": the Greenleaf franchise business behind this site. A template — everything personal comes from
 * data/content/biz-kimiz.tr.json (lorem ipsum until the real texts arrive, K-320; noindex meanwhile) and src/config/site.ts.
 * Order: hero → switch → owner → three facts → story (+ milestones) → team (off: SHOW_TEAM) → gallery → contact.
 */
/** Team section switched off for now (user request 2026-12-05, K-331). Data stays in biz-kimiz.tr.json; set true to show. */
const SHOW_TEAM = false;

export default async function AboutUsPage() {
  await initLocale();
  const { owner, story, milestones, team, gallery } = getBizKimiz();
  const stand = getStockImage("membership.scene");
  const photo = owner.photo ?? stand;
  const message = owner.message.length > 0 ? owner.message : [t("about.us.intro.1"), t("about.us.intro.2")];
  const facts = [
    { icon: Leaf, key: "franchise" },
    { icon: Package, key: "products" },
    { icon: Tag, key: "prices" },
  ];

  return (
    <>
      <PageHero
        id="us-title"
        eyebrow={t("about.us.eyebrow")}
        title={t("about.us.title")}
        body={t("about.us.body")}
        actions={
          <>
            <Link href="#galeri" className={creamCta}>
              {t("about.us.gallery.title")}
            </Link>
            <Link href="#iletisim" className={creamLink}>
              {t("about.contact.title")} <span aria-hidden="true">→</span>
            </Link>
          </>
        }
        visual={<HeroPhoto slot="brand.story.1" />}
      />
      <AboutSwitch current="biz-kimiz" />

      {/* Owner: portrait + message. The real name in site.ts wins over owner.name. */}
      <section aria-labelledby="owner-title" className="mx-auto max-w-page px-gutter pt-section">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {photo && (
            <div className="relative aspect-[4/5] overflow-hidden rounded-panel rounded-bl-2xl bg-surface-muted shadow-long max-md:aspect-[4/3]">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
            </div>
          )}
          <div>
            <InlineStripe />
            <h2 id="owner-title" className="mt-4 text-3xl text-ink lg:text-4xl">
              {siteReady.sellerName ? site.sellerName : owner.name || t("about.us.owner.title")}
            </h2>
            <p className="mt-2 text-lg font-medium text-green-700">{t("site.sellerTitle")}</p>
            <div className="mt-6 max-w-prose space-y-4 text-lg text-ink-muted">
              {message.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="facts-title" className="mx-auto max-w-page px-gutter pt-section">
        <h2 id="facts-title" className="text-3xl text-ink">
          {t("about.us.facts.title")}
        </h2>
        <ul className="mt-8 grid gap-grid-gap md:grid-cols-3">
          {facts.map(({ icon: Icon, key }) => (
            <li key={key} className="rounded-tile bg-cream-50 p-6 ring-1 ring-inset ring-cream-200 sm:p-8">
              <span className="grid size-14 place-items-center rounded-full bg-green-50 ring-1 ring-green-100">
                <Icon width={26} height={26} className="text-green-700" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl text-ink">{t(`about.us.facts.${key}.title`)}</h3>
              <p className="mt-2 text-ink-muted">{t(`about.us.facts.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="story-title" className="mx-auto max-w-page px-gutter pt-section">
        <div className="rounded-panel bg-gradient-forest-deep p-7 text-cream-100 shadow-long sm:p-10 lg:p-14">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="story-title" className="text-3xl text-cream-200 lg:text-4xl">
              {t("about.us.story.title")}
            </h2>
            {story.length === 0 && <ComingSoonBadge size="md" tone="onDark" />}
          </div>
          <div className="mt-5 max-w-prose space-y-4 text-lg">
            {(story.length > 0 ? story : [t("about.us.story.soon")]).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {milestones.length > 0 && (
            <ol className="mt-10 grid gap-8 border-t border-cream-100/20 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {milestones.map((m) => (
                <li key={`${m.year}-${m.title}`}>
                  <p className="text-2xl font-semibold tabular-nums text-lime-200">{m.year}</p>
                  <h3 className="mt-2 text-lg text-cream-50">{m.title}</h3>
                  {m.text && <p className="mt-1 text-cream-100/85">{m.text}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {SHOW_TEAM && team.length > 0 && (
        <section aria-labelledby="team-title" className="mx-auto max-w-page px-gutter pt-section">
          <h2 id="team-title" className="text-3xl text-ink">
            {t("about.us.team.title")}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-grid-gap md:grid-cols-3 lg:grid-cols-4">
            {team.map((m) => (
              <li key={m.name}>
                <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-tile bg-green-50 shadow-card">
                  {m.photo ? (
                    <Image src={m.photo.src} alt={m.photo.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
                  ) : (
                    <User size={56} className="text-green-700" />
                  )}
                </div>
                <h3 className="mt-4 text-lg text-ink">{m.name}</h3>
                <p className="text-sm text-ink-muted">{m.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {gallery.items.length > 0 && (
        <section id="galeri" aria-labelledby="gallery-title" className="mx-auto max-w-page scroll-mt-32 px-gutter pt-section">
          <h2 id="gallery-title" className="text-3xl text-ink lg:text-4xl">
            {t("about.us.gallery.title")}
          </h2>
          {/* The "our shop, our team" lead is only true once the owner's own photos are in */}
          <p className="mb-8 mt-3 max-w-prose text-lg text-ink-muted">{t(gallery.own ? "about.us.gallery.leadOwn" : "about.us.gallery.lead")}</p>
          <PhotoGallery
            items={gallery.items}
            labels={{
              filterAria: t("about.us.gallery.filterAria"),
              all: t("about.us.gallery.all"),
              open: t("about.us.gallery.open", { n: "{n}" }),
              dialog: t("about.us.gallery.dialog"),
              close: t("common.close"),
              prev: t("about.us.gallery.prev"),
              next: t("about.us.gallery.next"),
            }}
          />
        </section>
      )}

      <ContactSection />
    </>
  );
}
