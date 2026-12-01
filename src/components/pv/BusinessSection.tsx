import { getLocale } from "#i18n-runtime";
import { INTL_TAGS } from "@/lib/i18n/config";
import { getBusinessNews } from "@/lib/content/business-news";
import { t, tRawPlan } from "./plan";

/**
 * "Greenleaf iş fırsatı" (#is-firsati) — K-085, K-099. The ONLY place on the site with earnings content.
 * Disclaimer boxes intentionally not rendered (user instruction); every figure comes from the official marketing plan
 * with attribution. Rendered only when the plan is enabled (config businessPlan / ui pv.business.plan.enabled);
 * today: disabled (S-046, numbers pending) -> the page never shows this section.
 */
export function BusinessSection() {
  const plan = tRawPlan();
  const news = getBusinessNews();
  if (!plan && !news) return null;
  const groups: Array<{ key: string; title: string; summary: string; items: Array<{ title: string; text?: string }> }> = plan
    ? [
        { key: "rewards", title: t("pv.business.group.rewards"), summary: t("pv.business.rewards.summary"), items: plan.rewards },
        { key: "margin", title: t("pv.business.group.margin"), summary: plan.marginNote ?? t("pv.business.margin.summary"), items: [] },
        { key: "profit", title: t("pv.business.group.profitShare"), summary: plan.profitShareNote ?? t("pv.business.profitShare.summary"), items: [] },
        { key: "levels", title: t("pv.business.group.levels"), summary: t("pv.business.levels.summary"), items: plan.levels },
      ]
    : [];
  return (
    <section id="is-firsati" aria-labelledby="is-firsati-title" className="mx-auto max-w-page px-gutter pt-section">
      <h2 id="is-firsati-title" className="text-3xl text-ink">
        {t("pv.business.title")}
      </h2>
      <p className="mt-3 max-w-prose text-lg text-ink-muted">{t("pv.business.intro")}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {groups.map((g) => (
          <details key={g.key} open className="group rounded-lg bg-surface p-5 ring-1 ring-line" data-motion="accordion">
            <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between text-xl font-medium [&::-webkit-details-marker]:hidden">
              {g.title}
            </summary>
            <p className="mt-2 text-base text-ink-muted">{g.summary}</p>
            {g.items.length > 0 && (
              <ol className="mt-4 grid gap-2" data-motion="stagger">
                {g.items.map((it) => (
                  <li key={it.title} className="rounded-md bg-surface-muted p-3 text-sm">
                    <span className="font-semibold text-ink">{it.title}</span>
                    {it.text && <span className="block text-ink-muted">{it.text}</span>}
                  </li>
                ))}
              </ol>
            )}
          </details>
        ))}
      </div>
      {news && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2" data-motion="stagger">
          {news.items.map((it) => {
            return (
              <li key={it.id} className="flex flex-col rounded-lg bg-surface p-5 ring-1 ring-line">
                <time dateTime={it.date} className="text-sm text-ink-muted">
                  {new Date(it.date).toLocaleDateString(INTL_TAGS[getLocale()], { day: "numeric", month: "long", year: "numeric" })}
                </time>
                <h3 className="mt-1 text-xl font-medium text-ink">{it.title}</h3>
                <p className="mt-2 text-base text-ink-muted">{it.summary}</p>
                {it.facts.length > 0 && (
                  <ul className="mt-3 grid gap-1 text-sm text-ink">
                    {it.facts.map((f) => (
                      <li key={f} className="rounded-md bg-surface-muted p-3">
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href={it.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex min-h-tap items-center pt-3 text-base font-medium text-green-700 underline underline-offset-4"
                >
                  {t("pv.business.sourceLink")}
                  <span className="sr-only"> ({t("common.opensNewTab")}): {it.title}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
