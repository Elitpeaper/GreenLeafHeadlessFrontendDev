import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { FinderPage } from "@/components/finder/FinderPage";
import { t } from "@/components/sections/copy";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("finder.title"), description: t("finder.intro"), alternates: localeAlternates("/cilt-tipine-gore") };
}

/** /cilt-tipine-gore (K-089). Selections live in the URL (?tip=&hassas=&ihtiyac=&rutin=&gorunum=). */
export default async function SkinFinderPage({ searchParams }: PageProps<"/[lang]/cilt-tipine-gore">) {
  await initLocale();
  return <FinderPage searchParams={searchParams} />;
}
