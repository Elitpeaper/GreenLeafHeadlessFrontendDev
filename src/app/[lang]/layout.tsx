import type { Metadata, Viewport } from "next";
import { FontSwitcher } from "@/components/dev/FontSwitcher";
import { InlineScript } from "@/components/InlineScript";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { site, siteUrl } from "@/config/site";
import { LocaleProvider } from "@/lib/i18n/client";
import { LOCALES, OG_LOCALES } from "@/lib/i18n/config";
import { initLocale } from "@/lib/i18n/server";
import { t } from "@/lib/ui-text";
import { fontBootScript, fontVariables } from "@/lib/fonts";
// Swiper styles are global (≈ 6 KB): as a "/" route chunk they were preloaded, unused, on every page through the home
// prefetch (console "preloaded but not used" warning).
import "swiper/css";
import "swiper/css/a11y";
import "swiper/css/effect-fade";
import "@/styles/brands.css";
import "../globals.css";

// Site-wide defaults; pages override. Final copy + canonical strategy: seo-uzmani (src/lib/seo/).
const title = "Greenleaf Türkiye";

/** One prerendered tree per language (K-321). Turkish is served without its prefix through a next.config rewrite. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await initLocale();
  const description = t("site.description");
  return {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s · Greenleaf Türkiye" },
  description,
  applicationName: "Greenleaf Türkiye",
  authors: [{ name: site.sellerName }],
  openGraph: {
    type: "website",
    locale: OG_LOCALES[locale],
    siteName: "Greenleaf Türkiye",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
  formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#4EAE36",
  colorScheme: "light",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await initLocale();
  return (
    // data-scroll-behavior: Next turns the CSS smooth scroll (globals.css) off during route changes only with this flag;
    // without it every client navigation glided back to the top (K-335: Lenis off, so the rule now applies on desktop too)
    <html lang={locale} className={`${fontVariables} antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Applies ?font= before first paint (K-042 preview comparison). */}
        <InlineScript html={fontBootScript} />
      </head>
      <body className="min-h-dvh bg-surface font-sans text-ink">
        <LocaleProvider locale={locale}>
        <MotionRoot />
        <a
          href="#icerik"
          className="sr-only z-50 rounded-pill bg-green-700 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t("common.skipToContent")}
        </a>
        {children}
        <FontSwitcher />
        </LocaleProvider>
      </body>
    </html>
  );
}
