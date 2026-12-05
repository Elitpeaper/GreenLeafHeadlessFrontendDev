import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FinderPage } from "@/components/finder/FinderPage";
import { getSkinType, SKIN_TYPES } from "@/lib/catalog/skin";
import { t } from "@/components/sections/copy";

/**
 * Dev-only check off: this page reads `params` and waits on purpose. No skeleton (K-192: it shifted the layout), slow
 * navigations show the forest curtain (K-308), and unknown addresses keep a real 404 status.
 */
export const instant = false;

export function generateStaticParams() {
  return SKIN_TYPES.map((s) => ({ tip: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/cilt-tipine-gore/[tip]">): Promise<Metadata> {
  await initLocale();
  const s = getSkinType((await params).tip);
  return s ? { title: t(`finder.typePage.${s.slug}.title`), alternates: localeAlternates(`/cilt-tipine-gore/${s.slug}`) } : {};
}

/** Pre-selected finder page (K-087, 5 indexed pages) with the 80–150 word type text. */
export default async function SkinTypePage({ params, searchParams }: PageProps<"/[lang]/cilt-tipine-gore/[tip]">) {
  await initLocale();
  const s = getSkinType((await params).tip);
  if (!s) notFound();
  return <FinderPage tip={s.slug} searchParams={searchParams} />;
}
