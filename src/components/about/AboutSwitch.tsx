import Link from "@/lib/i18n/Link";
import { t } from "@/components/sections/copy";

const PAGES = [
  { key: "greenleaf", href: "/hakkimizda/greenleaf" },
  { key: "biz-kimiz", href: "/hakkimizda/biz-kimiz" },
] as const;

export type AboutPageKey = (typeof PAGES)[number]["key"];

/** K-315: "Greenleaf | Biz Kimiz" switch under the hero of both about pages. Plain links, works without JS. */
export function AboutSwitch({ current }: { current: AboutPageKey }) {
  return (
    <nav aria-label={t("about.switch.aria")} className="mx-auto max-w-page px-gutter pt-section-tight">
      <ul className="mx-auto grid max-w-xl grid-cols-2 gap-1.5 rounded-pill bg-cream-100 p-1.5 ring-1 ring-inset ring-cream-200">
        {PAGES.map((p) => {
          const active = p.key === current;
          return (
            <li key={p.key}>
              <Link
                href={p.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-control-lg items-center justify-center rounded-pill px-4 text-center text-lg font-semibold transition-[color,background-color,box-shadow] duration-250 ${
                  active ? "bg-green-700 text-white shadow-button" : "text-forest-900 hover:bg-cream-50"
                }`}
              >
                {t(`about.switch.${p.key}`)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
