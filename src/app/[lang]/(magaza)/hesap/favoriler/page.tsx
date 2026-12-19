import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { MemberPageFrame } from "@/components/account/MemberPageFrame";
import { FavoritesSection } from "@/components/account/Sections";
import { ACCOUNT_ENABLED } from "@/config/features";
import { notFound } from "next/navigation";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("member.nav.favoriler"), robots: { index: false, follow: false }, alternates: localeAlternates("/hesap/favoriler") };
}

/** /hesap/favoriler (K-370 §5.1): signed-in members only; the client section redirects guests to /giris. */
export default async function Page() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberPageFrame path="/hesap/favoriler" title={t("member.nav.favoriler")} lead={t("member.favorites.lead")}>
      <FavoritesSection />
    </MemberPageFrame>
  );
}
