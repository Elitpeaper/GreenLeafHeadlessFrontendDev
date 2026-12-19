"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "@/lib/i18n/Link";
import { useRef, useState, type FormEvent } from "react";
import { btnPrimary, CheckField, Field, focusFirstInvalid, Notice, useFieldError } from "@/components/account/ui";
import { isPagePassive } from "@/config/page-status";
import { account, safeReturnTo } from "@/lib/account";
import { useRedirectIfMember } from "@/lib/account/hooks";
import { signInSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

/** /giris?donus= — sign in, then back to `donus` (validated, same-site only) or /hesap. */
export function LoginForm() {
  const { t } = useT();
  const fe = useFieldError();
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const donus = params.get("donus");
  const form = useRef<HTMLFormElement>(null);
  useRedirectIfMember(donus);

  const [v, setV] = useState({ email: params.get("eposta") ?? "", password: "" });
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError(null);
    setUnverified(null);
    const check = validate(signInSchema, v);
    setErrors(check.ok ? {} : check.errors);
    if (!check.ok) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.signIn({ email: v.email.trim(), password: v.password, remember });
    setBusy(false);
    if (r.ok) return router.replace(localizeHref(locale, safeReturnTo(donus)));
    if (r.error === "email-not-verified") setUnverified(r.field ?? v.email.trim());
    else setFormError(t(`auth.error.${r.error}`, { sn: r.field ?? "60" }));
  }

  const joinHref = donus ? `/uye-ol?donus=${encodeURIComponent(donus)}` : "/uye-ol";
  return (
    <form ref={form} onSubmit={submit} noValidate className="flex max-w-md flex-col gap-5">
      {params.get("sifre") === "yenilendi" && <Notice tone="success">{t("auth.reset.done")}</Notice>}
      {formError && <Notice tone="error">{formError}</Notice>}
      {unverified && (
        <Notice tone="info">
          {t("auth.error.email-not-verified")}{" "}
          <Link href={`/uye-ol/dogrula?eposta=${encodeURIComponent(unverified)}`} className="font-medium underline">
            {t("auth.verify.go")}
          </Link>
        </Notice>
      )}
      <Field label={t("auth.field.email")} type="email" value={v.email} onChange={(x) => setV((p) => ({ ...p, email: x }))} error={fe(errors.email)} autoComplete="email" inputMode="email" required />
      <Field label={t("auth.field.password")} type="password" value={v.password} onChange={(x) => setV((p) => ({ ...p, password: x }))} error={fe(errors.password)} autoComplete="current-password" required />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CheckField checked={remember} onChange={setRemember}>
          {t("auth.login.remember")}
        </CheckField>
        <Link href="/sifremi-unuttum" className="text-sm font-medium text-green-700 underline">
          {t("auth.forgot.link")}
        </Link>
      </div>
      <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
        {busy ? t("auth.busy") : t("auth.login.submit")}
      </button>
      {!isPagePassive("/uye-ol") && (
        <p className="text-sm text-ink-muted">
          {t("auth.login.noAccount")}{" "}
          <Link href={joinHref} className="font-medium text-green-700 underline">
            {t("auth.register.cta")}
          </Link>
        </p>
      )}
    </form>
  );
}
