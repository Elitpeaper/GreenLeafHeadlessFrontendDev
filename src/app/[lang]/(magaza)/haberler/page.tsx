import { initLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { IndexPage, indexMetadata } from "@/components/blog/routes";

/** /haberler — news grid (K-180). ?kategori=&sayfa= */
export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return indexMetadata("haber");
}

export default async function NewsPage({ searchParams }: PageProps<"/[lang]/haberler">) {
  await initLocale();
  return <IndexPage type="haber" searchParams={searchParams} />;
}
