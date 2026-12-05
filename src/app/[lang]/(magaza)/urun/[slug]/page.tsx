import { initLocale, localeAlternates, runWithLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/pdp/ProductView";
import { getCollection, getProduct, getRelatedProducts, getStaticProductSlugs } from "@/lib/products";

/**
 * Dev-only check off: this page reads `params` and waits on purpose. No skeleton (K-192: it shifted the layout), slow
 * navigations show the forest curtain (K-308), and unknown addresses keep a real 404 status.
 */
export const instant = false;

/** Prerender all TR products + themed + a sample of "yakında"; other slugs render on first request. */
export async function generateStaticParams() {
  return (await runWithLocale("tr", () => getStaticProductSlugs())).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/urun/[slug]">): Promise<Metadata> {
  await initLocale();
  const p = await getProduct((await params).slug);
  if (!p) return {};
  // Preview-only fallback names must never be indexed (K-024). Final title/JSON-LD: seo-uzmani (src/lib/seo/).
  return {
    title: `${p.name} | ${p.brand.title}`,
    description: p.shortDescription ?? undefined,
    alternates: localeAlternates(p.href),
    robots: p.nameIsFallback ? { index: false, follow: false } : undefined,
  };
}

/** PDP (wireframe/urun-detay.md). "Yakında": related rail shows only TR products (K-052), up to 8. */
export default async function ProductPage({ params }: PageProps<"/[lang]/urun/[slug]">) {
  await initLocale();
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const comingSoon = product.availability === "yakinda";
  const [related, premium] = await Promise.all([
    getRelatedProducts(slug, comingSoon ? 24 : 4),
    product.theme ? getCollection("premium-gold", { limit: 0 }) : Promise.resolve(null),
  ]);
  const rail = comingSoon ? related.filter((r) => r.availability === "tr").slice(0, 8) : related;
  return <ProductView product={product} related={rail} inPremiumCollection={premium?.title ?? null} />;
}
