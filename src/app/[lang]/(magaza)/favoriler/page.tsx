import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { FavoritesList } from "@/components/listing/FavoritesList";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("favorites.title"), robots: { index: false, follow: true }, alternates: localeAlternates("/favoriler") };
}

/** /favoriler (K-033): device-local favourites; products are fetched fresh from /api/urunler. */
export default async function FavoritesPage() {
  await initLocale();
  return (
    <div className="mx-auto max-w-page px-gutter pb-8 pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/favoriler", label: t("favorites.title") }]} />
      <ListingHero className="mt-3" photo={stockPhoto("page.favoriler.hero")} title={t("favorites.title")} lead={t("favorites.note")} />
      <FavoritesList />
    </div>
  );
}
