/**
 * Smooth scroll (K-183, K-256): Lenis driven by gsap.ticker. Client only, started by the MotionRuntime. Lenis + GSAP
 * core are lazy chunks (never on the critical path). K-297: Lenis never loads ScrollTrigger; while a pin/scrub scene
 * holds a ScrollTrigger lease, scroll events are forwarded to it (scrollTriggerUpdate, a no-op otherwise).
 *
 * Active when html[data-motion="on"] (the default since K-264, whatever the OS setting) AND a fine hover pointer
 * (mouse/trackpad), at every viewport width. Touch, the visitor's "Hareketi azalt" choice and ?motion=off keep native scrolling. Re-evaluated live when either condition changes.
 * Lenis is stopped while the page is locked: html/body overflow hidden (cart drawer, mobile nav), an open modal
 * <dialog>, or the open mega menu. Inner scroll boxes stay native (allowNestedScroll + [data-scroll-native]).
 * K-304: product pages (NATIVE_ROUTES) always scroll natively. Same-page anchor links glide, then move focus like native navigation. Spec: docs/tasarim/hareket.md §26.
 */
import { stripLocale } from "@/lib/i18n/config";
import type Lenis from "lenis";
import { loadGsapCore, scrollTriggerUpdate } from "./gsap";

const NATIVE = "[data-scroll-native],dialog,[role='dialog'],[role='listbox'],select,textarea";

/**
 * K-304: product pages scroll natively (a slow glide hurts browsing a grid or a product page): all products, product
 * detail, category, collection, search and favourites. Checked per wheel event (Lenis `prevent`) and per anchor click,
 * so client-side navigation needs no extra wiring.
 */
const NATIVE_ROUTES = /^\/(urunler|urun|kategori|koleksiyon|arama|favoriler)(\/|$)/;
export const nativeScrollRoute = () => NATIVE_ROUTES.test(stripLocale(location.pathname));

/**
 * K-335: Lenis is switched off site-wide (native scrolling everywhere) while the JS is audited for performance.
 * Set to true to bring the glide back; nothing else changes (the lenis chunk is never imported while false).
 */
export const SMOOTH_SCROLL_ENABLED = false;

/** Seconds per wheel glide (K-281). */
export const LENIS_DURATION = 1.5;

let lenis: Lenis | null = null;
/** The page's Lenis instance (null on touch / reduced / off, or before the lazy chunk arrived). */
export function getLenis(): Lenis | null {
  return lenis;
}

/** scroll-margin-top of the target, else the sticky header height + 16 px. */
export function anchorOffset(el: Element): number {
  const sm = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (sm > 0) return sm;
  const sticky = document.querySelector<HTMLElement>("#header-accent");
  const h = sticky && getComputedStyle(sticky).position === "sticky" ? sticky.getBoundingClientRect().height : 0;
  return h + 16;
}

function locked(): boolean {
  const d = document;
  const over = (el: Element) => /hidden|clip/.test(getComputedStyle(el).overflowY);
  if (over(d.documentElement) || over(d.body)) return true;
  if (d.querySelector('#header-accent [data-state="open"]')) return true; // mega menu
  try {
    return !!d.querySelector("dialog:modal");
  } catch {
    return !!d.querySelector("dialog[open]");
  }
}

export function startSmoothScroll(): () => void {
  if (!SMOOTH_SCROLL_ENABLED) return () => {};
  const root = document.documentElement;
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let alive = true;
  let creating = false;
  let teardown: (() => void) | null = null;

  const lockSync = () => {
    if (!lenis) return;
    if (locked()) lenis.stop();
    else lenis.start();
  };

  const onClick = (e: MouseEvent) => {
    if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (locked() || nativeScrollRoute()) return; // Lenis is stopped (drawer/dialog/mega menu): leave the anchor to the browser
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href*='#']");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || url.hash.length < 2) return;
    const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
    lenis.scrollTo(el.getBoundingClientRect().top + scrollY - anchorOffset(el), {
      onComplete: () => {
        if (!el.matches("a[href],button,input,select,textarea,[tabindex]")) {
          el.setAttribute("tabindex", "-1");
          el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
        }
        el.focus({ preventScroll: true });
      },
    });
  };

  const create = async () => {
    creating = true;
    let mods: [typeof import("lenis"), Awaited<ReturnType<typeof loadGsapCore>>];
    try {
      mods = await Promise.all([import("lenis"), loadGsapCore()]);
    } catch {
      return; // chunk failed (offline, deploy swap): stay on native scrolling; the next sync() retries
    } finally {
      creating = false;
    }
    const [{ default: LenisCtor }, { gsap }] = mods;
    if (!alive || lenis || !wanted()) return;
    // Duration-based glide (K-281) with Lenis' default expo-out easing.
    const l = new LenisCtor({
      duration: LENIS_DURATION,
      allowNestedScroll: true,
      respectReducedMotion: false, // K-264: the site tier (html[data-motion]) decides, not the OS setting
      stopInertiaOnNavigate: true,
      prevent: (node) => nativeScrollRoute() || node.matches(NATIVE),
    });
    // K-297: the Lenis tick sleeps when nothing glides. A ticker callback every frame kept the main thread ~20 % busy at
    // 4x CPU with the page standing still. Every glide (wheel, anchor, motionScrollTo) goes through l.scrollTo — also
    // Lenis' own wheel handler — so wrapping it is the only wake-up needed; native scroll events never need the tick.
    let awake = false;
    let still = 0;
    const tick = (t: number) => {
      l.raf(t * 1000);
      if (l.isScrolling === "smooth") still = 0;
      else if (++still > 10) {
        awake = false;
        gsap.ticker.remove(tick);
      }
    };
    const wake = () => {
      still = 0;
      if (awake) return;
      awake = true;
      l.time = 0; // first frame after a sleep advances by 0 ms, not by the whole sleep
      // P-10: prioritized tick: Lenis scrolls before the GSAP tweens of the same frame write styles (no forced recalc)
      gsap.ticker.add(tick, false, true);
    };
    const scrollTo = l.scrollTo.bind(l);
    l.scrollTo = ((...args: Parameters<Lenis["scrollTo"]>) => {
      wake();
      return scrollTo(...args);
    }) as Lenis["scrollTo"];
    l.on("scroll", scrollTriggerUpdate);
    wake();
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", onClick);
    lenis = l;
    lockSync();
    teardown = () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP default again: other tweens keep lag smoothing once Lenis is gone
      document.removeEventListener("click", onClick);
      l.destroy();
      if (lenis === l) lenis = null;
      teardown = null;
    };
  };

  const wanted = () => alive && root.dataset.motion === "on" && fine.matches;
  const sync = () => {
    if (wanted()) {
      if (!lenis && !creating) void create();
      else lockSync();
    } else teardown?.();
  };

  // html/body style (drawer, mobile nav), data-motion tier; dialogs and the mega menu (open / data-state)
  const moRoot = new MutationObserver(sync);
  moRoot.observe(root, { attributes: true, attributeFilter: ["style", "data-motion"] }); // not "class": Lenis toggles its own classes there
  moRoot.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });
  const moUi = new MutationObserver(lockSync);
  moUi.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["open", "data-state"] });
  fine.addEventListener("change", sync);
  sync();

  return () => {
    alive = false;
    moRoot.disconnect();
    moUi.disconnect();
    fine.removeEventListener("change", sync);
    teardown?.();
  };
}
