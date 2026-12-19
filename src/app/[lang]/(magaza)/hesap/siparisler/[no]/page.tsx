import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberPageFrame } from "@/components/account/MemberPageFrame";
import { OrdersSection } from "@/components/account/Sections";
import { ACCOUNT_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

/** Address-dependent page: waits on purpose, like the other [param] pages (K-326). */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("member.orders.notFound.title"), robots: { index: false, follow: false }, alternates: localeAlternates("/hesap/siparisler") };
}

/** /hesap/siparisler/[no] — no order can exist while checkout is closed (K-068): shows the designed "not found" state. */
export default async function OrderPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberPageFrame path="/hesap/siparisler" title={t("member.nav.siparisler")}>
      <OrdersSection detail />
    </MemberPageFrame>
  );
}
