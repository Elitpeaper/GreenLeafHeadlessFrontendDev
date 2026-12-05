/**
 * Forest footer (K-189, replaces K-078): forest-800 → forest-950 gradient + felt grain, radius.panel top corners,
 * cream-100 text (9.12+), logo on a white plate (logo only on white), light "Çok yakında" pills, signature stripe last.
 * Desktop: brand column + 4 link columns. Mobile: brand + PV strip on top, link columns as accordions (<details>),
 * legal links always flat (visible), seller band + stripe last. Certificate mini badges: none until PDFs exist (K-058).
 * Motion hooks: data-motion="footer-stripe" | "footer-watermark".
 */
import Link from "@/lib/i18n/Link";
import { BrandStripe } from "@/components/brand/BrandStripe";
import { LeafCluster } from "@/components/brand/LeafCluster";
import { TextureGrain } from "@/components/illustrations/textures";
import { ComingSoonBadge, ComingSoonLink, siteReady } from "@/components/coming-soon";
import { Logo } from "@/components/brand/Logo";
import { LanguageLinks } from "./LanguageSwitcher";
import { HideOnHome } from "./HideOnHome";
import { ArrowRight, Instagram, Mail, Phone, Sprout } from "@/components/ui/lucide";
import { isPagePassive } from "@/config/page-status";
import { site } from "@/config/site";
import { t } from "@/lib/ui-text";
import type { SiteNavGroup } from "@/lib/site-nav";
import type { MenuRootNav } from "./menu-model";

/** soon = target page exists but shows the K-181 "Çok yakında" state → K-182 badge next to the link. */
type FLink = { href: string | null; label: string; soon?: boolean; external?: boolean };

export function Footer({ roots, siteNav }: { roots: MenuRootNav[]; siteNav: SiteNavGroup[] }) {
  // K-266: every link column except the shop roots comes from the single siteNav source (same as Keşfet panel + drawer).
  const toLinks = (g: SiteNavGroup | undefined): FLink[] =>
    (g?.items ?? []).map((i) => ({ href: i.href, label: i.label, soon: i.soon, external: i.external }));
  // `key` is a fixed id: titles are translated text and two columns may share one ("Alışveriş").
  const columns: { key: string; title: string; links: FLink[] }[] = [
    { key: "shop", title: t("footer.col.shop"), links: roots.map((r) => ({ href: r.href, label: r.title })) },
    ...siteNav.filter((g) => g.key !== "yardim").map((g) => ({ key: g.key, title: g.label, links: toLinks(g) })),
  ];
  const legalGroup = siteNav.find((g) => g.key === "yardim");
  const legal: FLink[] = toLinks(legalGroup);
  const linkCls =
    "inline-flex min-h-tap-min items-center text-sm text-cream-100 transition-[color,translate] duration-250 hover:text-white motion-safe:hover:translate-x-1";
  // K-295: one <li> flex row, no wrapper span; the draw-underline span only on desktop (hover devices).
  const itemCls = "flex flex-wrap items-center gap-x-2";
  const item = (l: FLink, draw: boolean) => {
    const label = draw ? <span data-link-draw="">{l.label}</span> : l.label;
    return (
      <>
        {l.href === null ? (
          <span className="inline-flex min-h-tap-min items-center text-sm text-cream-100/80">{l.label}</span>
        ) : l.external ? (
          <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{label}</a>
        ) : (
          <Link href={l.href} className={linkCls}>{label}</Link>
        )}
        {l.soon && <ComingSoonBadge tone="onDark" />}
      </>
    );
  };
  const seller = siteReady.sellerName ? site.sellerName : t("brand.siteName");

  return (
    <footer
      className="relative -mt-9 overflow-hidden rounded-t-panel [contain-intrinsic-size:auto_640px] [content-visibility:auto] bg-gradient-forest-deep text-cream-100"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <TextureGrain strength={0.12} />
      </div>
      <LeafCluster className="pointer-events-none absolute -bottom-10 -right-16 w-[28rem] opacity-[0.10]" />

      <div className="relative mx-auto max-w-page px-gutter pt-[calc(var(--spacing-section-tight)+2.25rem)]">
        {/* [A] PV + finder strip (hidden on home, A-11) */}
        <HideOnHome>
        <div className="grid gap-4 rounded-tile bg-surface p-5 text-ink shadow-card-on-forest sm:p-6 md:grid-cols-2 md:gap-8">
          <div className="flex items-start gap-4">
            <span aria-hidden="true" className="grid h-10 min-w-14 shrink-0 place-items-center rounded-pill bg-lime-100 text-sm font-bold text-lime-700">
              PV
            </span>
            <p className="text-base">
              {t("footer.pvStrip")}{" "}
              <ComingSoonLink href="/pv-nedir" soon={isPagePassive("/pv-nedir")} soonClassName="font-medium text-ink-muted" className="font-medium text-green-700 underline underline-offset-4 transition-colors duration-250 hover:text-green-800">
                {t("footer.pvStrip.link")}
              </ComingSoonLink>
            </p>
          </div>
          <Link href="/cilt-tipine-gore" className="group flex items-start gap-4 md:border-l md:border-line md:pl-8">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700">
              <Sprout size={22} />
            </span>
            <span className="text-base">
              <span className="font-medium text-ink transition-colors duration-250 group-hover:text-green-800">{t("footer.link.finder")}</span>
              <span className="block text-sm text-ink-muted">{t("footer.finderStrip")}</span>
            </span>
            <ArrowRight size={20} className="ml-auto mt-1 shrink-0 text-green-700 transition-transform duration-250 motion-safe:group-hover:translate-x-1" />
          </Link>
        </div>

        </HideOnHome>

        {/* [B] Columns */}
        <nav aria-label={t("footer.nav.aria")} className="mt-stack grid gap-grid-gap lg:grid-cols-[1.3fr_1.5fr_1fr_1fr_1fr_1fr]">
          <div className="pb-4 lg:pr-6">
            <div className="inline-flex rounded-tile bg-surface p-4 shadow-long">
              <Logo height={36} />
            </div>
            <p className="mt-4 max-w-sm text-sm text-cream-100">{t("footer.about")}</p>
            <p className="mt-2 max-w-sm text-sm text-cream-100/90">{t("brand.originNote")}</p>
          </div>

          {/* Desktop columns */}
          {columns.map((c, i) => (
            <div key={c.key} className="hidden lg:block">
              <h2 className="font-sans text-sm font-semibold tracking-normal text-cream-200">{c.title}</h2>
              <ul className={`mt-3 ${i === 0 ? "grid grid-cols-2 gap-x-4" : ""}`}>
                {c.links.map((l) => (
                  <li key={l.href ?? l.label} className={itemCls}>
                    {item(l, true)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="hidden lg:block">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-cream-200">{t("footer.col.legal")}</h2>
            <ul className="mt-3">
              {legal.map((l) => (
                <li key={l.href ?? l.label} className={itemCls}>
                  {item(l, true)}
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile accordions */}
          <div className="divide-y divide-cream-100/20 border-y border-cream-100/20 lg:hidden">
            {columns.map((c) => (
              <details key={c.key} className="group/acc">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-base font-semibold [&::-webkit-details-marker]:hidden">
                  <h2 className="font-sans text-base font-semibold tracking-normal text-cream-200">{c.title}</h2>
                  <span aria-hidden="true" className="mr-1 size-2.5 -translate-y-0.5 rotate-45 border-b-2 border-r-2 border-cream-100 transition-transform duration-250 group-open/acc:-rotate-[135deg] group-open/acc:translate-y-0.5" />
                </summary>
                <ul className="grid grid-cols-2 gap-x-4 pb-4">
                  {c.links.map((l) => (
                    <li key={l.href ?? l.label} className={itemCls}>
                      {item(l, false)}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-6 lg:hidden">
            {legal.map((l) => (
              <li key={l.href ?? l.label} className={itemCls}>
                {item(l, false)}
              </li>
            ))}
          </ul>
        </nav>

        {/* [C] Seller band */}
        <div className="mt-stack flex flex-col gap-3 border-t border-cream-100/20 py-6 text-sm text-cream-100 md:flex-row md:flex-wrap md:items-center md:gap-x-8">
          <p className="font-medium text-cream-200">
            {siteReady.sellerName ? `${site.sellerName} — ${t("site.sellerTitle")}` : t("site.sellerTitle")}
          </p>
          {/* K-182: placeholder contact values are never links — icon + "Çok yakında" pill until site.ts is filled. */}
          <span className="inline-flex min-h-tap-min items-center gap-2">
            <Mail size={18} />
            <ComingSoonLink href={`mailto:${site.email}`} hideLabelWhenSoon badge={{ tone: "onDark" }} className="transition-colors duration-250 hover:text-white">
              {site.email}
            </ComingSoonLink>
          </span>
          <span className="inline-flex min-h-tap-min items-center gap-2">
            <Phone size={18} />
            <ComingSoonLink href={`tel:${site.phone.e164}`} hideLabelWhenSoon badge={{ tone: "onDark" }} className="transition-colors duration-250 hover:text-white">
              {site.phone.display}
            </ComingSoonLink>
          </span>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-tap-min items-center gap-2 transition-colors duration-250 hover:text-white"
          >
            <Instagram size={18} />
            {site.instagram.handle}
            <span className="sr-only"> ({t("common.opensNewTab")})</span>
          </a>
          <LanguageLinks tone="onDark" className="md:ml-auto" />
          <p className="md:basis-full">{t("footer.copyright", { year: site.copyrightYear, seller })}</p>
        </div>
      </div>

      {/* [D] Signature stripe */}
      <BrandStripe animate="scroll" className="relative" />
    </footer>
  );
}
