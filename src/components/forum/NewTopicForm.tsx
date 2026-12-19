"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { btnPrimary, card, CheckField, Field, focusFirstInvalid, Notice, SelectField, Skeleton, TextArea, useFieldError } from "@/components/account/ui";
import { RulesBox } from "@/components/forum/parts";
import { useForumError } from "@/components/forum/TopicView";
import { FORUM_TERMS_VERSION } from "@/config/forum";
import { FORUM_POSTING_ENABLED } from "@/config/features";
import { account } from "@/lib/account";
import { useRequireMember } from "@/lib/account/hooks";
import { topicSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import { forum, FORUM_LIMITS, type ForumLocale } from "@/lib/forum";
import { useForumCategories } from "@/lib/forum/hooks";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref, LOCALE_NAMES, LOCALES } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

const DRAFT = "gl-forum-draft:new";

/** Draft kept across the sign-in round trip. The first render is always the skeleton, so reading storage here is hydration-safe. */
function readDraft(): { title: string; body: string } {
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null") as { title?: string; body?: string } | null;
    return { title: d?.title ?? "", body: d?.body ?? "" };
  } catch {
    return { title: "", body: "" };
  }
}

/** /forum/yeni-konu?kategori= — sign-in required (guest -> /giris?donus=…, draft kept in sessionStorage). */
export function NewTopicForm() {
  const { t } = useT();
  const fe = useFieldError();
  const errText = useForumError();
  const router = useRouter();
  const locale = useLocale();
  const params = useSearchParams();
  const qs = params.toString();
  const { status, session } = useRequireMember(`/forum/yeni-konu${qs ? `?${qs}` : ""}`);
  const cats = useForumCategories();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState(() => ({ categorySlug: params.get("kategori") ?? "", locale: locale as ForumLocale, ...readDraft() }));
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      if (v.title || v.body) sessionStorage.setItem(DRAFT, JSON.stringify({ title: v.title, body: v.body }));
    } catch {
      /* ignore */
    }
  }, [v.title, v.body]);

  if (!FORUM_POSTING_ENABLED) return <Notice tone="info">{t("forum.readOnly")}</Notice>;
  if (status !== "member" || !session || !cats.data) return <Skeleton className="h-96" />;

  const staff = session.member.roles.some((r) => r !== "member");
  const choices = cats.data.filter((c) => !c.staffOnly || staff);
  const needsTerms = session.member.consents.forumTermsVersion !== FORUM_TERMS_VERSION;
  const set = (k: keyof typeof v) => (val: string) => setV((p) => ({ ...p, [k]: val }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const next: FieldErrors = {};
    const check = validate(topicSchema, v);
    if (!check.ok) Object.assign(next, check.errors);
    if (!choices.some((c) => c.slug === v.categorySlug)) next.categorySlug = "required";
    if (needsTerms && !terms) next.terms = "consent";
    setErrors(next);
    if (Object.keys(next).length) return focusFirstInvalid(form.current);
    setBusy(true);
    if (needsTerms) await account.updateConsents({ forumTermsVersion: FORUM_TERMS_VERSION });
    const r = await forum.createTopic({ ...v, productCodes: [] });
    setBusy(false);
    if (r.ok) {
      try {
        sessionStorage.removeItem(DRAFT);
      } catch {
        /* ignore */
      }
      router.push(localizeHref(locale, `/forum/${r.value.categorySlug}/${r.value.slug}`));
    } else setFormError(errText(r.error));
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className={`${card} flex max-w-3xl flex-col gap-5`}>
      {formError && <Notice tone="error">{formError}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label={t("forum.new.category")} value={v.categorySlug} onChange={set("categorySlug")} error={fe(errors.categorySlug)}>
          <option value="">{t("forum.new.category.pick")}</option>
          {choices.map((c) => (
            <option key={c.slug} value={c.slug}>
              {t(`forum.category.${c.slug}.title`)}
            </option>
          ))}
        </SelectField>
        <SelectField label={t("forum.new.language")} value={v.locale} onChange={set("locale")}>
          {LOCALES.map((l) => (
            <option key={l} value={l}>
              {LOCALE_NAMES[l]}
            </option>
          ))}
        </SelectField>
      </div>
      <Field label={t("forum.new.title")} value={v.title} onChange={set("title")} error={fe(errors.title)} maxLength={FORUM_LIMITS.titleMax} hint={t("forum.new.title.hint", { min: FORUM_LIMITS.titleMin })} required />
      <TextArea label={t("forum.new.body")} value={v.body} onChange={set("body")} error={fe(errors.body)} rows={8} maxLength={FORUM_LIMITS.bodyMax} hint={t("forum.new.body.hint", { min: FORUM_LIMITS.bodyMin })} />
      <RulesBox />
      {needsTerms && (
        <CheckField checked={terms} onChange={setTerms} error={fe(errors.terms)}>
          {t("forum.terms.accept")}
        </CheckField>
      )}
      <button type="submit" disabled={busy} className={`${btnPrimary} self-start`}>
        {busy ? t("auth.busy") : t("forum.new.submit")}
      </button>
    </form>
  );
}
