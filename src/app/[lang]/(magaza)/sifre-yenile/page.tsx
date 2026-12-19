import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/PasswordResetForms";
import { ACCOUNT_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("auth.reset.title"), robots: { index: false, follow: false }, alternates: localeAlternates("/sifre-yenile") };
}

/** /sifre-yenile?token= — new password (noindex). */
export default async function ResetPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberText scope="auth">
      <AuthShell title={t("auth.reset.title")} lead={t("auth.reset.lead")}>
        <Suspense fallback={<Skeleton className="h-64" />}>
          <ResetForm />
        </Suspense>
      </AuthShell>
    </MemberText>
  );
}
