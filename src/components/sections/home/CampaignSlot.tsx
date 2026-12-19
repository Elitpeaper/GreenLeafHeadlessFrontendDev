"use client";

import Image from "next/image";
import { useSyncExternalStore, type ReactNode } from "react";
import Link from "@/lib/i18n/Link";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { ArrowRight } from "@/components/ui/lucide";
import { useSessionHint } from "@/lib/account/session-hint";
import { canSeeDetails, countdownParts, getActiveCampaigns } from "@/lib/campaigns/select";
import type { CampaignCard } from "@/lib/campaigns/types";

/** One banner as drawn: a campaign card or the "Altın seri" fallback (same layout, no badge, no "campaign" wording). */
export interface BannerModel {
  id: string;
  eyebrow: string | null;
  title: string;
  body: string | null;
  media: CampaignCard["media"];
  theme: CampaignCard["theme"];
  cta: { label: string; href: string };
  /** Only real campaigns carry audience and a countdown. */
  card: CampaignCard | null;
}

export interface CampaignLabels {
  eyebrow: string;
  title: string;
  membersBadge: string;
  signUp: string;
  /** "Bitişe kalan süre" */
  countdownLabel: string;
  /** Template with {days} {hours} {minutes}. */
  countdown: string;
}

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 60_000);
  return () => clearInterval(id);
};
/** Stable within a minute (required by useSyncExternalStore); null on the server and during hydration. */
const nowMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** Plate colours per theme. Text on brand-lime / brand-blue blocks is forest-950 only (K-236). */
const PLATE: Record<CampaignCard["theme"], { box: string; eyebrow: string; cta: string; dark: boolean }> = {
  brand: { box: "bg-forest-900 text-cream-100", eyebrow: "text-lime-200", cta: "cream", dark: true },
  gold: { box: "bg-forest-950 text-cream-100 ring-1 ring-inset ring-gold-300/60", eyebrow: "text-gold-300", cta: "cream", dark: true },
  lime: { box: "bg-brand-lime text-forest-950", eyebrow: "text-forest-950", cta: "forest", dark: false },
  blue: { box: "bg-brand-blue text-forest-950", eyebrow: "text-forest-950", cta: "forest", dark: false },
};
const CTA_CREAM = "bg-[linear-gradient(180deg,var(--color-cream-50),var(--color-cream-200))] text-forest-900 shadow-cta-cream";
const CTA_FOREST = "bg-forest-900 text-cream-50 shadow-tile";

/**
 * "Kampanya alanı" (K-348, K-349, K-359, K-379; ana-sayfa-v3 §6). The server hands over candidate cards; this client
 * slot applies the exact time filter (a prerender's clock goes stale) and the members-only view. Before hydration the
 * server's first card is drawn (CLS 0). 1 campaign = split banner (+ product cards), 2-3 = one big banner + side tiles.
 * No price, no discount arithmetic and no strike-through on a banner; prices live only on the white product cards the
 * server passes in `slots` (K-036). Members-only cards show the "Üyelere özel" badge and a sign-up CTA (passive
 * "Çok yakında" while /uye-ol is switched off, K-208). No campaign active -> the fallback banner, or nothing.
 */
export function CampaignSlot({
  cards,
  slots,
  fallback,
  fallbackSlot,
  labels,
  signUp,
}: {
  cards: CampaignCard[];
  /** Server-rendered product-card rows by campaign id (and "fallback"). */
  slots: Record<string, ReactNode>;
  fallback: BannerModel | null;
  fallbackSlot: ReactNode;
  labels: CampaignLabels;
  signUp: { href: string; soon: boolean };
}) {
  const now = useSyncExternalStore(subscribe, nowMinute, () => null);
  const hint = useSessionHint();
  const level = hint?.level ?? "guest";

  const live = now === null ? cards.slice(0, 3) : getActiveCampaigns(cards, { now, viewer: { level } }).slice(0, 3);
  const banners: BannerModel[] = live.map((c) => ({ id: c.id, eyebrow: c.eyebrow, title: c.title, body: c.body ?? c.teaser, media: c.media, theme: c.theme, cta: c.cta, card: c }));
  if (banners.length === 0 && fallback) banners.push(fallback);
  if (banners.length === 0) return null;

  const [main, ...rest] = banners;
  const side = rest.slice(0, 2);
  const row = (b: BannerModel) => slots[b.id] ?? (b.id === fallback?.id ? fallbackSlot : null);

  const tile = (b: BannerModel, big: boolean) => (
    <Banner key={b.id} b={b} big={big} now={now} level={level} labels={labels} signUp={signUp} />
  );

  return (
    <section id="kampanya" aria-labelledby="campaign-title" data-campaign-slot="" className="relative scroll-mt-24 bg-surface py-section">
      <div className="mx-auto max-w-wide px-gutter">
        <p className="font-[family-name:var(--font-role-accent)] text-sm font-bold text-green-700">{labels.eyebrow}</p>
        <h2 id="campaign-title" className="mt-3 text-balance text-3xl text-ink lg:text-4xl">
          {labels.title}
        </h2>
        <div className={`mt-8 grid gap-6 ${side.length > 0 ? "lg:grid-cols-12" : ""}`}>
          <div className={side.length > 0 ? "lg:col-span-8" : ""}>{tile(main!, side.length === 0)}</div>
          {side.length > 0 && <div className="grid content-start gap-6 lg:col-span-4">{side.map((b) => tile(b, false))}</div>}
        </div>
        {row(main!) && <div className="mt-8">{row(main!)}</div>}
      </div>
    </section>
  );
}

function Banner({
  b,
  big,
  now,
  level,
  labels,
  signUp,
}: {
  b: BannerModel;
  big: boolean;
  now: number | null;
  level: "guest" | "site" | "greenleaf";
  labels: CampaignLabels;
  signUp: { href: string; soon: boolean };
}) {
  const plate = PLATE[b.theme];
  const locked = !!b.card && b.card.audience !== "all" && !canSeeDetails(b.card.audience, level);
  const members = !!b.card && b.card.audience !== "all";
  const left = b.card && now !== null ? countdownParts(b.card, now) : null;
  const ctaCls = plate.cta === "cream" ? CTA_CREAM : CTA_FOREST;
  const ctaInner = (label: string) => (
    <>
      {label}
      <span aria-hidden="true" className={`grid size-9 place-items-center rounded-full ${plate.cta === "cream" ? "bg-forest-900 text-cream-50" : "bg-cream-50 text-forest-900"}`}>
        <ArrowRight size={18} />
      </span>
    </>
  );
  const ctaBase = "group/cta inline-flex min-h-control-lg items-center gap-3 rounded-pill py-2 pl-6 pr-2 text-base font-semibold";

  return (
    <article data-campaign-banner="" className={`grid overflow-hidden rounded-tile shadow-tile ${big ? "lg:grid-cols-12" : ""}`}>
      <div className={`relative min-h-56 bg-forest-900 ${big ? "lg:col-span-7 lg:min-h-[26rem]" : "aspect-[16/9]"}`}>
        {b.media && (
          <Image
            src={b.media.src}
            alt={b.media.alt}
            fill
            sizes={big ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 30vw, 100vw"}
            placeholder={b.media.blurDataURL ? "blur" : "empty"}
            blurDataURL={b.media.blurDataURL}
            draggable={false}
            className="object-cover"
            style={b.media.focal ? { objectPosition: `${b.media.focal[0] * 100}% ${b.media.focal[1] * 100}%` } : undefined}
          />
        )}
      </div>
      <div className={`flex flex-col justify-center p-6 lg:p-10 ${plate.box} ${big ? "lg:col-span-5" : ""}`}>
        <div className="flex flex-wrap items-center gap-2">
          {members && <span className="rounded-pill bg-green-700 px-3 py-1 text-xs font-bold text-white">{labels.membersBadge}</span>}
          {b.eyebrow && !members && <p className={`font-[family-name:var(--font-role-accent)] text-sm font-bold ${plate.eyebrow}`}>{b.eyebrow}</p>}
        </div>
        <h3 className={`mt-3 text-balance font-semibold leading-tight ${big ? "text-3xl lg:text-4xl" : "text-2xl"}`}>{b.title}</h3>
        {b.body && <p className={`mt-3 text-base ${plate.dark ? "text-cream-100" : "text-forest-950"}`}>{b.body}</p>}
        {left && (
          <p data-campaign-countdown="" className="mt-4 text-sm font-semibold tabular-nums">
            <span className="mr-2 opacity-80">{labels.countdownLabel}</span>
            {labels.countdown.replace("{days}", String(left.days)).replace("{hours}", String(left.hours)).replace("{minutes}", String(left.minutes))}
          </p>
        )}
        <div className="mt-6">
          {locked ? (
            signUp.soon ? (
              <ComingSoonBadge size="md" tone={plate.dark ? "onDark" : "default"} />
            ) : (
              <Link href={signUp.href} className={`${ctaBase} ${ctaCls}`}>
                {ctaInner(labels.signUp)}
              </Link>
            )
          ) : (
            <Link href={b.cta.href} className={`${ctaBase} ${ctaCls}`}>
              {ctaInner(b.cta.label)}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
