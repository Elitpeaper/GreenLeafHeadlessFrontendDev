"use client";

import Link from "@/lib/i18n/Link";
import { useSearchParams } from "next/navigation";
import { Avatar } from "@/components/account/Avatar";
import { btnGhost, btnPrimary, card, Notice } from "@/components/account/ui";
import { Money } from "@/components/product/Price";
import { useFavoritesHydration, useFavoritesStore } from "@/components/product/favorites";
import { ArrowRight, Camera, Leaf, MessageSquare, Package } from "@/components/ui/lucide";
import { CAMPAIGNS_ENABLED, FORUM_ENABLED } from "@/config/features";
import { useCart, useCartActions } from "@/lib/cart";
import { formatPv } from "@/lib/format";
import type { Session } from "@/lib/account/types";
import { useT } from "@/lib/ui-text/client";

function Tile({ href, label, value, note }: { href: string; label: string; value: string; note?: string }) {
  return (
    <Link href={href} className="relative block rounded-xl bg-cream-50 p-4 ring-1 ring-line transition-[box-shadow,background-color,translate] duration-250 hover:bg-surface hover:shadow-tile motion-safe:hover:-translate-y-0.5">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="mt-1 block text-3xl font-semibold tabular-nums text-ink">{value}</span>
      {note && <span className="mt-1 block text-xs text-ink-muted">{note}</span>}
      <ArrowRight size={18} aria-hidden="true" className="absolute right-4 top-4 text-green-700" />
    </Link>
  );
}

/** /hesap for a signed-in member: greeting, nudges, quick tiles (cart / favourites live on this device). */
export function Dashboard({ session }: { session: Session }) {
  const { t } = useT();
  const { member } = session;
  const welcome = useSearchParams().get("hos-geldin") === "1";
  useFavoritesHydration();
  const favReady = useFavoritesStore((s) => s.hydrated);
  const favCount = useFavoritesStore((s) => s.slugs.length);
  const cart = useCart();
  const { open } = useCartActions();

  return (
    <>
      {welcome && <Notice tone="success">{t("member.welcome")}</Notice>}
      <section aria-labelledby="dash-title" className="relative isolate overflow-hidden rounded-tile bg-gradient-forest-deep p-6 text-cream-100 shadow-long sm:p-8">
        <Leaf size={160} aria-hidden="true" className="absolute -bottom-8 -right-6 -z-10 rotate-12 text-cream-100/10" />
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={member.displayName} avatar={member.avatar} size={72} full />
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-eyebrow text-lime-200">{t(session.level === "greenleaf" ? "member.level.greenleaf" : "member.level.site")}</p>
            <h2 id="dash-title" className="mt-1 break-words text-3xl text-cream-50">
              {t("member.greeting", { ad: member.displayName })}
            </h2>
          </div>
        </div>
        {!member.avatar && (
          <Link href="/hesap/profil#fotograf" className="mt-5 inline-flex min-h-control items-center gap-2 rounded-pill bg-cream-50 px-5 font-medium text-forest-900 transition-colors duration-250 hover:bg-cream-100">
            <Camera size={18} />
            {t("member.nudge.avatar")}
          </Link>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Tile href="/hesap/siparisler" label={t("member.nav.siparisler")} value="0" note={t("member.orders.tileNote")} />
        <Tile href="/hesap/favoriler" label={t("member.nav.favoriler")} value={favReady ? String(favCount) : "–"} />
        <div className="relative rounded-xl bg-cream-50 p-4 ring-1 ring-line">
          <span className="text-sm text-ink-muted">{t("member.cart.title")}</span>
          <span className="mt-1 block text-3xl font-semibold tabular-nums text-ink">{cart.hydrated ? cart.count : "–"}</span>
          {cart.hydrated && cart.count > 0 && (
            <span className="mt-1 block text-xs text-ink-muted">
              <Money value={cart.memberTotal} /> · PV {formatPv(cart.pv)}
            </span>
          )}
          <button type="button" onClick={open} className="mt-3 text-sm font-medium text-green-700 underline">
            {t("member.cart.open")}
          </button>
        </div>
      </div>

      <div className={`${card} flex flex-wrap items-center gap-3`}>
        <p className="mr-auto max-w-xl text-ink-muted">{t("member.dash.shopLead")}</p>
        <Link href="/koleksiyon/turkiyede-satista" className={btnPrimary}>
          {t("member.dash.shop")}
        </Link>
        {FORUM_ENABLED && (
          <Link href="/forum" className={btnGhost}>
            <MessageSquare size={18} />
            {t("member.dash.forum")}
          </Link>
        )}
        {CAMPAIGNS_ENABLED && (
          <Link href="/hesap/kampanyalar" className={btnGhost}>
            <Package size={18} />
            {t("member.nav.kampanyalar")}
          </Link>
        )}
      </div>
    </>
  );
}
