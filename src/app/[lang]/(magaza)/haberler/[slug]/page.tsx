import { initLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { ArticlePage, articleMetadata, staticParams } from "@/components/blog/routes";

/**
 * Dev-only check off: this page reads `params` and waits on purpose. No skeleton (K-192: it shifted the layout), slow
 * navigations show the forest curtain (K-308), and unknown addresses keep a real 404 status.
 */
export const instant = false;

/** /haberler/{slug} — news detail (K-180). */
export function generateStaticParams() {
  return staticParams("haber");
}

export async function generateMetadata({ params }: PageProps<"/[lang]/haberler/[slug]">): Promise<Metadata> {
  await initLocale();
  return articleMetadata("haber", (await params).slug);
}

export default async function NewsArticlePage({ params }: PageProps<"/[lang]/haberler/[slug]">) {
  await initLocale();
  return <ArticlePage type="haber" slug={(await params).slug} />;
}
