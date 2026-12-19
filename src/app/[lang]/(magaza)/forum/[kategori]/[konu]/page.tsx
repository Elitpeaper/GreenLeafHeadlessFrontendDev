import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { TopicView } from "@/components/forum/TopicView";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { FORUM_CATEGORIES } from "@/config/forum";
import { FORUM_ENABLED } from "@/config/features";
import { forumRobots } from "@/lib/forum/robots";
import { topicIdOf } from "@/lib/forum/slug";
import { t } from "@/lib/ui-text";

/** Address-dependent page: waits on purpose (K-326). Topics are read in the browser, so the title is generic. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/forum/[kategori]/[konu]">): Promise<Metadata> {
  await initLocale();
  const { kategori, konu } = await params;
  return { title: t("forum.topic.meta"), robots: forumRobots(), alternates: localeAlternates(`/forum/${kategori}/${konu}`) };
}

/** /forum/[kategori]/[konu] — `konu` = {slug}-{id}; the id is authoritative, a stale slug is corrected in the browser. */
export default async function ForumTopicPage({ params }: PageProps<"/[lang]/forum/[kategori]/[konu]">) {
  await initLocale();
  const { kategori, konu } = await params;
  const cat = FORUM_CATEGORIES.find((c) => c.slug === kategori);
  if (!FORUM_ENABLED || !cat) notFound();
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb
        items={[
          { href: "/forum", label: t("forum.title") },
          { href: `/forum/${cat.slug}`, label: t(`forum.category.${cat.slug}.title`) },
          { href: `/forum/${cat.slug}/${konu}`, label: t("forum.topic.crumb") },
        ]}
      />
      <MemberText scope="forum">
        <Suspense fallback={<div className="mt-8"><Skeleton className="h-72" /></div>}>
          <TopicView id={topicIdOf(konu)} segment={konu} />
        </Suspense>
      </MemberText>
    </div>
  );
}
