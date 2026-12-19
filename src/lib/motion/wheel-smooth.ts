/**
 * Home page wheel smoothing (K-392) with SmoothScroll.js (smoothscroll-for-websites, MIT for websites). Lenis stays
 * off (K-335).
 *
 * The library does not take over scrolling: it turns each wheel notch into a short eased series of native
 * window.scrollBy calls, so position: sticky, ScrollTrigger scrub and anchors keep working unchanged.
 *
 * The library registers window-level wheel/keydown listeners the moment its module runs and cannot re-register after
 * destroy(). So it is imported once (lazily) and gated instead: a document-level bubble listener stops wheel/keydown
 * from reaching window while the gate is closed (other pages, locked page). Element and document listeners still fire.
 *
 * Active only when: on the home page (HomeSmoothScroll mounted), html[data-motion="on"], fine hover pointer,
 * Chromium (the library itself skips Firefox and mobile; Safari is skipped here).
 */

/** Glide settings (K-392). */
export const WHEEL_SMOOTH_OPTIONS = {
  animationTime: 1000,
  stepSize: 100,
  accelerationDelta: 100,
  accelerationMax: 2,
} as const;

let loaded: Promise<void> | null = null;
let active = 0;

function eligible(): boolean {
  const nav = navigator;
  const isSafari = /apple/i.test(nav.vendor) && !/crios|fxios|Opera|OPT\//i.test(nav.userAgent);
  return (
    !isSafari &&
    document.documentElement.dataset.motion === "on" &&
    matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function locked(): boolean {
  const over = (el: Element) => /hidden|clip/.test(getComputedStyle(el).overflowY);
  if (over(document.documentElement) || over(document.body)) return true; // cart, mobile nav, modal layer (K-293)
  if (document.querySelector('#header-accent [data-state="open"]')) return true; // mega menu
  return false;
}

/** Closed gate: keep the event away from the library's window listener; native scrolling is untouched. */
function gate(e: Event) {
  if (active > 0 && eligible() && !locked()) return;
  e.stopPropagation();
}

function load(): Promise<void> {
  if (!loaded) {
    // Gate first, so the library's listeners (added when its module runs) are covered from the start.
    document.addEventListener("wheel", gate, { passive: true });
    document.addEventListener("keydown", gate);
    loaded = import("smoothscroll-for-websites").then((m) => {
      const SmoothScroll = (m as { default?: (o: object) => void }).default ?? (m as unknown as (o: object) => void);
      SmoothScroll(WHEEL_SMOOTH_OPTIONS);
    });
  }
  return loaded;
}

/** Called by HomeSmoothScroll on mount; returns the release for unmount. */
export function startWheelSmooth(): () => void {
  active++;
  if (eligible()) void load();
  return () => {
    active = Math.max(0, active - 1);
  };
}
