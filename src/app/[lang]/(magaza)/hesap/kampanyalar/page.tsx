import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { MemberPageFrame } from "@/components/account/MemberPageFrame";
import { CampaignsSection } from "@/components/account/Sections";
import { ACCOUNT_ENABLED, CAMPAIGNS_ENABLED } from "@/config/features";
import { notFound } from "next/navigation";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("member.nav.kampanyalar"), robots: { index: false, follow: false }, alternates: localeAlternates("/hesap/kampanyalar") };
}

/** /hesap/kampanyalar (K-370 §5.1): signed-in members only; the client section redirects guests to /giris. */
export default async function Page() {
  await initLocale();
  if (!ACCOUNT_ENABLED || !CAMPAIGNS_ENABLED) notFound();
  return (
    <MemberPageFrame path="/hesap/kampanyalar" title={t("member.nav.kampanyalar")} lead={t("member.campaigns.pageLead")}>
      <CampaignsSection />
    </MemberPageFrame>
  );
}
