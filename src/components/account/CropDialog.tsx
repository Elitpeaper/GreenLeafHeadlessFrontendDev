"use client";

import { useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { btnGhost, btnPrimary, Notice } from "@/components/account/ui";
import { Minus, Plus } from "@/components/ui/lucide";
import { account } from "@/lib/account";
import { renderAvatar } from "@/lib/account/avatar";
import { closeLayer, openLayer } from "@/lib/a11y/modal-layer";
import { useT } from "@/lib/ui-text/client";

/** Round-crop dialog for the profile photo (loaded on demand with next/dynamic, K-376). */
export default function CropDialog({ file, onClose, onSaved }: { file: File; onClose: () => void; onSaved: () => void }) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [src] = useState(() => URL.createObjectURL(file));
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    openLayer(d, { onClose });
    return () => {
      closeLayer(d);
      URL.revokeObjectURL(src);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!area) return;
    setBusy(true);
    setError(null);
    try {
      const out = await renderAvatar(src, area);
      const r = await account.setAvatar(out);
      if (r.ok) {
        onSaved();
        closeLayer(dialog.current);
      } else setError(t(`auth.error.${r.error}`));
    } catch {
      setError(t("member.avatar.error.process"));
    }
    setBusy(false);
  }

  return (
    <dialog
      ref={dialog}
      popover="manual"
      aria-modal="true"
      tabIndex={-1}
      aria-label={t("member.avatar.crop.title")}
      className="fixed left-1/2 top-1/2 z-(--z-drawer) m-0 w-[min(92vw,30rem)] -translate-x-1/2 -translate-y-1/2 rounded-tile bg-surface p-5 shadow-overlay outline-none backdrop:bg-forest-950/60 sm:p-7"
    >
      <h2 className="text-2xl text-ink">{t("member.avatar.crop.title")}</h2>
      <p className="mt-1 text-sm text-ink-muted">{t("member.avatar.crop.hint")}</p>
      <div className="relative mt-4 h-72 overflow-hidden rounded-md bg-forest-950">
        <Cropper image={src} crop={crop} zoom={zoom} aspect={1} cropShape="round" showGrid={false} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, px) => setArea(px)} />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="button" aria-label={t("member.avatar.zoomOut")} onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(2)))} className="grid size-11 place-items-center rounded-full ring-1 ring-line-strong">
          <Minus size={18} />
        </button>
        <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label={t("member.avatar.zoom")} className="h-11 flex-1 accent-green-700" />
        <button type="button" aria-label={t("member.avatar.zoomIn")} onClick={() => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(2)))} className="grid size-11 place-items-center rounded-full ring-1 ring-line-strong">
          <Plus size={18} />
        </button>
      </div>
      {error && (
        <div className="mt-3">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={() => closeLayer(dialog.current)} className={btnGhost}>
          {t("member.cancel")}
        </button>
        <button type="button" onClick={save} disabled={busy || !area} className={btnPrimary}>
          {busy ? t("auth.busy") : t("member.avatar.save")}
        </button>
      </div>
    </dialog>
  );
}
