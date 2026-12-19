import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { ComingSoonPage } from "@/components/coming-soon";
import { ACCOUNT_ENABLED } from "@/config/features";
import { isPagePassive } from "@/config/page-status";
import { notFound } from "next/navigation";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("auth.register.title"), description: t("auth.register.meta"), robots: { index: !isPagePassive("/uye-ol") && ACCOUNT_ENABLED, follow: true }, alternates: localeAlternates("/uye-ol") };
}

/**
 * /uye-ol (K-337): the site's own sign-up. The Greenleaf sponsor-link content is kept in components/membership/GreenleafJoin.tsx
 * (not rendered). Switched off by config/page-status.ts (K-314); when passive the route shows the "Çok yakında" panel.
 */
export default async function JoinPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  if (isPagePassive("/uye-ol")) return <ComingSoonPage title={t("auth.register.title")} />;
  return (
    <MemberText scope="auth">
      <AuthShell
        eyebrow={t("auth.register.eyebrow")}
        title={t("auth.register.title")}
        lead={t("auth.register.lead")}
        benefitsTitle={t("auth.register.benefits.title")}
        benefits={[t("auth.register.benefit1"), t("auth.register.benefit2"), t("auth.register.benefit3")]}
      >
        <Suspense fallback={<Skeleton className="h-96" />}>
          <RegisterForm />
        </Suspense>
      </AuthShell>
    </MemberText>
  );
}
