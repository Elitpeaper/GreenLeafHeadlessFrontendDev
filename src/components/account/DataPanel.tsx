"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { btnDanger, btnGhost, card, Field, Notice } from "@/components/account/ui";
import { Download, Trash2 } from "@/components/ui/lucide";
import { account } from "@/lib/account";
import { useT } from "@/lib/ui-text/client";

/** /hesap/verilerim (KVKK): download everything stored about the member, or erase the account (password confirmed). */
export function DataPanel() {
  const { t } = useT();
  const router = useRouter();
  const [exportError, setExportError] = useState(false);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function download() {
    setExportError(false);
    const r = await account.exportData();
    if (!r.ok) return setExportError(true);
    const url = URL.createObjectURL(r.value);
    const a = document.createElement("a");
    a.href = url;
    a.download = "greenleaf-verilerim.json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function erase(e: FormEvent) {
    e.preventDefault();
    if (!password) return setError(t("auth.error.field.required"));
    setBusy(true);
    setError(null);
    const r = await account.deleteAccount({ password });
    setBusy(false);
    if (r.ok) router.replace("/?hesap=silindi");
    else setError(t(`auth.error.${r.error}`));
  }

  return (
    <>
      <section className={card} aria-labelledby="export-t">
        <h2 id="export-t" className="text-2xl text-ink">
          {t("member.data.export.title")}
        </h2>
        <p className="mt-2 max-w-2xl text-ink-muted">{t("member.data.export.lead")}</p>
        <div className="mt-5 flex flex-col items-start gap-3">
          <button type="button" onClick={download} className={btnGhost}>
            <Download size={18} />
            {t("member.data.export.cta")}
          </button>
          {exportError && <Notice tone="error">{t("auth.error.unavailable")}</Notice>}
        </div>
      </section>
      <section className={card} aria-labelledby="delete-t">
        <h2 id="delete-t" className="text-2xl text-ink">
          {t("member.data.delete.title")}
        </h2>
        <p className="mt-2 max-w-2xl text-ink-muted">{t("member.data.delete.lead")}</p>
        {!open ? (
          <button type="button" onClick={() => setOpen(true)} className={`${btnGhost} mt-5`}>
            <Trash2 size={18} />
            {t("member.data.delete.cta")}
          </button>
        ) : (
          <form onSubmit={erase} noValidate className="mt-5 flex max-w-md flex-col gap-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label={t("member.data.delete.password")} type="password" value={password} onChange={setPassword} autoComplete="current-password" />
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={busy} className={btnDanger}>
                {busy ? t("auth.busy") : t("member.data.delete.confirm")}
              </button>
              <button type="button" onClick={() => setOpen(false)} className={btnGhost}>
                {t("member.cancel")}
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
