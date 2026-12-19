"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "@/lib/i18n/Link";
import { useRef, useState, type FormEvent } from "react";
import { btnPrimary, Field, focusFirstInvalid, Notice, useFieldError } from "@/components/account/ui";
import { account } from "@/lib/account";
import { emailSchema, passwordSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

/** /sifremi-unuttum — always answers the same (no account enumeration); on this device the reset continues directly. */
export function ForgotForm() {
  const { t } = useT();
  const fe = useFieldError();
  const router = useRouter();
  const locale = useLocale();
  const form = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const check = validate(emailSchema, email);
    if (!check.ok) {
      setErrors({ email: "email" });
      return focusFirstInvalid(form.current);
    }
    setErrors({});
    setBusy(true);
    const r = await account.requestPasswordReset(email.trim());
    setBusy(false);
    if (r.ok && r.value.deviceToken) return router.push(localizeHref(locale, `/sifre-yenile?token=${r.value.deviceToken}`));
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex max-w-md flex-col gap-4">
        <Notice tone="success">{t("auth.forgot.sent")}</Notice>
        <Link href="/giris" className={`${btnPrimary} self-start`}>
          {t("auth.login.cta")}
        </Link>
      </div>
    );
  }
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex max-w-md flex-col gap-5">
      <Field label={t("auth.field.email")} type="email" value={email} onChange={setEmail} error={fe(errors.email)} autoComplete="email" inputMode="email" required />
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("auth.forgot.submit")}
      </button>
    </form>
  );
}

/** /sifre-yenile?token= */
export function ResetForm() {
  const { t } = useT();
  const fe = useFieldError();
  const router = useRouter();
  const locale = useLocale();
  const token = useSearchParams().get("token") ?? "";
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [expired, setExpired] = useState(!token);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {};
    const check = validate(passwordSchema, v.password);
    if (!check.ok) next.password = Object.values(check.errors)[0] ?? "short";
    if (v.confirm !== v.password) next.confirm = "mismatch";
    setErrors(next);
    if (Object.keys(next).length) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.resetPassword({ token, newPassword: v.password });
    setBusy(false);
    if (r.ok) return router.replace(localizeHref(locale, "/giris?sifre=yenilendi"));
    if (r.error === "token-expired") setExpired(true);
    else if (r.error === "weak-password") setErrors({ password: "same-as-email" });
    else setFormError(t(`auth.error.${r.error}`));
  }

  if (expired) {
    return (
      <div className="flex max-w-md flex-col gap-4">
        <Notice tone="error">{t("auth.error.token-expired")}</Notice>
        <Link href="/sifremi-unuttum" className={`${btnPrimary} self-start`}>
          {t("auth.reset.again")}
        </Link>
      </div>
    );
  }
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex max-w-md flex-col gap-5">
      {formError && <Notice tone="error">{formError}</Notice>}
      <Field label={t("auth.field.newPassword")} hint={t("auth.field.password.hint")} type="password" value={v.password} onChange={(x) => setV((p) => ({ ...p, password: x }))} error={fe(errors.password)} autoComplete="new-password" maxLength={128} required />
      <Field label={t("auth.field.confirmPassword")} type="password" value={v.confirm} onChange={(x) => setV((p) => ({ ...p, confirm: x }))} error={fe(errors.confirm)} autoComplete="new-password" maxLength={128} required />
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("auth.reset.submit")}
      </button>
    </form>
  );
}
