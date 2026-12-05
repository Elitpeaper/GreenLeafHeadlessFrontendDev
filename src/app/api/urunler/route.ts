import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { runWithLocale } from "@/lib/i18n/server";
import { getProduct, type ProductSummary } from "@/lib/products";

/**
 * GET /api/urunler?lang=tr|en|ru&slug=a,b,c -> ProductSummary[] (in request order, unknown slugs skipped). Max 60 per request.
 * Used by /favoriler (device-local favourites store slugs only, K-033).
 */
export async function GET(request: NextRequest) {
  const slugs = (request.nextUrl.searchParams.get("slug") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 60);
  const lang = request.nextUrl.searchParams.get("lang");
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const out: ProductSummary[] = [];
  for (const slug of slugs) {
    const p = await runWithLocale(locale, () => getProduct(slug));
    if (!p) continue;
    const { id, href, code, name, nameIsFallback, brand, category, availability, sellable, price, memberPrice, listPriceHidden, pv, image, volume, isSet, theme, accent, regulated, shortDescription } = p;
    out.push({ id, slug, href, code, name, nameIsFallback, brand, category, availability, sellable, price, memberPrice, listPriceHidden, pv, image, volume, isSet, theme, accent, regulated, shortDescription });
  }
  return Response.json(out, { headers: { "Cache-Control": "public, max-age=60, s-maxage=600" } });
}
