"use client";

import { useRef, useState, type FormEvent } from "react";
import { AvatarEditor } from "@/components/account/AvatarEditor";
import { btnPrimary, card, CheckField, Field, focusFirstInvalid, Notice, useFieldError } from "@/components/account/ui";
import { MEMBER_PRICE_AUDIENCE } from "@/config/features";
import { account } from "@/lib/account";
import { passwordMatchesEmail, profileSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import type { Member } from "@/lib/account/types";
import { useT } from "@/lib/ui-text/client";

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={`${card} scroll-mt-28`}>
      <h2 id={`${id}-t`} className="text-2xl text-ink">
        {title}
      </h2>
      {lead && <p className="mt-2 max-w-2xl text-ink-muted">{lead}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PersonalForm({ member }: { member: Member }) {
  const { t } = useT();
  const fe = useFieldError();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ firstName: member.firstName, lastName: member.lastName, displayName: member.displayName, phone: member.phone ?? "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (val: string) => {
    setDone(false);
    setV((p) => ({ ...p, [k]: val }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const check = validate(profileSchema, { firstName: v.firstName, lastName: v.lastName, displayName: v.displayName, ...(v.phone.trim() ? { phone: v.phone } : {}) });
    setErrors(check.ok ? {} : check.errors);
    if (!check.ok) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.updateProfile({ firstName: v.firstName, lastName: v.lastName, displayName: v.displayName, phone: v.phone.trim() || null });
    setBusy(false);
    if (r.ok) setDone(true);
    else setFormError(t(`auth.error.${r.error}`));
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      {formError && <Notice tone="error">{formError}</Notice>}
      {done && <Notice tone="success">{t("member.saved")}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("auth.field.firstName")} value={v.firstName} onChange={set("firstName")} error={fe(errors.firstName)} autoComplete="given-name" required />
        <Field label={t("auth.field.lastName")} value={v.lastName} onChange={set("lastName")} error={fe(errors.lastName)} autoComplete="family-name" required />
      </div>
      <Field label={t("auth.field.displayName")} hint={t("auth.field.displayName.hint")} value={v.displayName} onChange={set("displayName")} error={fe(errors.displayName)} maxLength={24} required />
      <Field label={t("auth.field.phone")} type="tel" value={v.phone} onChange={set("phone")} error={fe(errors.phone)} autoComplete="tel" inputMode="tel" />
      <Field label={t("auth.field.email")} value={member.email} onChange={() => {}} readOnly hint={t("member.profile.emailFixed")} />
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("member.save")}
      </button>
    </form>
  );
}

function PasswordForm({ member }: { member: Member }) {
  const { t } = useT();
  const fe = useFieldError();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (val: string) => {
    setDone(false);
    setV((p) => ({ ...p, [k]: val }));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {};
    if (!v.current) next.current = "required";
    if (v.next.length < 8) next.next = "short";
    else if (passwordMatchesEmail(v.next, member.email)) next.next = "same-as-email";
    if (v.confirm !== v.next) next.confirm = "mismatch";
    setErrors(next);
    if (Object.keys(next).length) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.changePassword({ current: v.current, next: v.next });
    setBusy(false);
    if (r.ok) {
      setDone(true);
      setV({ current: "", next: "", confirm: "" });
    } else setErrors({ [r.field ?? "current"]: r.error === "invalid-credentials" ? "wrong" : "short" });
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      {done && <Notice tone="success">{t("member.password.done")}</Notice>}
      <Field label={t("auth.field.currentPassword")} type="password" value={v.current} onChange={set("current")} error={fe(errors.current)} autoComplete="current-password" />
      <Field label={t("auth.field.newPassword")} hint={t("auth.field.password.hint")} type="password" value={v.next} onChange={set("next")} error={fe(errors.next)} autoComplete="new-password" maxLength={128} />
      <Field label={t("auth.field.confirmPassword")} type="password" value={v.confirm} onChange={set("confirm")} error={fe(errors.confirm)} autoComplete="new-password" maxLength={128} />
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("member.password.submit")}
      </button>
    </form>
  );
}

function GreenleafLink({ member }: { member: Member }) {
  const { t } = useT();
  const fe = useFieldError();
  const [no, setNo] = useState(member.greenleaf.memberNo ?? "");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const status = member.greenleaf.status;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await account.requestGreenleafLink(no);
    setBusy(false);
    setError(r.ok ? undefined : "required");
  }
  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-4">
      {status === "pending" && <Notice tone="info">{t("member.greenleaf.pending")}</Notice>}
      {status === "approved" && <Notice tone="success">{t("member.greenleaf.approved")}</Notice>}
      {status !== "approved" && (
        <>
          <Field label={t("member.greenleaf.no")} value={no} onChange={setNo} error={fe(error)} />
          <button type="submit" disabled={busy || status === "pending"} className={`${btnPrimary} self-start`}>
            {t("member.greenleaf.submit")}
          </button>
        </>
      )}
    </form>
  );
}

function MarketingToggle({ member }: { member: Member }) {
  const { t } = useT();
  const [on, setOn] = useState(member.consents.marketing);
  const [done, setDone] = useState(false);
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <CheckField
        checked={on}
        onChange={async (c) => {
          setOn(c);
          setDone(false);
          const r = await account.updateConsents({ marketing: c });
          setDone(r.ok);
        }}
      >
        {t("auth.consent.marketing")}
      </CheckField>
      {done && <Notice tone="success">{t("member.saved")}</Notice>}
    </div>
  );
}

/** /hesap/profil: photo, personal details, password, optional Greenleaf link (K-374), contact preference. */
export function ProfilePanel({ member }: { member: Member }) {
  const { t } = useT();
  return (
    <>
      <Section id="fotograf" title={t("member.profile.photo")}>
        <AvatarEditor member={member} />
      </Section>
      <Section id="bilgiler" title={t("member.profile.details")}>
        <PersonalForm key={member.id} member={member} />
      </Section>
      <Section id="sifre" title={t("member.profile.password")}>
        <PasswordForm member={member} />
      </Section>
      {MEMBER_PRICE_AUDIENCE === "greenleaf" && (
        <Section id="greenleaf" title={t("member.greenleaf.title")} lead={t("member.greenleaf.lead")}>
          <GreenleafLink member={member} />
        </Section>
      )}
      <Section id="iletisim" title={t("member.profile.contact")}>
        <MarketingToggle member={member} />
      </Section>
    </>
  );
}
