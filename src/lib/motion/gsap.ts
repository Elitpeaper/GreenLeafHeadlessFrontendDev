/**
 * GSAP loaders (K-256). Client only, lazy chunks: never needed for first paint.
 *   const { gsap } = await loadGsapCore();                              // Lenis ticker, magnets
 *   const { gsap, SplitText } = await loadGsapSplit();                  // heading reveals (fx.ts)
 *   const st = await acquireScrollTrigger(); … st.release();            // pin / scrub scenes ONLY
 *
 * K-297: ScrollTrigger is leased, never kept. While enabled it runs an endless empty requestAnimationFrame loop
 * (`_rafBugFix`) plus a 250 ms sync interval: 13–27 % main-thread at 4x CPU with the mouse standing still. So it is
 * loaded only by a scene that really scrubs or pins, when that scene comes near the viewport, and the last release
 * kills every trigger and DISABLES the plugin (killAll alone keeps the rAF loop alive). The next acquire enables it.
 * Plugins are registered exactly once here. SplitText and DrawSVG ship free in gsap >= 3.13 (K-265 Penta stack).
 */
import type { gsap as GsapCore } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextType } from "gsap/SplitText";
import type { DrawSVGPlugin as DrawSVGType } from "gsap/DrawSVGPlugin";

type Gsap = typeof GsapCore;
type ST = typeof ScrollTriggerType;

export interface GsapCoreKit {
  gsap: Gsap;
}
export interface GsapSplitKit extends GsapCoreKit {
  SplitText: typeof SplitTextType;
}
export interface ScrollTriggerLease extends GsapCoreKit {
  ScrollTrigger: ST;
  DrawSVGPlugin: typeof DrawSVGType;
  /** Give the lease back. The last one kills all triggers and disables ScrollTrigger (no idle rAF). Idempotent. */
  release(): void;
}

/** a failed chunk load is not cached: the next caller retries */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let p: Promise<T> | null = null;
  return () =>
    (p ??= load().catch((e: unknown) => {
      p = null;
      throw e;
    }));
}

export const loadGsapCore = once(() => import("gsap").then((g) => ({ gsap: g.gsap })));

export const loadGsapSplit = once(() =>
  Promise.all([loadGsapCore(), import("gsap/SplitText")]).then(([k, s]) => {
    k.gsap.registerPlugin(s.SplitText);
    return { ...k, SplitText: s.SplitText } satisfies GsapSplitKit;
  }),
);

const loadScrollTrigger = once(() =>
  Promise.all([loadGsapCore(), import("gsap/ScrollTrigger"), import("gsap/DrawSVGPlugin")]).then(([k, s, d]) => {
    k.gsap.registerPlugin(s.ScrollTrigger, d.DrawSVGPlugin); // register() enables ScrollTrigger
    stEnabled = true;
    return { gsap: k.gsap, ScrollTrigger: s.ScrollTrigger, DrawSVGPlugin: d.DrawSVGPlugin };
  }),
);

let leases = 0;
let stEnabled = false;
let stLoaded: ST | null = null;

export async function acquireScrollTrigger(): Promise<ScrollTriggerLease> {
  leases++; // counted before the await: a release racing the load still balances
  let kit: Awaited<ReturnType<typeof loadScrollTrigger>>;
  try {
    kit = await loadScrollTrigger();
  } catch (e) {
    leases--;
    throw e;
  }
  stLoaded = kit.ScrollTrigger;
  if (leases > 0 && !stEnabled) {
    kit.ScrollTrigger.enable();
    stEnabled = true;
  }
  let held = true;
  return {
    ...kit,
    release() {
      if (!held) return;
      held = false;
      if (--leases > 0) return;
      leases = 0;
      kit.ScrollTrigger.killAll(); // nothing owns a trigger any more
      kit.ScrollTrigger.disable(); // stops the _rafBugFix loop, the sync interval and its listeners
      stEnabled = false;
    },
  };
}

/** Lenis scroll hook: keeps ScrollTrigger in step while a lease is held; a no-op (no chunk) otherwise. */
export function scrollTriggerUpdate(): void {
  if (stEnabled && leases > 0) stLoaded?.update();
}
