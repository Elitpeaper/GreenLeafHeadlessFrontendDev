import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { NewTopicForm } from "@/components/forum/NewTopicForm";
import { Breadcrumb } from "@/components/listing/Breadcrumb";
import { FORUM_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("forum.new"), robots: { index: false, follow: false }, alternates: localeAlternates("/forum/yeni-konu") };
}

/** /forum/yeni-konu?kategori= — open a topic (members only; the form sends guests to /giris). */
export default async function NewTopicPage() {
  await initLocale();
  if (!FORUM_ENABLED) notFound();
  return (
    <div className="mx-auto max-w-page px-gutter pb-section-tight pt-4 sm:pt-6">
      <Breadcrumb items={[{ href: "/forum", label: t("forum.title") }, { href: "/forum/yeni-konu", label: t("forum.new") }]} />
      <h1 className="mt-4 text-4xl text-ink">{t("forum.new")}</h1>
      <div className="mt-6">
        <MemberText scope="forum">
          <Suspense fallback={<Skeleton className="h-96" />}>
            <NewTopicForm />
          </Suspense>
        </MemberText>
      </div>
    </div>
  );
}
