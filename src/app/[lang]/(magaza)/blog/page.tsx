import { initLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { IndexPage, indexMetadata } from "@/components/blog/routes";

/** /blog — article grid (K-180). ?kategori=&sayfa= */
export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return indexMetadata("blog");
}

export default async function BlogPage({ searchParams }: PageProps<"/[lang]/blog">) {
  await initLocale();
  return <IndexPage type="blog" searchParams={searchParams} />;
}
