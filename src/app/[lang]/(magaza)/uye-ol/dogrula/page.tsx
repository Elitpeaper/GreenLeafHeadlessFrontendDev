import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyPanel } from "@/components/auth/VerifyPanel";
import { ACCOUNT_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("auth.verify.title"), robots: { index: false, follow: false }, alternates: localeAlternates("/uye-ol/dogrula") };
}

/** /uye-ol/dogrula?eposta= — activation step after sign-up (noindex). */
export default async function VerifyPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberText scope="auth">
      <AuthShell title={t("auth.verify.title")}>
        <Suspense fallback={<Skeleton className="h-48" />}>
          <VerifyPanel />
        </Suspense>
      </AuthShell>
    </MemberText>
  );
}
