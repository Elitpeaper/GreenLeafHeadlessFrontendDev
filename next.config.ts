import type { NextConfig } from "next";

/** K-121 preview flag (same expression as src/config/storefront.ts; next.config cannot import app modules). */
const PREVIEW_ALL = process.env.NEXT_PUBLIC_PREVIEW_ALL === "1";

/** Internal prototype/catalogue routes: never indexed, and /hareket-lab only exists on preview builds. */
const INTERNAL_ROUTES = ["", "/en", "/ru"].flatMap((l) => [`${l}/hareket-lab`, `${l}/svg-kutuphanesi`]);

/** K-321: Turkish has no URL prefix; keep in sync with src/lib/i18n/config.ts (next.config cannot import app modules). */
const PREFIXED = ["en", "ru"];
/** Every store redirect also works under /en and /ru. */
const everyLocale = <T extends { source: string; destination: string }>(rules: T[]): T[] =>
  rules.flatMap((r) => [
    r,
    ...PREFIXED.map((l) => ({ ...r, source: `/${l}${r.source}`, destination: `/${l}${r.destination === "/" ? "" : r.destination.replace(/^\/(?=\?)/, "")}` })),
  ]);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      // Official Greenleaf images (panel + teaser packshots).
      { protocol: "https", hostname: "greenleaf-global.com", pathname: "/data/files/**", search: "" },
      // "Türkiye'ye yakında" product images (K-107: remote, RU shop).
      { protocol: "https", hostname: "global.green-leaf.shop", pathname: "/image/**", search: "" },
      // K-102 licensed stock photography (commercial-use licenses; source + license logged in docs/tasarim/gorsel-kaynaklari.md).
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "images.pexels.com", pathname: "/**" },
    ],
    formats: ["image/avif", "image/webp"],
    qualities: [75],
  },
  // K-087 / SAYFA-HARITASI redirects. Temporary (307) until seo-uzmani fixes the final status codes.
  async redirects() {
    return [
      // The internal /tr prefix is never a public address.
      { source: "/tr", destination: "/", permanent: true },
      { source: "/tr/:path*", destination: "/:path*", permanent: true },
      // K-046 landing is Turkish only.
      ...PREFIXED.map((l) => ({ source: `/${l}/yakinda`, destination: `/${l}`, permanent: false })),
      ...everyLocale([
      { source: "/sepet", destination: "/?sepet=ac", permanent: false },
      { source: "/odeme", destination: "/?sepet=ac", permanent: false },
      { source: "/odeme/:path*", destination: "/?sepet=ac", permanent: false },
      { source: "/cilt-testi", destination: "/cilt-tipine-gore", permanent: false },
      { source: "/cilt-testi/:path*", destination: "/cilt-tipine-gore", permanent: false },
      // Permanent (308): final addresses (TASARIM-INCELEME-1 C-4, K-086).
      { source: "/pv", destination: "/pv-nedir", permanent: true },
      { source: "/kvkk", destination: "/yasal/kvkk-aydinlatma-metni", permanent: true },
      { source: "/cerez-politikasi", destination: "/yasal/cerez-politikasi", permanent: true },
      { source: "/iletisim", destination: "/hakkimizda/biz-kimiz#iletisim", permanent: false },
      { source: "/hakkimizda", destination: "/hakkimizda/greenleaf", permanent: false },
      { source: "/biz-kimiz", destination: "/hakkimizda/biz-kimiz", permanent: false },
      // G-030: membership aliases.
      { source: "/kayit", destination: "/uye-ol", permanent: false },
      { source: "/uyelik", destination: "/uye-ol", permanent: false },
      { source: "/hesabim", destination: "/hesap", permanent: false },
      { source: "/kategori", destination: "/", permanent: false },
      { source: "/urun", destination: "/", permanent: false },
      { source: "/koleksiyon", destination: "/", permanent: false },
      ]),
    ];
  },
  // Production builds: /hareket-lab (hareket-tasarimcisi Faz 2 prototype) answers 404 — the rewrite runs before the
  // filesystem and targets a path that does not exist. Preview builds (NEXT_PUBLIC_PREVIEW_ALL=1) keep it.
  async rewrites() {
    return {
      beforeFiles: PREVIEW_ALL
        ? []
        : [
            { source: "/hareket-lab", destination: "/__internal-disabled" },
            { source: "/hareket-lab/:path*", destination: "/__internal-disabled" },
            { source: "/:lang(en|ru)/hareket-lab/:path*", destination: "/__internal-disabled" },
          ],
      // K-321: unprefixed pages are Turkish (app/[lang] with lang = tr). After public files and static API routes.
      afterFiles: [
        { source: "/", destination: "/tr" },
        { source: "/:path((?!(?:tr|en|ru|api|_next)(?:/|$)).+)", destination: "/tr/:path" },
      ],
      fallback: [],
    };
  },
  async headers() {
    return INTERNAL_ROUTES.flatMap((route) => [
      { source: route, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: `${route}/:path*`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]);
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
