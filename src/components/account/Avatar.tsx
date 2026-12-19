"use client";

import { useAvatarUrl } from "@/lib/account/hooks";
import type { AvatarRef } from "@/lib/account/types";

const initialOf = (name: string) => [...name.trim()][0]?.toLocaleUpperCase() ?? "?";

/** Round avatar: full photo (object URL) or the small thumb, else the first letter. Plain <img> (blob / data URL, K-370 §3.5). */
export function Avatar({ name, avatar, size = 48, full = false }: { name: string; avatar: AvatarRef | null; size?: number; full?: boolean }) {
  const url = useAvatarUrl(full ? avatar : null);
  const src = url ?? avatar?.thumb ?? null;
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} style={style} className="shrink-0 rounded-full bg-cream-100 object-cover ring-2 ring-surface" />;
  }
  return (
    <span aria-hidden="true" style={style} className="grid shrink-0 place-items-center rounded-full bg-green-700 font-semibold text-white ring-2 ring-surface">
      {initialOf(name)}
    </span>
  );
}
