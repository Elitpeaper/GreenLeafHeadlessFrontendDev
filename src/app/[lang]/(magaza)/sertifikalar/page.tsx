import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { HeroPhoto, PageHero } from "@/components/sections/PageHero";
import { Info, ShieldCheck } from "@/components/ui/lucide";
import { t } from "@/components/sections/copy";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("certificates.title"), description: t("certificates.intro"), alternates: localeAlternates("/sertifikalar") };
}

/**
 * Manufacturer certificates (K-045, K-058). A badge is a link ONLY when its PDF exists; until the documents are
 * delivered each certificate shows as a card with the "Çok yakında" pill (K-181/K-182 — no dead links, no
 * internal notes). To publish: set `pdf` below (files under public/belgeler/).
 */
const CERTIFICATES: Array<{ type: "iso22716" | "gmp" | "halal"; pdf: string | null }> = [
  { type: "iso22716", pdf: null },
  { type: "gmp", pdf: null },
  { type: "halal", pdf: null },
];

export default async function CertificatesPage() {
  await initLocale();
  return (
    <>
      <PageHero
        id="cert-title"
        eyebrow={t("brand.name")}
        title={t("certificates.title")}
        body={CERTIFICATES.some((c) => c.pdf) ? t("certificates.intro") : t("certificates.soonIntro")}
        visual={<HeroPhoto slot="page.sertifikalar.hero" glyph="certificate" />}
      />
    <div className="mx-auto max-w-page px-gutter py-section-tight">
      {/* K-312: each card = mark + short name + full name + what the standard covers + document state (PDF link or "Çok yakında") */}
      <ul className="grid gap-grid-gap md:grid-cols-3">
        {CERTIFICATES.map((c, i) => (
          <li key={c.type}>
            <article
              data-motion="M-21"
              className="group relative flex h-full flex-col overflow-hidden rounded-tile bg-surface shadow-card ring-1 ring-line transition-[box-shadow,translate] duration-250 hover:shadow-lift motion-safe:hover:-translate-y-1"
            >
              <div aria-hidden="true" className="grid grid-rows-[4px_3px_3px]">
                <span className="bg-brand-green" />
                <span className="bg-brand-lime" />
                <span className="bg-brand-blue" />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-16 place-items-center rounded-full bg-green-50 ring-1 ring-green-100 transition-transform duration-500 motion-safe:group-hover:rotate-[8deg]">
                    <ShieldCheck size={32} className="text-green-700" />
                  </span>
                  <span aria-hidden="true" className="text-5xl font-bold tabular-nums leading-none text-cream-200">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="mt-5 text-2xl text-ink">{t(`certificates.badge.${c.type}`)}</h2>
                <p className="mt-1 text-sm font-medium text-green-800">{t(`certificates.full.${c.type}`)}</p>
                <p className="mt-3 flex-1 text-pretty text-ink-muted">{t(`certificates.desc.${c.type}`)}</p>
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-sm text-ink-muted">{t("certificates.document")}</span>
                  {c.pdf ? (
                    <a
                      href={c.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-tap-min items-center gap-1.5 rounded-pill bg-green-700 px-4 text-sm font-medium text-white transition-colors duration-250 hover:bg-green-800 after:absolute after:inset-0 after:content-['']"
                    >
                      PDF ↗<span className="sr-only"> ({t("common.opensNewTab")})</span>
                    </a>
                  ) : (
                    <ComingSoonBadge />
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <p className="mt-8 flex max-w-prose items-start gap-2 text-sm text-ink-muted">
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-green-700" />
        {t("certificates.note")}
      </p>
    </div>
    </>
  );
}
