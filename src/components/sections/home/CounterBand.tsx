import Link from "@/lib/i18n/Link";
import { NumberTicker } from "@/components/motion/NumberTicker";
import { t } from "@/components/sections/copy";
import { home, type CounterKey } from "@/config/storefront";
import type { HomeCounts } from "@/lib/home-counts";
import { Eyebrow } from "../parts";

const HREF: Record<CounterKey, string> = {
  trProducts: "/koleksiyon/turkiyede-satista",
  products: "/urunler",
  categories: "/urunler",
  brands: "#markalar",
};
/** Brand-colour motif bars above each number (decor, never text carriers). */
const BAR = ["bg-brand-green", "bg-brand-lime", "bg-brand-blue", "bg-green-700"] as const;
const COLS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

/**
 * "Sayaç bandı" (K-348, K-358; ana-sayfa-v3 §5). Every number comes from the catalog (HomeCounts): exact value, locale
 * format, no "+" and no rounding; zero or under its configured minimum hides the item (the rest re-centre). The HTML
 * carries the FINAL value; counting is visual only (NumberTicker: no JS = static number, screen readers read it once).
 * Fixed-width tabular digits keep CLS at 0. id="sayac" is the anchor of the opening's skip link.
 */
export function CounterBand({ counts }: { counts: HomeCounts }) {
  const items = home.counters.items
    .map((key) => ({ key, value: counts[key] }))
    .filter((i) => i.value > 0 && i.value >= (home.counters.min[i.key] ?? 0));
  if (items.length === 0) return null;
  return (
    <section id="sayac" aria-labelledby="counter-title" data-counter-band="" className="relative scroll-mt-24 bg-cream-50 py-section-tight">
      <div className="mx-auto max-w-page px-gutter">
        <div className="flex flex-col items-center text-center">
          <Eyebrow center>{t("home.v3.counters.eyebrow")}</Eyebrow>
          <h2 id="counter-title" className="mt-3 text-balance text-3xl text-ink lg:text-4xl">
            {t("home.v3.counters.title")}
          </h2>
        </div>
        <ul
          className={`mt-10 grid grid-cols-2 gap-x-6 gap-y-10 [&>li:last-child:nth-child(odd)]:col-span-2 lg:[&>li:last-child:nth-child(odd)]:col-span-1 ${COLS[items.length] ?? "lg:grid-cols-4"}`}
        >
          {items.map((i, idx) => (
            <li key={i.key} data-counter-item="" className="text-center">
              <Link href={HREF[i.key]} className="group/counter block rounded-tile px-2 py-3 transition-colors duration-250 hover:bg-cream-100 focus-visible:bg-cream-100">
                <span aria-hidden="true" className={`mx-auto mb-4 block h-1.5 w-10 rounded-pill ${BAR[idx % BAR.length]}`} />
                <NumberTicker value={i.value} className="block text-4xl font-bold leading-none tracking-tight text-forest-900 tabular-nums" />
                <span className="mt-3 block text-sm font-medium text-ink">{t(`home.v3.counters.${i.key}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
