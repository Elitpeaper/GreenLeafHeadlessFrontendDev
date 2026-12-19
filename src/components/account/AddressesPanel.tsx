"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { btnGhost, btnPrimary, card, CheckField, Field, focusFirstInvalid, Notice, SelectField, useFieldError } from "@/components/account/ui";
import { EmptyDocument } from "@/components/illustrations/empty-states";
import { MapPin, Pencil, Plus, Trash2 } from "@/components/ui/lucide";
import { account } from "@/lib/account";
import { PROVINCES } from "@/lib/account/provinces";
import { addressSchema, validate, type FieldErrors } from "@/lib/account/schemas";
import type { Address } from "@/lib/account/types";
import { useT } from "@/lib/ui-text/client";

const EMPTY = { label: "", fullName: "", phone: "", province: "", district: "", neighbourhood: "", line1: "", postalCode: "", isDefault: false };

function AddressForm({ initial, onDone, onCancel }: { initial?: Address; onDone: () => void; onCancel: () => void }) {
  const { t } = useT();
  const fe = useFieldError();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState(initial ? { ...EMPTY, ...initial, neighbourhood: initial.neighbourhood ?? "", postalCode: initial.postalCode ?? "" } : EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof EMPTY) => (val: string) => setV((p) => ({ ...p, [k]: val }));

  useEffect(() => form.current?.querySelector("input")?.focus(), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const check = validate(addressSchema, v);
    setErrors(check.ok ? {} : check.errors);
    if (!check.ok) return focusFirstInvalid(form.current);
    setBusy(true);
    const r = await account.saveAddress({ ...v, ...(initial ? { id: initial.id } : {}), neighbourhood: v.neighbourhood || null, postalCode: v.postalCode || null });
    setBusy(false);
    if (r.ok) onDone();
    else setFormError(t(r.field === "limit" ? "member.addresses.limit" : `auth.error.${r.error}`));
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-5">
      {formError && <Notice tone="error">{formError}</Notice>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("member.addresses.label")} hint={t("member.addresses.label.hint")} value={v.label} onChange={set("label")} error={fe(errors.label)} maxLength={30} required />
        <Field label={t("member.addresses.fullName")} value={v.fullName} onChange={set("fullName")} error={fe(errors.fullName)} autoComplete="name" required />
        <Field label={t("auth.field.phone")} type="tel" value={v.phone} onChange={set("phone")} error={fe(errors.phone)} autoComplete="tel" inputMode="tel" required />
        <SelectField label={t("member.addresses.province")} value={v.province} onChange={set("province")} error={fe(errors.province)}>
          <option value="">{t("member.addresses.province.pick")}</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </SelectField>
        <Field label={t("member.addresses.district")} value={v.district} onChange={set("district")} error={fe(errors.district)} autoComplete="address-level2" required />
        <Field label={t("member.addresses.neighbourhood")} value={v.neighbourhood} onChange={set("neighbourhood")} />
      </div>
      <Field label={t("member.addresses.line1")} value={v.line1} onChange={set("line1")} error={fe(errors.line1)} autoComplete="address-line1" maxLength={160} required />
      <Field label={t("member.addresses.postalCode")} value={v.postalCode} onChange={set("postalCode")} autoComplete="postal-code" inputMode="numeric" maxLength={5} className="max-w-48" />
      <CheckField checked={v.isDefault} onChange={(c) => setV((p) => ({ ...p, isDefault: c }))}>
        {t("member.addresses.default")}
      </CheckField>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? t("auth.busy") : t("member.save")}
        </button>
        <button type="button" onClick={onCancel} className={btnGhost}>
          {t("member.cancel")}
        </button>
      </div>
    </form>
  );
}

/** /hesap/adresler: list + inline add / edit / delete (K-370 §5.1). Addresses never leave this device (K-349). */
export function AddressesPanel() {
  const { t } = useT();
  const [list, setList] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  const [tick, setTick] = useState(0);
  const load = () => setTick((n) => n + 1);
  useEffect(() => {
    let live = true;
    void account.listAddresses().then((r) => live && setList(r.ok ? r.value : []));
    return () => {
      live = false;
    };
  }, [tick]);

  if (editing) {
    return (
      <section className={card} aria-labelledby="addr-form-t">
        <h2 id="addr-form-t" className="mb-5 text-2xl text-ink">
          {t(editing === "new" ? "member.addresses.new" : "member.addresses.edit")}
        </h2>
        <AddressForm
          initial={editing === "new" ? undefined : editing}
          onCancel={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            load();
          }}
        />
      </section>
    );
  }

  return (
    <section className={card} aria-labelledby="addr-t">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="addr-t" className="text-2xl text-ink">
          {t("member.nav.adresler")}
        </h2>
        <button type="button" onClick={() => setEditing("new")} className={btnPrimary}>
          <Plus size={18} />
          {t("member.addresses.new")}
        </button>
      </div>
      {list === null ? (
        <div aria-busy="true" className="mt-5 h-28 animate-pulse rounded-xl bg-surface-muted" />
      ) : list.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-3 rounded-xl bg-cream-50 p-8 text-center ring-1 ring-line">
          <EmptyDocument className="w-28" />
          <p className="font-medium text-ink">{t("member.addresses.empty")}</p>
          <p className="max-w-md text-sm text-ink-muted">{t("member.addresses.emptyLead")}</p>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {list.map((a) => (
            <li key={a.id} className="flex flex-col gap-2 rounded-xl bg-cream-50 p-5 ring-1 ring-line">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <MapPin size={18} className="text-green-700" />
                {a.label}
                {a.isDefault && <span className="rounded-pill bg-green-700 px-2.5 py-0.5 text-xs font-medium text-white">{t("member.addresses.defaultBadge")}</span>}
              </p>
              <p className="text-sm text-ink">{a.fullName}</p>
              <p className="text-sm text-ink-muted">
                {[a.line1, a.neighbourhood, a.district, a.province, a.postalCode].filter(Boolean).join(", ")}
              </p>
              <p className="text-sm text-ink-muted">{a.phone}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {confirm === a.id ? (
                  <>
                    <span className="self-center text-sm text-ink">{t("member.addresses.confirmDelete")}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await account.deleteAddress(a.id);
                        setConfirm(null);
                        load();
                      }}
                      className={btnGhost}
                    >
                      {t("member.delete.yes")}
                    </button>
                    <button type="button" onClick={() => setConfirm(null)} className={btnGhost}>
                      {t("member.cancel")}
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setEditing(a)} className={btnGhost}>
                      <Pencil size={16} />
                      {t("member.edit")}
                    </button>
                    <button type="button" onClick={() => setConfirm(a.id)} className={btnGhost}>
                      <Trash2 size={16} />
                      {t("member.delete")}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
