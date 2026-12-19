import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import type { AccountCopy } from "@/components/account/AccountView";
import { AccountHome } from "@/components/account/AccountHome";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { site } from "@/config/site";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("account.title"), robots: { index: false, follow: true }, alternates: localeAlternates("/hesap") };
}

const KEYS = [
  "navLabel", "nav.genel", "nav.siparisler", "nav.sepet", "nav.favoriler", "nav.uyelik", "nav.tercihler",
  "overview.eyebrow", "overview.title", "overview.lead", "overview.cart", "overview.pv", "overview.favorites",
  "signin.title", "signin.lead", "signin.enabled.title", "signin.enabled.lead", "signin.enabled.login", "signin.email", "signin.password", "signin.submit", "signin.note", "signin.join", "signin.memberLogin",
  "orders.title", "orders.lead", "orders.step1", "orders.step2", "orders.step3", "orders.cta",
  "cart.title", "cart.lead", "cart.empty", "cart.shop", "cart.more", "cart.total", "cart.memberTotal", "cart.pv", "cart.open",
  "favorites.title", "favorites.count", "addresses.title", "addresses.lead", "addresses.empty",
  "membership.title", "membership.lead", "membership.b1", "membership.b2", "membership.b3", "membership.pv",
  "prefs.title", "prefs.lead", "prefs.motion", "prefs.motionHint",
] as const;

/**
 * /hesap "Hesabım" (K-291, K-310, K-337): guest -> device view (cart, favourites) with sign-in / sign-up; signed-in member ->
 * dashboard (client switch in AccountHome). With ACCOUNT_ENABLED off the old "Çok yakında" view returns. noindex (personal page).
 */
export default async function AccountPage() {
  await initLocale();
  const copy: AccountCopy = Object.fromEntries(KEYS.map((k) => [k, t(`account.${k}`)]));
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/hesap", label: t("account.title") }]} />
      <ListingHero className="mt-3" photo={stockPhoto("lifestyle.window-plant")} title={t("account.title")} lead={t("account.heroLead")} />
      <MemberText scope="member">
        <Suspense fallback={<div className="mt-8"><Skeleton className="h-96" /></div>}>
          <AccountHome copy={copy} memberLoginUrl={site.memberLoginUrl} />
        </Suspense>
      </MemberText>
    </div>
  );
}
