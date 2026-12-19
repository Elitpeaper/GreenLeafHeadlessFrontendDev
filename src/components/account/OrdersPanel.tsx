"use client";

import Link from "@/lib/i18n/Link";
import { btnGhost, btnPrimary, card } from "@/components/account/ui";
import { EmptyDocument } from "@/components/illustrations/empty-states";
import { ArrowRight } from "@/components/ui/lucide";
import { useT } from "@/lib/ui-text/client";

/**
 * /hesap/siparisler and /hesap/siparisler/[no]. Checkout is closed (K-068), so no order can exist yet: both screens show
 * the designed empty state. No sample orders (K-018). When the backend adapter returns orders, `account.listOrders()`
 * feeds a list here.
 */
export function OrdersPanel({ detail = false }: { detail?: boolean }) {
  const { t } = useT();
  return (
    <section className={card} aria-labelledby="orders-t">
      <h2 id="orders-t" className="text-2xl text-ink">
        {t(detail ? "member.orders.notFound.title" : "member.nav.siparisler")}
      </h2>
      <div className="mt-5 grid items-center gap-6 rounded-xl bg-cream-50 p-6 ring-1 ring-line sm:grid-cols-[10rem_minmax(0,1fr)]">
        <EmptyDocument className="mx-auto w-32 sm:w-40" />
        <div>
          <p className="font-medium text-ink">{t(detail ? "member.orders.notFound.lead" : "member.orders.empty")}</p>
          <p className="mt-1 text-ink-muted">{t("member.orders.lead")}</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {["member.orders.step1", "member.orders.step2", "member.orders.step3"].map((k, i) => (
              <li key={k} className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-green-700 text-sm font-semibold text-white">{i + 1}</span>
                <span className="text-sm text-ink">{t(k)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/urunler" className={btnPrimary}>
              {t("member.orders.cta")}
              <ArrowRight size={18} />
            </Link>
            {detail && (
              <Link href="/hesap/siparisler" className={btnGhost}>
                {t("member.orders.back")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
