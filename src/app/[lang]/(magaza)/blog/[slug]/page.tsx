import { initLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { ArticlePage, articleMetadata, staticParams } from "@/components/blog/routes";

/** /blog/{slug} — article detail (K-180). */
export function generateStaticParams() {
  return staticParams("blog");
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  await initLocale();
  return articleMetadata("blog", (await params).slug);
}

export default async function BlogArticlePage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  await initLocale();
  return <ArticlePage type="blog" slug={(await params).slug} />;
}
