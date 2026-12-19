import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberText } from "@/components/account/MemberText";
import { ForumHome } from "@/components/forum/ForumHome";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { ListingHero } from "@/components/listing/ListingHero";
import { stockPhoto } from "@/components/listing/stock";
import { FORUM_ENABLED } from "@/config/features";
import { forumRobots } from "@/lib/forum/robots";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("forum.title"), description: t("forum.meta"), robots: forumRobots(), alternates: localeAlternates("/forum") };
}

/** /forum (K-349, K-372): categories + latest topics. Data is read in the browser (local adapter), so the shell is static. */
export default async function ForumPage() {
  await initLocale();
  if (!FORUM_ENABLED) notFound();
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/forum", label: t("forum.title") }]} />
      <ListingHero className="mt-3" photo={stockPhoto("page.sss.hero")} title={t("forum.title")} lead={t("forum.lead")} />
      <MemberText scope="forum">
        <ForumHome />
      </MemberText>
    </div>
  );
}
