import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberText } from "@/components/account/MemberText";
import { CategoryView } from "@/components/forum/CategoryView";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { FORUM_CATEGORIES } from "@/config/forum";
import { FORUM_ENABLED } from "@/config/features";
import { forumRobots } from "@/lib/forum/robots";
import { t } from "@/lib/ui-text";

export function generateStaticParams() {
  return FORUM_CATEGORIES.map((c) => ({ kategori: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/forum/[kategori]">): Promise<Metadata> {
  await initLocale();
  const { kategori } = await params;
  if (!FORUM_CATEGORIES.some((c) => c.slug === kategori)) return {};
  return { title: t(`forum.category.${kategori}.title`), description: t(`forum.category.${kategori}.desc`), robots: forumRobots(), alternates: localeAlternates(`/forum/${kategori}`) };
}

/** /forum/[kategori] — topic list of one category. */
export default async function ForumCategoryPage({ params }: PageProps<"/[lang]/forum/[kategori]">) {
  await initLocale();
  const { kategori } = await params;
  const cat = FORUM_CATEGORIES.find((c) => c.slug === kategori);
  if (!FORUM_ENABLED || !cat) notFound();
  const title = t(`forum.category.${cat.slug}.title`);
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/forum", label: t("forum.title") }, { href: `/forum/${cat.slug}`, label: title }]} />
      <ListingHero className="mt-3" photo={stockPhoto("page.sss.hero")} title={title} lead={t(`forum.category.${cat.slug}.desc`)} />
      <MemberText scope="forum">
        <CategoryView slug={cat.slug} staffOnly={cat.staffOnly} />
      </MemberText>
    </div>
  );
}
