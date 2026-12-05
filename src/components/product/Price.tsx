"use client";

/**
 * Price primitives (K-036, K-059, K-062, tasarim-kurallari §10, product-card.md §2). Isomorphic (server + client).
 *
 * STABLE API (Developer B imports these — do not break):
 *
 *   <Money value={1299.9} />                                  // "₺1.299,90" visible, "1.299,90 TL" for screen readers
 *
 *   <PricePair price={p.price} memberPrice={p.memberPrice} size="card" />
 *       Two LABELLED prices: "Fiyat ₺X" (ink) + green-700 badge "Üye fiyatı ₺Y" (invariant, never themed).
 *       Renders nothing unless BOTH values exist — a member price is never shown alone.
 *       size: "card" (container query: side by side ≥ 220px, stacked below) · "mini" (one line, small)
 *             · "line" (cart line, small two-label row) · "lg" (PDP buy box)
 *
 *   <PriceBlock price memberPrice pv availability size="card" />
 *       The full block every product surface uses: PricePair + PvChip. For availability "yakinda": no prices,
 *       the "price announced later" line + PV chip (K-052, K-062). `pvInfo={false}` hides the ⓘ popover.
 *
 *   hideList: show only the member price (set products while HIDE_LIST_PRICE_FOR_SETS is on). `price` is still required.
 *
 * No strike-through, no percentage, no "savings" anywhere (K-036). Never put a price on a dark/gold surface.
 * K-305 "card" / "lg": the member price is a green notched ticket (price.css), the list price a quiet line above it.
 */
import type { ReactNode } from "react";
import { formatPrice } from "@/lib/format";
import type { Availability } from "@/lib/catalog/types";
import { useT } from "@/lib/ui-text/client";
import { Leaf } from "@/components/ui/lucide";
import { PvChip, type PvChipSize } from "./PvChip";
import "./price.css";

export type PriceSize = "card" | "mini" | "line" | "lg";

export function Money({ value, className = "" }: { value: number; className?: string }) {
  const text = formatPrice(value);
  return (
    <span className={`tabular-nums ${className}`}>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">{text.replace("₺", "")} TL</span>
    </span>
  );
}

/** K-305 member price ticket (green-700 + white, invariant). */
function MemberTicket({ value, label, size }: { value: number; label: string; size: "card" | "lg" }) {
  return (
    <dl className="gl-ticket" data-size={size}>
      <dt>
        <Leaf aria-hidden="true" />
        {label}
      </dt>
      <dd>
        <Money value={value} />
      </dd>
    </dl>
  );
}

/** K-305 list price line: "Fiyat ₺X" + optional trailing slot (the PV chip). */
function ListLine({ value, label, size, children }: { value: number | null; label: string; size: "card" | "lg"; children?: ReactNode }) {
  if (value == null) return children ? <div className="gl-price-line">{children}</div> : null;
  return (
    <div className="gl-price-line">
      <dl>
        <dt className={size === "lg" ? "text-sm font-medium text-ink-muted" : "text-xs font-medium text-ink-muted"}>{label}</dt>
        <dd className={size === "lg" ? "text-xl font-semibold text-ink" : "text-sm font-semibold text-ink @min-[220px]/card:text-base"}>
          <Money value={value} />
        </dd>
      </dl>
      {children}
    </div>
  );
}

export interface PricePairProps {
  price: number | null | undefined;
  memberPrice: number | null | undefined;
  /** Show only the member price. */
  hideList?: boolean;
  size?: PriceSize;
  className?: string;
}

export function PricePair({ price, memberPrice, hideList = false, size = "card", className = "" }: PricePairProps) {
  const { t } = useT();
  if (price == null || memberPrice == null) return null;
  const priceLabel = t("product.price.label");
  const memberLabel = t("product.memberPrice.label");

  if (hideList && (size === "mini" || size === "line")) {
    return (
      <dl className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${className}`}>
        <div className="flex items-baseline gap-1 rounded-sm bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">
          <dt>{memberLabel}</dt>
          <dd>
            <Money value={memberPrice} />
          </dd>
        </div>
      </dl>
    );
  }

  if (size === "mini") {
    return (
      <dl className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${className}`}>
        <div className="flex items-baseline gap-1">
          <dt className="text-xs text-ink-muted">{priceLabel}</dt>
          <dd>
            <Money value={price} className="font-semibold text-ink" />
          </dd>
        </div>
        <div className="flex items-baseline gap-1 rounded-sm bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">
          <dt>{memberLabel}</dt>
          <dd>
            <Money value={memberPrice} />
          </dd>
        </div>
      </dl>
    );
  }

  if (size === "line") {
    return (
      <dl className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${className}`}>
        <div className="flex items-baseline gap-1">
          <dt className="text-ink-muted">{priceLabel}</dt>
          <dd>
            <Money value={price} className="font-medium text-ink" />
          </dd>
        </div>
        <div className="flex items-baseline gap-1 rounded-sm bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">
          <dt>{memberLabel}</dt>
          <dd>
            <Money value={memberPrice} />
          </dd>
        </div>
      </dl>
    );
  }

  // "lg" (PDP) and "card": list line + member ticket (K-305)
  const sz = size === "lg" ? "lg" : "card";
  return (
    <div className={`flex flex-col ${sz === "lg" ? "gap-3" : "gap-2"} ${className}`}>
      <ListLine value={hideList ? null : price} label={priceLabel} size={sz} />
      <MemberTicket value={memberPrice} label={memberLabel} size={sz} />
    </div>
  );
}

export interface PriceBlockProps {
  price: number | null | undefined;
  memberPrice: number | null | undefined;
  pv: number | null | undefined;
  availability: Availability;
  /** Show only the member price. */
  hideList?: boolean;
  size?: PriceSize;
  /** ⓘ popover on the PV chip (default: true except "mini"/"line"). */
  pvInfo?: boolean;
  className?: string;
}

const PV_SIZE: Record<PriceSize, PvChipSize> = { card: "md", mini: "sm", line: "sm", lg: "lg" };

export function PriceBlock({ price, memberPrice, pv, availability, hideList = false, size = "card", pvInfo, className = "" }: PriceBlockProps) {
  const { t } = useT();
  const comingSoon = availability === "yakinda";
  const info = pvInfo ?? (size === "card" || size === "lg");
  const chip = <PvChip value={pv} comingSoon={comingSoon} info={info} size={PV_SIZE[size]} placement={size === "lg" ? "bottom" : "top"} />;

  if (comingSoon) {
    return (
      <div className={`flex flex-col items-start gap-2 ${className}`}>
        <p
          className={
            size === "card"
              ? "w-full rounded-md bg-blue-50 px-2.5 py-1.5 text-xs leading-snug text-blue-800"
              : size === "mini"
                ? "text-xs text-ink-muted"
                : "text-sm text-ink-muted"
          }
        >
          {t("product.card.priceHidden")}
        </p>
        {size === "card" ? <div className="min-h-8">{chip}</div> : chip}
      </div>
    );
  }
  if ((size === "card" || size === "lg") && price != null && memberPrice != null) {
    // K-305: PV chip at the end of the list price line, member ticket below
    const sz = size === "lg" ? "lg" : "card";
    return (
      <div className={`flex flex-col ${sz === "lg" ? "gap-3" : "gap-2"} ${className}`}>
        <ListLine value={hideList ? null : price} label={t("product.price.label")} size={sz}>
          <PvChip value={pv} info={info} size={sz === "lg" ? "md" : "sm"} placement={sz === "lg" ? "bottom" : "top"} />
        </ListLine>
        <MemberTicket value={memberPrice} label={t("product.memberPrice.label")} size={sz} />
      </div>
    );
  }
  return (
    <div className={`flex items-start gap-2 ${size === "mini" ? "flex-row flex-wrap items-center" : "flex-col"} ${size === "lg" ? "gap-3" : ""} ${className}`}>
      <PricePair price={price} memberPrice={memberPrice} hideList={hideList} size={size} className="" />
      {chip}
    </div>
  );
}
