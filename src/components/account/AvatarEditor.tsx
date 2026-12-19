"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { Avatar } from "@/components/account/Avatar";
import { btnGhost, Notice } from "@/components/account/ui";
import { Camera, Trash2 } from "@/components/ui/lucide";
import { AVATAR_UPLOAD_ENABLED } from "@/config/features";
import { account } from "@/lib/account";
import { AVATAR_ACCEPT, validateAvatarFile } from "@/lib/account/avatar";
import type { Member } from "@/lib/account/types";
import { useT } from "@/lib/ui-text/client";

const CropDialog = dynamic(() => import("./CropDialog"), { ssr: false });

/** Profile photo block: pick -> validate -> crop -> saved. Without AVATAR_UPLOAD_ENABLED only the initial shows. */
export function AvatarEditor({ member }: { member: Member }) {
  const { t } = useT();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function pick(f: File | undefined) {
    setSaved(false);
    if (!f) return;
    const bad = validateAvatarFile(f);
    if (bad) return setError(t(`auth.error.${bad}`));
    setError(null);
    setFile(f);
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Avatar name={member.displayName} avatar={member.avatar} size={96} full />
      {AVATAR_UPLOAD_ENABLED && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => input.current?.click()} className={btnGhost}>
              <Camera size={18} />
              {t(member.avatar ? "member.avatar.change" : "member.avatar.add")}
            </button>
            {member.avatar && (
              <button
                type="button"
                onClick={async () => {
                  await account.removeAvatar();
                  setSaved(false);
                }}
                className={btnGhost}
              >
                <Trash2 size={18} />
                {t("member.avatar.remove")}
              </button>
            )}
          </div>
          <p className="text-sm text-ink-muted">{t("member.avatar.hint")}</p>
          <input
            ref={input}
            type="file"
            accept={AVATAR_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label={t("member.avatar.add")}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {error && <Notice tone="error">{error}</Notice>}
          {saved && <Notice tone="success">{t("member.avatar.saved")}</Notice>}
        </div>
      )}
      {file && (
        <CropDialog
          file={file}
          onClose={() => setFile(null)}
          onSaved={() => {
            setSaved(true);
            setFile(null);
          }}
        />
      )}
    </div>
  );
}
