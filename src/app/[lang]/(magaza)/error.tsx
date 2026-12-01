"use client";

import { useT } from "@/lib/ui-text/client";
import Link from "@/lib/i18n/Link";

/** Error boundary for store pages (SAYFA-HARITASI §2.5). Header/footer stay (layout is outside the boundary). */
export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-page px-gutter py-section-tight">
      <h1 className="text-4xl">{t("common.errorPage.title")}</h1>
      <div className="mt-6 flex gap-4">
        <button type="button" onClick={reset} className="rounded-pill bg-green-700 px-5 py-2 text-white">
          {t("common.errorPage.retry")}
        </button>
        <Link href="/" className="px-5 py-2 underline">
          {t("common.errorPage.home")}
        </Link>
      </div>
    </div>
  );
}
