import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import legal from "@data/content/legal.tr.json";
import { ComingSoonPage, type IllustrationKind } from "@/components/coming-soon";
import { LegalLayout, type LegalText } from "@/components/legal/LegalLayout";
import { t } from "@/lib/ui-text";

/**
 * Dev-only check off: this page reads `params` and waits on purpose. No skeleton (K-192: it shifted the layout), slow
 * navigations show the forest curtain (K-308), and unknown addresses keep a real 404 status.
 */
export const instant = false;

/**
 * SAYFA-HARITASI #15–18 + #22. Until the reviewed texts arrive (icerik-editoru, K-019) every legal page is a
 * K-181 "Çok yakında" page — no draft/expert notes in the UI. K-311: LegalLayout (side nav of all legal pages + help card)
 * renders a text from data/content/legal.tr.json per §2.4 (title, last updated, table of contents, sections) and keeps
 * ComingSoonPage for slugs without text.
 */
const LEGAL_SLUGS = [
  "kvkk-aydinlatma-metni",
  "cerez-politikasi",
  "kullanim-kosullari",
  "e-posta-acik-riza",
  "mesafeli-satis-sozlesmesi",
  "on-bilgilendirme-formu",
  "iade-ve-cayma",
] as const;

type LegalSlug = (typeof LEGAL_SLUGS)[number];

/** Custom drawing per page (ui-tasarimci library via ComingSoonIllustration). */
const ILLUSTRATION: Record<LegalSlug, IllustrationKind> = {
  "kvkk-aydinlatma-metni": "shield",
  "cerez-politikasi": "cookie",
  "kullanim-kosullari": "document",
  "e-posta-acik-riza": "mail",
  "mesafeli-satis-sozlesmesi": "document",
  "on-bilgilendirme-formu": "document",
  "iade-ve-cayma": "document",
};
const isLegal = (s: string): s is LegalSlug => (LEGAL_SLUGS as readonly string[]).includes(s);

/** K-311: published texts (data/content/legal.tr.json › texts); a slug without one keeps its coming-soon panel. */
const TEXTS = (legal as { texts: Partial<Record<LegalSlug, LegalText>> }).texts;
const READY = new Set<string>(LEGAL_SLUGS.filter((s) => TEXTS[s]?.sections?.length));

export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/yasal/[slug]">): Promise<Metadata> {
  await initLocale();
  const { slug } = await params;
  // No text yet → nothing to index (seo-uzmani may flip this per page once texts exist).
  return isLegal(slug) ? { title: t(`legal.title.${slug}`), robots: { index: READY.has(slug), follow: true }, alternates: localeAlternates(`/yasal/${slug}`) } : {};
}

export default async function LegalPage({ params }: PageProps<"/[lang]/yasal/[slug]">) {
  await initLocale();
  const { slug } = await params;
  if (!isLegal(slug)) notFound();
  const title = t(`legal.title.${slug}`);
  return (
    <LegalLayout slugs={LEGAL_SLUGS} current={slug} ready={READY} title={title} text={READY.has(slug) ? (TEXTS[slug] ?? null) : null}>
      <ComingSoonPage layout="inline" eyebrow={t("legal.eyebrow")} title={title} body={t("comingSoon.legal.body")} illustration={ILLUSTRATION[slug]} />
    </LegalLayout>
  );
}
