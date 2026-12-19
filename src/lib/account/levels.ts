/**
 * Pure membership helpers (K-374). Relative imports with .ts so node:test can load this file (no "@/" alias there).
 * Re-exported by the facade (src/lib/account/index.ts).
 */
import { MEMBER_PRICE_AUDIENCE } from "../../config/features.ts";
import type { Member, MembershipLevel } from "./types.ts";

export type SignedInLevel = Exclude<MembershipLevel, "guest">;

/** greenleaf = franchise approved the Greenleaf link; every other signed-in member is "site". */
export function membershipLevelOf(member: Pick<Member, "greenleaf">): SignedInLevel {
  return member.greenleaf.status === "approved" ? "greenleaf" : "site";
}

/** Who may use "Üye fiyatı" (drives highlights only, K-036: displayed prices never change). */
export function canUseMemberPrice(level: MembershipLevel, audience: "site" | "greenleaf" = MEMBER_PRICE_AUDIENCE): boolean {
  return audience === "site" ? level !== "guest" : level === "greenleaf";
}

/**
 * `?donus=` guard: only same-site absolute paths. Rejects protocol-relative ("//x"), backslash tricks, schemes,
 * control characters and the auth pages themselves (no redirect loops). Anything else -> `fallback`.
 */
export function safeReturnTo(param: string | null | undefined, fallback = "/hesap"): string {
  if (typeof param !== "string" || param.length === 0 || param.length > 300) return fallback;
  if (!param.startsWith("/") || param.startsWith("//") || param.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(param)) return fallback;
  if (/^\/(?:(?:en|ru)\/)?(?:giris|uye-ol|sifremi-unuttum|sifre-yenile)(?=[/?#]|$)/.test(param)) return fallback;
  return param;
}
