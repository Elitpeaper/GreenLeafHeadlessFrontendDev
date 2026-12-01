import { getMenuMedia } from "@/components/shell/menu-data";
import { isLocale, LOCALES } from "@/lib/i18n/config";
import { runWithLocale } from "@/lib/i18n/server";
import { getCategoryTree } from "@/lib/products";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/**
 * GET /api/menu/{lang} -> MenuMediaMap (K-288 / P-08): category images, covers, featured product and promo per root.
 * Reads build-time catalog data only, so each language is prerendered as a static JSON file (Cache Components model).
 * Fetched by the mega menu / mobile drawer on first intent (src/components/shell/menu-media.ts).
 */
export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response(null, { status: 404 });
  return Response.json(await runWithLocale(lang, async () => getMenuMedia(await getCategoryTree())));
}
