"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "@/lib/i18n/Link";
import { useEffect, useState } from "react";
import { btnGhost, btnPrimary, Field, Notice } from "@/components/account/ui";
import { account, deviceVerificationCode, safeReturnTo } from "@/lib/account";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

/**
 * /uye-ol/dogrula?eposta= (K-370 §3.3, §5.3). While no e-mail can be sent (capabilities.outboundEmail = false) one button
 * activates the account on this device; with a real mail backend the same screen takes the 6-digit code.
 */
export function VerifyPanel() {
  const { t } = useT();
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const email = params.get("eposta") ?? "";
  const donus = params.get("donus");
  const mail = account.capabilities.outboundEmail;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [cool, setCool] = useState(0);

  useEffect(() => {
    if (cool <= 0) return;
    const id = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cool]);

  if (!email) {
    return (
      <div className="flex flex-col gap-4">
        <Notice tone="info">{t("auth.verify.missing")}</Notice>
        <Link href="/uye-ol" className={`${btnPrimary} self-start`}>
          {t("auth.register.cta")}
        </Link>
      </div>
    );
  }

  async function activate() {
    setBusy(true);
    setError(null);
    const value = mail ? code : ((await deviceVerificationCode(email)) ?? "");
    const r = await account.verifyEmail({ email, code: value });
    setBusy(false);
    if (r.ok) router.replace(localizeHref(locale, donus ? safeReturnTo(donus) : "/hesap?hos-geldin=1"));
    else setError(t(`auth.error.${r.error === "not-found" ? "invalid-code" : r.error}`));
  }

  async function resend() {
    await account.resendVerification(email);
    setResent(true);
    setCool(60);
  }

  return (
    <div className="flex max-w-md flex-col gap-5">
      <p className="text-ink-muted">{t(mail ? "auth.verify.body.mail" : "auth.verify.body.device", { eposta: email })}</p>
      {error && <Notice tone="error">{error}</Notice>}
      {resent && !error && <Notice tone="success">{t("auth.verify.resent")}</Notice>}
      {mail && <Field label={t("auth.verify.code")} value={code} onChange={setCode} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />}
      <button type="button" onClick={activate} disabled={busy || (mail && code.length < 6)} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t(mail ? "auth.verify.submit.mail" : "auth.verify.submit.device")}
      </button>
      {(mail || error) && (
        <button type="button" onClick={resend} disabled={cool > 0} className={`${btnGhost} self-start`}>
          {cool > 0 ? t("auth.verify.resendWait", { sn: cool }) : t("auth.verify.resend")}
        </button>
      )}
    </div>
  );
}
