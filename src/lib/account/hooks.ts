"use client";

/** Screen hooks of the account facade (K-370 §3.1, §5.2). Import from "@/lib/account/hooks" in client components. */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import { localizeHref } from "@/lib/i18n/config";
import { canUseMemberPrice, membershipLevelOf, safeReturnTo } from "./levels";
import { useSessionStore } from "./session-store";
import type { AvatarRef, Member, MembershipLevel, Session } from "./types";
import { account } from "./index";

export function useSession(): { status: "unknown" | "guest" | "member"; session: Session | null } {
  const status = useSessionStore((s) => s.status);
  const session = useSessionStore((s) => s.session);
  const init = useSessionStore((s) => s.init);
  useEffect(() => init(), [init]);
  return { status, session };
}

export function useMember(): Member | null {
  return useSession().session?.member ?? null;
}

export function useMembershipLevel(): MembershipLevel {
  const { session } = useSession();
  return session ? membershipLevelOf(session.member) : "guest";
}

export function useCanUseMemberPrice(): boolean {
  return canUseMemberPrice(useMembershipLevel());
}

/** Guest -> replace()s to /giris?donus=<returnTo>; returns the session state so the page can paint a skeleton meanwhile. */
export function useRequireMember(returnTo: string) {
  const state = useSession();
  const router = useRouter();
  const locale = useLocale();
  useEffect(() => {
    if (state.status === "guest") router.replace(localizeHref(locale, `/giris?donus=${encodeURIComponent(returnTo)}`));
  }, [state.status, router, locale, returnTo]);
  return state;
}

/** Signed-in visitors of /giris, /uye-ol ... are sent to `donus` (validated) or `fallback`. */
export function useRedirectIfMember(donus: string | null, fallback = "/hesap") {
  const state = useSession();
  const router = useRouter();
  const locale = useLocale();
  useEffect(() => {
    if (state.status === "member") router.replace(localizeHref(locale, safeReturnTo(donus, fallback)));
  }, [state.status, router, locale, donus, fallback]);
  return state;
}

/** Object URL of the full-size avatar (revoked on change/unmount); null while loading or without a photo. */
export function useAvatarUrl(ref: AvatarRef | null): string | null {
  const [loaded, setLoaded] = useState<{ stamp: string; url: string | null }>();
  const id = ref?.id;
  const updatedAt = ref?.updatedAt;
  const stamp = id && updatedAt ? `${id}@${updatedAt}` : null;
  useEffect(() => {
    if (!id || !updatedAt || !stamp) return;
    let live = true;
    let made: string | null = null;
    void account.getAvatarUrl({ id, updatedAt, thumb: null }).then((u) => {
      made = u;
      if (live) setLoaded({ stamp, url: u });
      else if (u) URL.revokeObjectURL(u);
    });
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id, updatedAt, stamp]);
  return stamp && loaded?.stamp === stamp ? loaded.url : null;
}
