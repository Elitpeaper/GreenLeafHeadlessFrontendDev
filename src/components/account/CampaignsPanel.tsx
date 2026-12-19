"use client";

import Link from "@/lib/i18n/Link";
import { btnPrimary, card } from "@/components/account/ui";
import { EmptyNews } from "@/components/illustrations/empty-states";
import { useT } from "@/lib/ui-text/client";

/**
 * /hesap/kampanyalar — members-only campaigns (K-349 infrastructure). The campaign data layer (src/lib/campaigns) is built
 * by the home-page developer; until it is wired here the tab shows the designed empty state.
 */
export function CampaignsPanel() {
  const { t } = useT();
  return (
    <section className={card} aria-labelledby="camp-t">
      <h2 id="camp-t" className="text-2xl text-ink">
        {t("member.nav.kampanyalar")}
      </h2>
      <div className="mt-5 flex flex-col items-center gap-3 rounded-xl bg-cream-50 p-8 text-center ring-1 ring-line">
        <EmptyNews className="w-32" />
        <p className="font-medium text-ink">{t("member.campaigns.empty")}</p>
        <p className="max-w-md text-sm text-ink-muted">{t("member.campaigns.lead")}</p>
        <Link href="/koleksiyon/turkiyede-satista" className={`${btnPrimary} mt-2`}>
          {t("member.dash.shop")}
        </Link>
      </div>
    </section>
  );
}
