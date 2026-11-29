import type { Metadata } from "next";
import { AccountView, type AccountCopy } from "@/components/account/AccountView";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { site } from "@/config/site";
import { t } from "@/lib/ui-text";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false, follow: true } };

const KEYS = [
  "navLabel", "nav.genel", "nav.siparisler", "nav.sepet", "nav.favoriler", "nav.uyelik", "nav.tercihler",
  "overview.eyebrow", "overview.title", "overview.lead", "overview.cart", "overview.pv", "overview.favorites",
  "signin.title", "signin.lead", "signin.email", "signin.password", "signin.submit", "signin.note", "signin.join", "signin.memberLogin",
  "orders.title", "orders.lead", "orders.step1", "orders.step2", "orders.step3", "orders.cta",
  "cart.title", "cart.lead", "cart.empty", "cart.shop", "cart.more", "cart.total", "cart.memberTotal", "cart.pv", "cart.open",
  "favorites.title", "favorites.count", "addresses.title", "addresses.lead", "addresses.empty",
  "membership.title", "membership.lead", "membership.b1", "membership.b2", "membership.b3", "membership.pv",
  "prefs.title", "prefs.lead", "prefs.motion", "prefs.motionHint",
] as const;

/**
 * /hesap "Hesabım" (K-291, K-310): frontend-only account page. Live today on this device: cart, favourites, motion
 * preference; sign-in, orders and addresses are designed and marked "Çok yakında" (K-181/K-182). noindex (personal page).
 */
export default function AccountPage() {
  const copy: AccountCopy = Object.fromEntries(KEYS.map((k) => [k, t(`account.${k}`)]));
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/hesap", label: t("account.title") }]} />
      <ListingHero className="mt-3" photo={stockPhoto("lifestyle.window-plant")} title={t("account.title")} lead={t("account.heroLead")} />
      <AccountView copy={copy} memberLoginUrl={site.memberLoginUrl} />
    </div>
  );
}
