import { initLocale, localeAlternates } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberText } from "@/components/account/MemberText";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/PasswordResetForms";
import { ACCOUNT_ENABLED } from "@/config/features";
import { t } from "@/lib/ui-text";

export async function generateMetadata(): Promise<Metadata> {
  await initLocale();
  return { title: t("auth.forgot.title"), robots: { index: false, follow: false }, alternates: localeAlternates("/sifremi-unuttum") };
}

/** /sifremi-unuttum — asks for the e-mail (noindex). */
export default async function ForgotPage() {
  await initLocale();
  if (!ACCOUNT_ENABLED) notFound();
  return (
    <MemberText scope="auth">
      <AuthShell title={t("auth.forgot.title")} lead={t("auth.forgot.lead")}>
        <ForgotForm />
      </AuthShell>
    </MemberText>
  );
}
