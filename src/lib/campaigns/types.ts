/**
 * Campaign contract (K-348, K-349, K-359, K-373). Field names follow the ui-tasarimci brief
 * (docs/tasarim/briefler/ana-sayfa-v3.md §6); `audience: "greenleaf"` and `placements` are additions for S-074(a) and
 * non-home slots. Source today: `data/content/campaigns.{tr,en,ru}.json` (same ids/dates in every language, enforced by
 * test), read on the server via `src/lib/campaigns/index.ts` (G-030). Later: Medusa Promotions (+ customer groups) or
 * Shopify discounts (+ customer segments) — only the adapter changes. Display only: nothing is applied in the cart while
 * checkout is closed. Spec: docs/teknik/UYELIK-TEKNIK-TASARIM.md §7.
 */
import type { IsoDateTime, MembershipLevel } from "@/lib/account/types";

/** all = everyone · members = signed-in site members · greenleaf = franchise-approved Greenleaf members (S-074a). */
export type CampaignAudience = "all" | "members" | "greenleaf";

export type CampaignPlacement = "home" | "mega" | "announcement" | "account" | "listing";

export type CampaignTarget =
  | { kind: "products"; codes: string[] } // ≤ 4 product cards
  | { kind: "category"; key: string } // "cilt-bakimi" or "cilt-bakimi/yuz-kremleri"
  | { kind: "collection"; key: string };

export interface CampaignMedia {
  /** Official or licensed image (K-102): stock-images.json slot key or /public path. */
  src: string;
  alt: string;
  focal?: [number, number];
}

/** Raw record in campaigns.{lang}.json. */
export interface CampaignDef {
  id: string;
  /** draft is never rendered anywhere. */
  status: "active" | "draft";
  audience: CampaignAudience;
  /** Default ["home"]. */
  placements?: CampaignPlacement[];
  /** Inclusive start, exclusive end; Europe/Istanbul offsets. null end = open-ended. */
  startsAt: IsoDateTime;
  endsAt: IsoDateTime | null;
  /** Higher first. */
  priority: number;
  eyebrow?: string;
  title: string;
  /** Members-only campaigns: shown only to eligible members (stripped from static HTML). */
  body?: string;
  /** Shown to everyone, also on locked members-only cards. Falls back to eyebrow. */
  teaser?: string;
  media: CampaignMedia | null;
  theme?: "brand" | "lime" | "blue" | "gold";
  /** Internal path; empty or "#" is a validation error (K-182). */
  cta: { label: string; href: string };
  target?: CampaignTarget;
  /** Only when endsAt is real and ≤ 14 days remain. */
  showCountdown?: boolean;
  /** Coupon code. NEVER shipped in static HTML for non-"all" campaigns; fetched for eligible members only. */
  code?: string | null;
}

/** What placements render. Safe for static HTML: members-only details (body, code) are stripped. */
export interface CampaignCard {
  id: string;
  audience: CampaignAudience;
  startsAt: IsoDateTime;
  endsAt: IsoDateTime | null;
  priority: number;
  eyebrow: string | null;
  title: string;
  teaser: string | null;
  /** null when audience !== "all" (fetched after the eligibility check). */
  body: string | null;
  media: (CampaignMedia & { width: number; height: number; blurDataURL?: string }) | null;
  theme: NonNullable<CampaignDef["theme"]>;
  cta: { label: string; href: string };
  /** Product codes resolved from target (sellable only, ≤ 4); the slot fetches cards for them. */
  productCodes: string[];
  showCountdown: boolean;
}

/** Fetched by eligible members only (local: from json; backend: authenticated endpoint). */
export interface CampaignMemberDetails {
  id: string;
  body: string | null;
  code: string | null;
}

/** Input of the pure client-side selector `getActiveCampaigns(cards, { now, viewer })`. */
export interface CampaignViewer {
  level: MembershipLevel;
}
