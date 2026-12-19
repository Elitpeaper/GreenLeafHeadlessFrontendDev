/**
 * Pure campaign selectors (K-359, K-373): no imports besides types, so node:test can load this file directly.
 * The server returns candidates (getCampaignCards); the CLIENT applies the exact time filter because a prerender's
 * clock goes stale (UYELIK-TEKNIK-TASARIM §7.2).
 */
import type { MembershipLevel } from "../account/types";
import type { CampaignAudience, CampaignCard, CampaignViewer } from "./types";

const DAY = 86_400_000;
/** Countdown is shown only when this many days or fewer remain (ana-sayfa-v3 §6). */
export const COUNTDOWN_MAX_DAYS = 14;

/** now ∈ [startsAt, endsAt). */
export function isRunning(card: Pick<CampaignCard, "startsAt" | "endsAt">, now: number): boolean {
  if (now < Date.parse(card.startsAt)) return false;
  return card.endsAt === null || now < Date.parse(card.endsAt);
}

/** Active cards, priority descending, then latest start first. Locked (members-only) cards stay in the list. */
export function getActiveCampaigns(cards: readonly CampaignCard[], opts: { now: number; viewer: CampaignViewer }): CampaignCard[] {
  void opts.viewer; // the level decides locked/open rendering, never whether the card exists (K-359)
  return cards
    .filter((c) => isRunning(c, opts.now))
    .sort((a, b) => b.priority - a.priority || Date.parse(b.startsAt) - Date.parse(a.startsAt));
}

/** Can this level see the members-only details? */
export function canSeeDetails(audience: CampaignAudience, level: MembershipLevel): boolean {
  if (audience === "all") return true;
  if (audience === "members") return level !== "guest";
  return level === "greenleaf";
}

/** Remaining time at minute resolution, or null when the countdown must not be shown (no real end, > 14 days, ended). */
export function countdownParts(card: Pick<CampaignCard, "endsAt" | "showCountdown">, now: number): { days: number; hours: number; minutes: number } | null {
  if (!card.showCountdown || card.endsAt === null) return null;
  const left = Date.parse(card.endsAt) - now;
  if (left <= 0 || left > COUNTDOWN_MAX_DAYS * DAY) return null;
  const minutes = Math.floor(left / 60_000);
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 };
}
