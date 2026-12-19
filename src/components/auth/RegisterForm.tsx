"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "@/lib/i18n/Link";
import { useRef, useState, type FormEvent } from "react";
import { btnPrimary, CheckField, Field, focusFirstInvalid, Notice, useFieldError } from "@/components/account/ui";
import { isPagePassive } from "@/config/page-status";
import { account } from "@/lib/account";
import { useRedirectIfMember } from "@/lib/account/hooks";
import { passwordMatchesEmail, registerSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

/** Version label of the KVKK notice text the visitor was shown (stored with the account, K-370 §3.7). */
export const PRIVACY_NOTICE_VERSION = "2026-12";

/** /uye-ol sign-up (K-337): details -> account.register -> /uye-ol/dogrula. */
export function RegisterForm() {
  const { t } = useT();
  const fe = useFieldError();
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const donus = params.get("donus");
  const form = useRef<HTMLFormElement>(null);
  useRedirectIfMember(donus);

  const [v, setV] = useState({ firstName: "", lastName: "", displayName: "", email: "", password: "" });
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (val: string) => setV((p) => ({ ...p, [k]: val }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError(null);
    const check = validate(registerSchema, v);
    const next: FieldErrors = check.ok ? {} : { ...check.errors };
    if (check.ok && passwordMatchesEmail(v.password, v.email)) next.password = "same-as-email";
    if (!privacy) next.privacy = "consent";
    setErrors(next);
    if (Object.keys(next).length) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.register({ ...v, email: v.email.trim(), marketing, privacyNoticeVersion: PRIVACY_NOTICE_VERSION, locale });
    setBusy(false);
    if (r.ok) {
      const q = new URLSearchParams({ eposta: v.email.trim() });
      if (donus) q.set("donus", donus);
      router.push(localizeHref(locale, `/uye-ol/dogrula?${q}`));
      return;
    }
    if (r.field && r.field in v) {
      setErrors({ [r.field]: r.error === "email-taken" ? "taken" : r.error === "weak-password" ? "same-as-email" : "required" });
      focusFirstInvalid(form.current);
    } else setFormError(t(`auth.error.${r.error}`));
  }

  const loginHref = donus ? `/giris?donus=${encodeURIComponent(donus)}` : "/giris";
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      {formError && <Notice tone="error">{formError}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("auth.field.firstName")} value={v.firstName} onChange={set("firstName")} error={fe(errors.firstName)} autoComplete="given-name" required />
        <Field label={t("auth.field.lastName")} value={v.lastName} onChange={set("lastName")} error={fe(errors.lastName)} autoComplete="family-name" required />
      </div>
      <Field label={t("auth.field.displayName")} hint={t("auth.field.displayName.hint")} value={v.displayName} onChange={set("displayName")} error={fe(errors.displayName)} autoComplete="nickname" maxLength={24} required />
      <Field
        label={t("auth.field.email")}
        type="email"
        value={v.email}
        onChange={set("email")}
        error={errors.email === "taken" ? t("auth.error.email-taken") : fe(errors.email)}
        autoComplete="email"
        inputMode="email"
        required
        extra={
          errors.email === "taken" && (
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm font-medium">
              <Link href={loginHref} className="text-green-700 underline">
                {t("auth.login.cta")}
              </Link>
              <Link href="/sifremi-unuttum" className="text-green-700 underline">
                {t("auth.forgot.link")}
              </Link>
            </p>
          )
        }
      />
      <Field label={t("auth.field.password")} hint={t("auth.field.password.hint")} type="password" value={v.password} onChange={set("password")} error={fe(errors.password)} autoComplete="new-password" maxLength={128} required />
      <div className="flex flex-col gap-2">
        <CheckField checked={privacy} onChange={setPrivacy} error={fe(errors.privacy)}>
          <Link href="/yasal/kvkk-aydinlatma-metni" target="_blank" className="font-medium text-green-700 underline">
            {t("auth.consent.privacy.link")}
            <span className="sr-only"> ({t("common.opensNewTab")})</span>
          </Link>{" "}
          {t("auth.consent.privacy.b")}
        </CheckField>
        <CheckField checked={marketing} onChange={setMarketing}>
          {t("auth.consent.marketing")}{" "}
          <Link href="/yasal/e-posta-acik-riza" target="_blank" className="font-medium text-green-700 underline">
            {t("auth.consent.marketing.link")}
            <span className="sr-only"> ({t("common.opensNewTab")})</span>
          </Link>
        </CheckField>
      </div>
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full sm:w-auto sm:self-start`}>
        {busy ? t("auth.busy") : t("auth.register.submit")}
      </button>
      <p className="text-sm text-ink-muted">
        {t("auth.register.haveAccount")}{" "}
        {isPagePassive("/giris") ? null : (
          <Link href={loginHref} className="font-medium text-green-700 underline">
            {t("auth.login.cta")}
          </Link>
        )}
      </p>
    </form>
  );
}
