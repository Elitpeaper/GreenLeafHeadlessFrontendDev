"use client";

/**
 * Header icon group (header.md §2.4): account panel (K-017), favourites (count), cart (count, opens drawer).
 * 48px targets; text labels under icons ≥ 1280px; counts are part of the accessible name and announced politely.
 */
import Link from "@/lib/i18n/Link";
import { useEffect, useId, useRef, useState } from "react";
import { useFavoritesCount, useFavoritesHydration } from "@/components/product/favorites";
import { Heart, LogOut, ShoppingBag, User, UserPlus } from "@/components/ui/lucide";
import { ACCOUNT_ENABLED, FORUM_ENABLED } from "@/config/features";
import { isPagePassive } from "@/config/page-status";
import { clearHint, useSessionHint } from "@/lib/account/session-hint";
import { useCartActions, useCartCount } from "@/lib/cart";
import { useT } from "@/lib/ui-text/client";
import { SoonPill } from "./SiteNavRow";

const iconBtn =
  "relative inline-flex min-h-12 min-w-12 flex-col items-center justify-center rounded-md px-1.5 text-ink transition-[color,background-color,border-color,box-shadow,text-decoration-color] duration-250 hover:bg-surface-muted";

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      data-motion="count-pop"
      key={count}
      className="absolute right-0 top-0.5 grid h-[22px] min-w-[22px] place-items-center rounded-pill bg-green-700 px-1 text-xs font-semibold leading-none text-white ring-2 ring-surface"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function CartButton() {
  const { t, tc } = useT();
  const count = useCartCount();
  const { open } = useCartActions();
  return (
    <button type="button" onClick={open} aria-haspopup="dialog" aria-label={tc("header.cart.aria", count)} className={iconBtn}>
      <ShoppingBag size={24} />
      <span aria-hidden="true" className="hidden text-xs xl:block">
        {t("header.cart.label")}
      </span>
      <CountBadge count={count} />
    </button>
  );
}

export function FavoritesLink() {
  const { t } = useT();
  useFavoritesHydration();
  const count = useFavoritesCount();
  return (
    <Link href="/favoriler" aria-label={t("header.favorites.aria", { count })} className={`${iconBtn} max-lg:hidden`}>
      <Heart size={24} />
      <span aria-hidden="true" className="hidden text-xs xl:block">
        {t("header.favorites.label")}
      </span>
      <CountBadge count={count} />
    </Link>
  );
}

/** Sign-out without loading the adapter into the first load: clearing the session pointer is enough locally; the adapter is only
 *  imported when the visitor actually signs out (so a backend adapter can revoke its token). */
async function signOut() {
  try {
    const { account } = await import("@/lib/account");
    await account.signOut();
  } catch {
    clearHint();
  }
}

export function AccountMenu() {
  const { t } = useT();
  const hint = useSessionHint();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const row =
    "flex min-h-control items-center gap-2 rounded-md px-3 font-medium text-ink transition-colors duration-250 hover:bg-green-50 hover:text-green-800";
  const signedIn = ACCOUNT_ENABLED && hint;

  return (
    <div ref={ref} className="relative max-lg:hidden">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={iconBtn}>
        {signedIn && hint.avatarThumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hint.avatarThumb} alt="" width={28} height={28} className="size-7 rounded-full object-cover ring-2 ring-green-700" />
        ) : signedIn ? (
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-green-700 text-sm font-semibold text-white">
            {[...hint.displayName][0]?.toLocaleUpperCase() ?? "?"}
          </span>
        ) : (
          <User size={24} />
        )}
        <span className="hidden text-xs xl:block">{t("header.account")}</span>
        <span className="sr-only xl:hidden">{t("header.account")}</span>
      </button>
      {open && (
        <div id={id} data-motion="popover" className="absolute right-0 top-full z-(--z-overlay) mt-2 w-72 rounded-lg bg-surface p-4 shadow-overlay ring-1 ring-line">
          {signedIn ? (
            <>
              <p className="mb-2 truncate px-1 text-sm text-ink-muted">{t("header.account.hello", { ad: hint.displayName })}</p>
              <Link href="/hesap" onClick={() => setOpen(false)} className={`${row} ring-1 ring-line`}>
                <User size={20} className="text-green-700" />
                {t("header.account.page")}
              </Link>
              <Link href="/hesap/profil" onClick={() => setOpen(false)} className={`${row} mt-1`}>
                {t("header.account.profile")}
              </Link>
              {FORUM_ENABLED && (
                <Link href="/forum" onClick={() => setOpen(false)} className={`${row}`}>
                  {t("header.account.forum")}
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
                className={`${row} mt-1 w-full border-t border-line pt-1 text-left`}
              >
                <LogOut size={20} className="text-green-700" />
                {t("header.account.signOut")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/hesap"
                onClick={() => setOpen(false)}
                className="mb-3 flex min-h-control items-center justify-between gap-2 rounded-md px-3 font-medium text-ink ring-1 ring-line transition-colors duration-250 hover:bg-green-50 hover:text-green-800"
              >
                <span className="inline-flex items-center gap-2">
                  <User size={20} className="text-green-700" />
                  {t("header.account.page")}
                </span>
                <span aria-hidden="true">→</span>
              </Link>
              <p className="text-sm text-ink-muted">{t("header.account.note")}</p>
              {ACCOUNT_ENABLED && (
                <Link
                  href="/giris"
                  onClick={() => setOpen(false)}
                  className="mt-3 flex min-h-control items-center justify-center rounded-pill font-medium text-green-800 ring-1 ring-line-strong transition-colors duration-250 hover:bg-green-50"
                >
                  {t("header.account.signIn")}
                </Link>
              )}
              {isPagePassive("/uye-ol") ? (
                <span className="mt-2 flex min-h-control items-center justify-center gap-2 rounded-pill bg-surface-muted font-medium text-ink-muted ring-1 ring-inset ring-line">
                  <UserPlus size={20} />
                  {t("header.account.membership")}
                  <SoonPill />
                </span>
              ) : (
                <Link
                  href="/uye-ol"
                  onClick={() => setOpen(false)}
                  className="mt-2 flex min-h-control items-center justify-center gap-2 rounded-pill bg-green-700 font-medium text-white transition-[color,background-color,border-color,box-shadow,text-decoration-color] duration-250 hover:bg-green-800"
                >
                  <UserPlus size={20} />
                  {t("header.account.membership")}
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
