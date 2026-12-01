import { getLocale } from "#i18n-runtime";
import { INTL_TAGS } from "@/lib/i18n/config";
import Link from "@/lib/i18n/Link";
import type { ReactNode } from "react";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { ArrowRight, Info, ShieldCheck } from "@/components/ui/lucide";
import { t } from "@/lib/ui-text";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}
export interface LegalText {
  updated: string;
  sections: LegalSection[];
}

/**
 * K-311 legal page template (SAYFA-HARITASI §2.4): sticky side nav with every legal page (current marked, pages without a
 * text carry "Çok yakında"), then either the document (title, last updated, table of contents, numbered sections) or the
 * page's coming-soon panel passed as children. A help card links to /sss. Server component.
 */
export function LegalLayout({
  slugs,
  current,
  ready,
  title,
  text,
  children,
}: {
  slugs: readonly string[];
  current: string;
  /** slugs that have a published text */
  ready: ReadonlySet<string>;
  title: string;
  text: LegalText | null;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-page gap-8 px-gutter pb-section-tight pt-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12 lg:pt-10">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
        <nav aria-label={t("legal.nav")} className="rounded-tile bg-surface p-3 shadow-xs ring-1 ring-line">
          <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-eyebrow text-ink-muted">{t("legal.eyebrow")}</p>
          <ul className="flex flex-col gap-0.5">
            {slugs.map((s) => {
              const on = s === current;
              return (
                <li key={s}>
                  <Link
                    href={`/yasal/${s}`}
                    aria-current={on ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-md px-3 text-sm transition-colors duration-250 ${
                      on ? "bg-green-50 font-semibold text-green-800" : "text-ink hover:bg-surface-muted"
                    }`}
                  >
                    <span>{t(`legal.title.${s}`)}</span>
                    {!ready.has(s) && <ComingSoonBadge className="shrink-0" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <Link
          href="/sss"
          className="group flex items-start gap-3 rounded-tile bg-cream-50 p-4 ring-1 ring-line transition-[box-shadow,background-color] duration-250 hover:bg-surface hover:shadow-tile"
        >
          <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-green-700" />
          <span className="text-sm text-ink">
            <span className="block font-semibold">{t("legal.help.title")}</span>
            <span className="mt-0.5 block text-ink-muted">{t("legal.help.body")}</span>
            <span className="mt-2 inline-flex items-center gap-1 font-medium text-green-700">
              {t("legal.help.cta")} <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-250 group-hover:translate-x-0.5" />
            </span>
          </span>
        </Link>
      </aside>

      {text ? (
        <article className="min-w-0">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-green-700">
            <ShieldCheck size={18} aria-hidden="true" />
            {t("legal.eyebrow")}
          </p>
          <h1 className="mt-3 text-balance text-4xl text-ink md:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-ink-muted">{t("legal.updated", { tarih: new Date(text.updated).toLocaleDateString(INTL_TAGS[getLocale()], { day: "numeric", month: "long", year: "numeric" }) })}</p>
          {text.sections.length > 2 && (
            <nav aria-label={t("legal.toc")} className="mt-8 rounded-tile bg-cream-50 p-5 ring-1 ring-line">
              <p className="text-sm font-semibold text-ink">{t("legal.toc")}</p>
              <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                {text.sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-green-800 underline decoration-green-200 underline-offset-4 hover:decoration-current">
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="mt-10 flex max-w-prose flex-col gap-10">
            {text.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                <h2 id={`${s.id}-h`} className="flex items-baseline gap-3 text-2xl text-ink">
                  <span className="text-base font-semibold tabular-nums text-green-700">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                {s.paragraphs.map((p, j) => (
                  <p key={j} className="mt-3 text-pretty leading-relaxed text-ink">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      ) : (
        <div className="min-w-0">{children}</div>
      )}
    </div>
  );
}
