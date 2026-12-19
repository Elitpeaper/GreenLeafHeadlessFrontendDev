"use client";

/**
 * /hesap "Hesabım" (K-291, K-310). No backend yet: everything that works today works for real on this device (cart, favourites,
 * motion preference); what needs an account (sign-in, orders, addresses) is designed and marked "Çok yakında" (K-181, K-182) —
 * its fields are disabled and nothing is sent or stored. Copy comes from the server as props (keeps the client dictionary small,
 * K-263). Layout: sticky section nav (desktop) / chip row (mobile) + stacked panels.
 */
import Image from "next/image";
import Link from "@/lib/i18n/Link";
import type { ReactNode } from "react";
import { ComingSoonBadge } from "@/components/coming-soon/ComingSoonBadge";
import { EmptyCart, EmptyDocument, EmptyFavorites } from "@/components/illustrations/empty-states";
import { Money } from "@/components/product/Price";
import { useFavoritesHydration, useFavoritesStore } from "@/components/product/favorites";
import { ArrowRight, ArrowUpRight, Heart, Leaf, Lock, Package, ShoppingBag, User, UserPlus } from "@/components/ui/lucide";
import { ACCOUNT_ENABLED } from "@/config/features";
import { isPagePassive } from "@/config/page-status";
import { useCart, useCartActions } from "@/lib/cart";
import { formatPv } from "@/lib/format";

export type AccountCopy = Record<string, string>;

const card = "rounded-tile bg-surface p-5 shadow-xs ring-1 ring-line sm:p-7";
const btnPrimary =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-pill bg-green-700 px-6 font-medium text-white shadow-button transition-[color,background-color,box-shadow] duration-250 hover:bg-green-800";
const btnGhost =
  "inline-flex min-h-control items-center justify-center gap-2 rounded-pill px-5 font-medium text-green-800 ring-1 ring-line-strong transition-[color,background-color,box-shadow] duration-250 hover:bg-green-50";

const SECTIONS = [
  { id: "genel", icon: User },
  { id: "siparisler", icon: Package },
  { id: "sepet", icon: ShoppingBag },
  { id: "favoriler", icon: Heart },
  { id: "uyelik", icon: Leaf },
] as const;

function Panel({ id, title, lead, badge, children }: { id: string; title: string; lead?: string; badge?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${card} scroll-mt-28`}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 id={`${id}-title`} className="text-2xl text-ink">
          {title}
        </h2>
        {badge && <ComingSoonBadge />}
      </div>
      {lead && <p className="mt-2 max-w-2xl text-ink-muted">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Stat({ label, value, href, onClick }: { label: string; value: ReactNode; href?: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="mt-1 block text-3xl font-semibold tabular-nums text-ink">{value}</span>
      <ArrowRight size={18} aria-hidden="true" className="absolute right-4 top-4 text-green-700" />
    </>
  );
  const cls =
    "relative block rounded-xl bg-cream-50 p-4 text-left ring-1 ring-line transition-[box-shadow,background-color,translate] duration-250 hover:bg-surface hover:shadow-tile motion-safe:hover:-translate-y-0.5";
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={`${cls} w-full`}>
      {inner}
    </button>
  );
}

/** Disabled field: the label stays visible (K-181 forms), nothing can be typed or sent. */
function Field({ label, type = "text" }: { label: string; type?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        type={type}
        disabled
        aria-disabled="true"
        className="mt-1.5 block min-h-control w-full cursor-not-allowed rounded-md bg-surface-muted px-4 text-ink-muted ring-1 ring-line"
      />
    </label>
  );
}

/** K-314: action whose page is switched off — plain text + "Çok yakında", never a link. */
function SoonAction({ label }: { label: string }) {
  return (
    <span className="inline-flex min-h-control items-center gap-2 px-2 text-sm text-ink-muted">
      {label} <ComingSoonBadge />
    </span>
  );
}

export function AccountView({ copy, memberLoginUrl }: { copy: AccountCopy; memberLoginUrl: string | null }) {
  const c = (k: string) => copy[k] ?? k;
  useFavoritesHydration();
  const favHydrated = useFavoritesStore((s) => s.hydrated);
  const favCount = useFavoritesStore((s) => s.slugs.length);
  const cart = useCart();
  const { open } = useCartActions();
  const ready = cart.hydrated && favHydrated;
  const dash = <span className="text-ink-muted">–</span>;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      {/* section nav: sticky list on desktop, chip row on phones */}
      <nav aria-label={c("navLabel")} className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <ul className="-mx-gutter flex gap-2 overflow-x-auto px-gutter pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
          {SECTIONS.map(({ id, icon: Icon }) => (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                className="flex min-h-11 items-center gap-3 rounded-pill bg-surface px-4 text-sm font-medium text-ink ring-1 ring-line transition-colors duration-250 hover:bg-green-50 hover:text-green-800 lg:rounded-md lg:bg-transparent lg:ring-0"
              >
                <Icon size={18} aria-hidden="true" className="text-green-700" />
                {c(`nav.${id}`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col gap-6">
        {/* ------------------------------------------------ overview + sign-in */}
        <section id="genel" aria-labelledby="genel-title" className="grid scroll-mt-28 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="relative isolate overflow-hidden rounded-tile bg-gradient-forest-deep p-6 text-cream-100 shadow-long sm:p-8">
            <Leaf size={160} aria-hidden="true" className="absolute -bottom-8 -right-6 -z-10 rotate-12 text-cream-100/10" />
            <p className="text-sm font-semibold uppercase tracking-eyebrow text-lime-200">{c("overview.eyebrow")}</p>
            <h2 id="genel-title" className="mt-3 text-3xl text-cream-50">
              {c("overview.title")}
            </h2>
            <p className="mt-2 max-w-md text-cream-100/85">{c("overview.lead")}</p>
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {[
                { k: c("overview.cart"), v: ready ? cart.count : null },
                { k: c("overview.pv"), v: ready ? formatPv(cart.pv) : null },
                { k: c("overview.favorites"), v: ready ? favCount : null },
              ].map(({ k, v }) => (
                <div key={k} className="rounded-xl bg-cream-50/10 p-3 ring-1 ring-cream-100/15">
                  <dt className="text-xs text-cream-100/75">{k}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums text-cream-50">{v ?? "–"}</dd>
                </div>
              ))}
            </dl>
          </div>

          {ACCOUNT_ENABLED ? (
            <div className={card}>
              <div className="flex flex-wrap items-center gap-3">
                <Lock size={20} aria-hidden="true" className="text-green-700" />
                <h3 className="text-xl text-ink">{c("signin.enabled.title")}</h3>
              </div>
              <p className="mt-2 text-sm text-ink-muted">{c("signin.enabled.lead")}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/giris?donus=/hesap" className={btnPrimary}>
                  {c("signin.enabled.login")}
                </Link>
                {isPagePassive("/uye-ol") ? (
                  <SoonAction label={c("signin.join")} />
                ) : (
                  <Link href="/uye-ol" className={btnGhost}>
                    <UserPlus size={18} aria-hidden="true" />
                    {c("signin.join")}
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className={card}>
              <div className="flex flex-wrap items-center gap-3">
                <Lock size={20} aria-hidden="true" className="text-green-700" />
                <h3 className="text-xl text-ink">{c("signin.title")}</h3>
                <ComingSoonBadge />
              </div>
              <p className="mt-2 text-sm text-ink-muted">{c("signin.lead")}</p>
              <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => e.preventDefault()} aria-describedby="signin-note">
                <Field label={c("signin.email")} type="email" />
                <Field label={c("signin.password")} type="password" />
                <button type="button" aria-disabled="true" className="inline-flex min-h-control cursor-not-allowed items-center justify-center gap-2 rounded-pill border border-dashed border-line-strong bg-surface-muted font-medium text-ink-muted">
                  <Lock size={18} aria-hidden="true" />
                  {c("signin.submit")}
                </button>
                <p id="signin-note" className="text-xs text-ink-muted">
                  {c("signin.note")}
                </p>
              </form>
              <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">
                {isPagePassive("/uye-ol") ? (
                  <SoonAction label={c("signin.join")} />
                ) : (
                  <Link href="/uye-ol" className={btnPrimary}>
                    <UserPlus size={18} aria-hidden="true" />
                    {c("signin.join")}
                  </Link>
                )}
                {memberLoginUrl ? (
                  <a href={memberLoginUrl} target="_blank" rel="noopener" className={btnGhost}>
                    {c("signin.memberLogin")}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="inline-flex min-h-control items-center gap-2 px-2 text-sm text-ink-muted">
                    {c("signin.memberLogin")} <ComingSoonBadge />
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ------------------------------------------------ orders */}
        <Panel id="siparisler" title={c("orders.title")} lead={c("orders.lead")} badge>
          <div className="grid items-center gap-6 rounded-xl bg-cream-50 p-6 ring-1 ring-line sm:grid-cols-[10rem_minmax(0,1fr)]">
            <EmptyDocument className="mx-auto w-32 sm:w-40" />
            <div>
              <ol className="grid gap-3 sm:grid-cols-3">
                {["orders.step1", "orders.step2", "orders.step3"].map((k, i) => (
                  <li key={k} className="flex items-start gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-green-700 text-sm font-semibold text-white">{i + 1}</span>
                    <span className="text-sm text-ink">{c(k)}</span>
                  </li>
                ))}
              </ol>
              <Link href="/urunler" className={`${btnGhost} mt-6`}>
                {c("orders.cta")}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Panel>

        {/* ------------------------------------------------ cart (live, this device) */}
        <Panel id="sepet" title={c("cart.title")} lead={c("cart.lead")}>
          {!ready ? (
            <div className="h-24 animate-pulse rounded-xl bg-surface-muted" aria-busy="true" />
          ) : cart.lines.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl bg-cream-50 p-6 text-center ring-1 ring-line sm:flex-row sm:text-left">
              <EmptyCart className="w-28 shrink-0" />
              <div>
                <p className="font-medium text-ink">{c("cart.empty")}</p>
                <Link href="/koleksiyon/turkiyede-satista" className={`${btnPrimary} mt-4`}>
                  {c("cart.shop")}
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
              <ul className="divide-y divide-line">
                {cart.lines.slice(0, 4).map((l) => (
                  <li key={l.code} className="flex items-center gap-4 py-3">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-cream-100">
                      {l.product.image && <Image src={l.product.image.src} alt="" fill sizes="64px" className="object-contain mix-blend-multiply" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link href={l.product.href} className="line-clamp-2 text-sm font-medium text-ink hover:text-green-800">
                        {l.product.name}
                      </Link>
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        {l.qty} × <Money value={l.product.memberPrice} />
                      </span>
                    </span>
                  </li>
                ))}
                {cart.lines.length > 4 && <li className="py-3 text-sm text-ink-muted">{c("cart.more").replace("{sayi}", String(cart.lines.length - 4))}</li>}
              </ul>
              <div className="flex flex-col gap-3 rounded-xl bg-cream-50 p-4 ring-1 ring-line">
                <dl className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">{c("cart.total")}</dt>
                    <dd className="font-semibold text-ink">
                      <Money value={cart.total} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 rounded-md bg-green-700 px-3 py-2 text-white">
                    <dt>{c("cart.memberTotal")}</dt>
                    <dd className="font-bold">
                      <Money value={cart.memberTotal} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-muted">{c("cart.pv")}</dt>
                    <dd className="font-semibold text-lime-700">PV {formatPv(cart.pv)}</dd>
                  </div>
                </dl>
                <button type="button" onClick={open} className={btnPrimary}>
                  <ShoppingBag size={18} aria-hidden="true" />
                  {c("cart.open")}
                </button>
              </div>
            </div>
          )}
        </Panel>

        {/* ------------------------------------------------ favourites + addresses */}
        <div className="grid gap-6 md:grid-cols-2">
          <section id="favoriler" aria-labelledby="favoriler-title" className={`${card} scroll-mt-28`}>
            <h2 id="favoriler-title" className="text-2xl text-ink">
              {c("favorites.title")}
            </h2>
            <div className="mt-5 flex items-center gap-5">
              <EmptyFavorites className="w-24 shrink-0" />
              <div className="min-w-0 flex-1">
                <Stat label={c("favorites.count")} value={ready ? favCount : dash} href="/favoriler" />
              </div>
            </div>
          </section>
          <section aria-labelledby="adres-title" className={card}>
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="adres-title" className="text-2xl text-ink">
                {c("addresses.title")}
              </h2>
              <ComingSoonBadge />
            </div>
            <p className="mt-2 text-sm text-ink-muted">{c("addresses.lead")}</p>
            <div className="mt-5 grid min-h-28 place-items-center rounded-xl border-2 border-dashed border-line-strong p-4 text-center text-sm text-ink-muted">
              {c("addresses.empty")}
            </div>
          </section>
        </div>

        {/* ------------------------------------------------ membership + PV */}
        <Panel id="uyelik" title={c("membership.title")} lead={c("membership.lead")}>
          <ul className="grid gap-4 sm:grid-cols-3">
            {["membership.b1", "membership.b2", "membership.b3"].map((k) => (
              <li key={k} className="flex items-start gap-3 rounded-xl bg-green-50 p-4 ring-1 ring-green-100">
                <Leaf size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-green-700" />
                <span className="text-sm text-ink">{c(k)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            {isPagePassive("/uye-ol") ? (
              <SoonAction label={c("signin.join")} />
            ) : (
              <Link href="/uye-ol" className={btnPrimary}>
                <UserPlus size={18} aria-hidden="true" />
                {c("signin.join")}
              </Link>
            )}
            {isPagePassive("/pv-nedir") ? (
              <SoonAction label={c("membership.pv")} />
            ) : (
              <Link href="/pv-nedir" className={btnGhost}>
                {c("membership.pv")}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
          </div>
        </Panel>

      </div>
    </div>
  );
}
