import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MemberText } from "@/components/account/MemberText";
import { Skeleton } from "@/components/account/ui";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { ACCOUNT_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("auth.login.title"), robots: { index: false, follow: true }, alternates: localeAlternates("/giris") };
}

/** /giris?donus= — sign in (noindex). */
export default async function LoginPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberText scope="auth">
      <AuthShell
        eyebrow={t("auth.login.eyebrow")}
        title={t("auth.login.title")}
        lead={t("auth.login.lead")}
        benefitsTitle={t("auth.register.benefits.title")}
        benefits={[t("auth.register.benefit1"), t("auth.register.benefit2"), t("auth.register.benefit3")]}
      >
        <Suspense fallback={<Skeleton className="h-80" />}>
          <LoginForm />
        </Suspense>
      </AuthShell>
    </MemberText>
  );
}
