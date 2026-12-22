/**
 * Site-wide GSAP scenes. Client only, started by the runtime in
 * the full tier (html[data-motion="on"]) and reverted when the visitor picks "Hareketi azalt".
 *
 *  1. SplitText headings   main h2 (and [data-split]) below the fold: lines rise from a mask, y 90 -> 0, stagger .12.
 *                          Triggered by an IntersectionObserver (no ScrollTrigger).
 *  2. smart header         retired; only a stale html[data-header-hidden] is cleared on stop.
 *  3. scroll-top ring      pure CSS scroll-driven animation (motion.css), no JS.
 *  4. header band parallax [data-listing-hero] / [data-page-hero] photo scales 1 -> 1.1, scene drifts (scrub)
 *  5. scroll SVG           [data-scroll-svg] draw (DrawSVG scrub) / parallax (y scrub + cursor lean) / view (IO) / near
 *  6. card tilt + glare    removed here; the tilt is vanilla-tilt in card-tilt.ts, glare stays off
 *  7. magnetic CTAs        [data-magnetic] + large pill CTAs follow the cursor (max 10 px), elastic return
 *
 * ScrollTrigger runs an idle rAF loop for as long as it is enabled. Only the scrub scenes (4, 5 draw/parallax)
 * need it, so each is wired while it is within half a viewport of the screen and unwired when it leaves; the ScrollTrigger
 * lease (gsap.ts) is held only while at least one is wired. Pages without such an element never load ScrollTrigger.
 * Everything hidden by a scene is hidden by this file only after GSAP has loaded, and only below the fold (LCP/CLS 0).
 */
import type { gsap } from "gsap";
import { acquireScrollTrigger, loadGsapSplit, type GsapSplitKit, type ScrollTriggerLease } from "./gsap";

type Cleanup = () => void;

const SPLIT_SKIP =
  "[data-no-split],[data-motion],[data-pin-stage],[data-stage-list],nav,dialog,[role='dialog'],aside,[hidden],[role='tabpanel'],[data-product-card],form";
const MAGNET =
  "[data-magnetic], a[class*='rounded-pill'][class*='min-h-control-lg'], button[class*='rounded-pill'][class*='min-h-control-lg'], [data-motion~='cta-member']";
const BANDS = "[data-listing-hero], [data-page-hero]";
const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const modesOf = (host: HTMLElement) => {
  const modes = (host.dataset.scrollSvg ?? "draw").split(/\s+/);
  return (m: string) => modes.includes(m) || (modes.includes("both") && (m === "draw" || m === "parallax"));
};

export interface FxController {
  /** New DOM (client navigation, conditional UI): wire headings, bands, SVGs inside it; drop what left the page. */
  scan(node: ParentNode): void;
  stop(): void;
}

export function startFx(): FxController {
  const doc = document;
  const root = doc.documentElement;
  const cleanups: Cleanup[] = [];
  let kit: GsapSplitKit | null = null;
  let ctx: gsap.Context | null = null; // heading tweens + cursor tweens made here, reverted at once on stop
  let stopped = false;
  const waiting = new Set<HTMLElement>();
  const wired = new WeakSet<Element>();

  // Same rule as runtime.ts: an element is touched only once React owns it, otherwise React reports a hydration mismatch
  // (a Suspense boundary can hydrate after the runtime has started). Skipped ones are retried; after 10 s all are ready.
  const t0 = performance.now();
  let retryTimer = 0;
  const owned = (el: Element) => {
    if (performance.now() - t0 > 10000 || Object.keys(el).some((k) => k.startsWith("__reactFiber$"))) return true;
    if (!retryTimer && !stopped)
      retryTimer = window.setTimeout(() => {
        retryTimer = 0;
        if (stopped) return;
        markHeadings(doc);
        if (kit) scanInto(doc);
      }, 300);
    return false;
  };

  // ------------------------------------------------------------ 1. headings: pre-mark (sync) so nothing flashes
  const main = () => doc.getElementById("icerik") ?? doc.querySelector("main");
  const markHeadings = (node: ParentNode) => {
    const m = main();
    if (!m) return;
    node.querySelectorAll<HTMLElement>("h2, [data-split]").forEach((h) => {
      if (wired.has(h) || !m.contains(h) || !h.textContent?.trim()) return;
      const skip = h.closest(SPLIT_SKIP);
      if (skip && m.contains(skip)) return; // html[data-motion] itself is not a reason to skip
      if (!kit && performance.now() - t0 > 3500) return; // GSAP is slow or failed: failSafe (4 s) would miss a later mark
      if (!owned(h)) return;
      if (h.getBoundingClientRect().top < innerHeight) return; // above the fold: never hidden (LCP)
      wired.add(h);
      h.setAttribute("data-split-wait", "");
      waiting.add(h);
    });
  };
  const releaseAll = () => {
    waiting.forEach((h) => h.removeAttribute("data-split-wait"));
    waiting.clear();
  };

  // "top 88%" of the old ScrollTrigger = the heading's top crosses 12 % above the viewport bottom
  const headIo = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        headIo.unobserve(e.target);
        playHeading(e.target as HTMLElement);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  function playHeading(h: HTMLElement) {
    waiting.delete(h);
    if (!h.isConnected || !kit || !ctx) return h.removeAttribute("data-split-wait");
    const { gsap, SplitText } = kit;
    ctx.add(() => {
      const split = SplitText.create(h, { type: "lines", mask: "lines", linesClass: "split-line", aria: "auto" });
      h.removeAttribute("data-split-wait");
      gsap.from(split.lines, {
        y: 90,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        onComplete: () => split.revert(), // React owns the text again
      });
    });
  }

  // ------------------------------------------------------------ 4/5. scrub scenes: wired only while near the viewport
  const near = new Set<HTMLElement>();
  const scrubCtx = new Map<HTMLElement, gsap.Context>();
  let lease: ScrollTriggerLease | null = null;
  let leasing: Promise<ScrollTriggerLease> | null = null;
  const getLease = (): Promise<ScrollTriggerLease> =>
    lease
      ? Promise.resolve(lease)
      : (leasing ??= acquireScrollTrigger().then(
          (l) => {
            leasing = null;
            if (stopped || !near.size) {
              l.release();
              throw new Error("idle");
            }
            lease = l;
            return l;
          },
          (e: unknown) => {
            leasing = null;
            throw e;
          },
        ));

  function wireScrub(el: HTMLElement, l: ScrollTriggerLease) {
    const { gsap } = l;
    if (el.matches(BANDS)) {
      const st = { trigger: el, start: "top top", end: "bottom top", scrub: true };
      const img = el.querySelector("img");
      if (img) gsap.fromTo(img, { scale: 1 }, { scale: 1.1, ease: "none", scrollTrigger: st });
      const scene = el.querySelector("svg[data-svg-interact]");
      if (scene && !img) gsap.fromTo(scene, { y: 0 }, { y: 60, ease: "none", scrollTrigger: st });
      return;
    }
    const has = modesOf(el);
    if (has("draw")) {
      const shapes = Array.from(el.querySelectorAll<SVGGeometryElement>("path,line,polyline,polygon,circle,ellipse,rect")).filter((s) => {
        const cs = getComputedStyle(s);
        return cs.stroke !== "none" && parseFloat(cs.strokeWidth) > 0;
      });
      if (shapes.length) {
        gsap.fromTo(
          shapes,
          { drawSVG: "0%" },
          { drawSVG: "100%", ease: "none", stagger: 0.04, scrollTrigger: { trigger: el, start: "top 92%", end: "center 40%", scrub: 1 } },
        );
      }
    }
    if (has("parallax")) {
      gsap.fromTo(el, { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } });
    }
    if (has("drift")) {
      // sideways drift with a slight turn; data-drift="-1" runs the other way, so neighbouring lines cross
      const dir = Number(el.dataset.drift) < 0 ? -1 : 1;
      gsap.fromTo(
        el,
        { x: -80 * dir, rotate: -3 * dir },
        { x: 80 * dir, rotate: 3 * dir, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } },
      );
    }
  }

  /** Unwires what left (view or page), releases ScrollTrigger when nothing is wired, wires what came near. */
  function syncScrub() {
    for (const el of near) if (!el.isConnected) near.delete(el);
    for (const [el, c] of scrubCtx) {
      if (near.has(el) && el.isConnected) continue;
      c.revert();
      scrubCtx.delete(el);
    }
    if (!near.size) {
      lease?.release(); // last lease: killAll + disable -> no idle rAF
      lease = null;
      return;
    }
    getLease()
      .then((l) => {
        if (stopped || l !== lease) return;
        // Each new ScrollTrigger measures itself. A global refresh() here re-measured every trigger, the pin included, in
        // the middle of a scroll: a 100-130 ms freeze at 4x CPU.
        for (const el of near) {
          if (!scrubCtx.has(el)) scrubCtx.set(el, l.gsap.context(() => wireScrub(el, l)));
        }
      })
      .catch(() => {}); // chunk failed or nothing left to wire: the scenes simply stay static
  }
  const scrubIo = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting && el.isConnected) near.add(el);
        else near.delete(el);
      }
      syncScrub();
    },
    { rootMargin: "50% 0px" },
  );
  const scrubbed = new Set<HTMLElement>(); // observed by scrubIo (pruned when they leave the page)

  // ------------------------------------------------------------ 5. scroll SVG: the parts that need no ScrollTrigger
  const leaners: { host: HTMLElement; lx: (v: number) => void; ly: (v: number) => void }[] = [];
  const nears: HTMLElement[] = []; // cursor proximity (≤ 240 px) wakes the illustration's own behaviour
  const NEAR = 240;
  const viewIo = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        viewIo.unobserve(e.target);
        e.target.querySelectorAll("svg[data-svg-interact]").forEach((sv) => sv.setAttribute("data-svg-hot", ""));
      }
    },
    { rootMargin: "0px 0px -20% 0px" }, // "top 80%"
  );
  function wireSvg(host: HTMLElement) {
    const has = modesOf(host);
    if (has("view")) viewIo.observe(host);
    if (has("near")) nears.push(host);
    if (has("parallax") && kit && ctx) {
      const inner = host.firstElementChild as HTMLElement | null;
      if (inner) {
        const { gsap } = kit;
        ctx.add(() => {
          const lx = gsap.quickTo(inner, "x", { duration: 1.2, ease: "power3.out" });
          const ly = gsap.quickTo(inner, "y", { duration: 1.2, ease: "power3.out" });
          leaners.push({ host, lx, ly });
        });
      }
    }
    if (has("draw") || has("parallax") || has("drift")) observeScrub(host);
  }
  function observeScrub(el: HTMLElement) {
    scrubbed.add(el);
    scrubIo.observe(el);
  }

  function scanInto(node: ParentNode) {
    // drop hosts of the previous page: the pointermove gate sees an empty list where nothing needs the cursor, and the
    // scrub scenes of a page that is gone give their ScrollTrigger lease back
    for (let i = nears.length; i--; ) if (!nears[i]?.isConnected) nears.splice(i, 1);
    for (let i = leaners.length; i--; ) if (!leaners[i]?.host.isConnected) leaners.splice(i, 1);
    let gone = false;
    for (const el of scrubbed) {
      if (el.isConnected) continue;
      scrubbed.delete(el);
      scrubIo.unobserve(el);
      near.delete(el);
      gone = true;
    }
    if (gone) syncScrub();
    node.querySelectorAll<HTMLElement>("[data-split-wait]").forEach((h) => {
      if (!h.hasAttribute("data-split-wired")) {
        h.setAttribute("data-split-wired", "");
        headIo.observe(h);
      }
    });
    node.querySelectorAll<HTMLElement>(BANDS).forEach((b) => {
      if (wired.has(b) || !owned(b)) return;
      wired.add(b);
      observeScrub(b);
    });
    node.querySelectorAll<HTMLElement>("[data-scroll-svg]").forEach((s) => {
      if (wired.has(s) || !owned(s)) return;
      wired.add(s);
      wireSvg(s);
    });
  }

  // ------------------------------------------------------------ 2. smart header: retired
  const header = () => doc.querySelector<HTMLElement>("[data-smart-header]") ?? doc.getElementById("header-accent");

  // ------------------------------------------------------------ geometry cache: no layout reads per pointermove
  let geoGen = 0;
  const bumpGeo = () => void geoGen++;
  type Cached = { gen: number; r: DOMRect; pull?: [number, number] };
  const rects = new WeakMap<Element, Cached>();
  const rectOf = (el: Element): DOMRect => {
    const c = rects.get(el);
    if (c && c.gen === geoGen) return c.r;
    const r = el.getBoundingClientRect();
    // GSAP's own cached x/y (no DOM read): lets magnets measure from their resting position
    const pull: [number, number] | undefined =
      kit && el.hasAttribute("data-fx-magnet") ? [Number(kit.gsap.getProperty(el, "x")) || 0, Number(kit.gsap.getProperty(el, "y")) || 0] : undefined;
    rects.set(el, { gen: geoGen, r, pull });
    return r;
  };

  // ------------------------------------------------------------ 7. pointer: magnets, SVG lean
  type Magnet = { rx: (v: number) => void; ry: (v: number) => void };
  const magnets = new WeakMap<HTMLElement, Magnet>();
  let magnet: HTMLElement | null = null;
  const magnetOf = (el: HTMLElement): Magnet => {
    let m = magnets.get(el);
    if (!m) {
      const { gsap } = kit!;
      el.setAttribute("data-fx-magnet", "");
      m = { rx: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" }), ry: gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" }) };
      magnets.set(el, m);
    }
    return m;
  };
  const releaseMagnet = () => {
    if (!magnet || !kit) return;
    kit.gsap.to(magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true });
    magnets.delete(magnet); // quickTo tweens were overwritten: rebuild on next enter
    magnet = null;
  };
  type NearSvgs = { all: SVGSVGElement[]; para: SVGSVGElement[]; near: boolean };
  const nearSvgs = new WeakMap<HTMLElement, NearSvgs>();
  const svgsOfNear = (host: HTMLElement): NearSvgs => {
    let s = nearSvgs.get(host);
    if (!s) {
      const all = Array.from(host.querySelectorAll<SVGSVGElement>("svg[data-svg-interact]"));
      s = { all, para: all.filter((sv) => /(^|\s)parallax(\s|$)/.test(sv.getAttribute("data-svg-interact") ?? "")), near: false };
      nearSvgs.set(host, s);
    }
    return s;
  };

  // pointermove is coalesced to one frame (rAF): reads (cached rects) first, then writes
  let moveEv: PointerEvent | null = null;
  let moveRaf = 0;
  const onMove = (e: PointerEvent) => {
    if (!kit || e.pointerType !== "mouse") return;
    // no frame is scheduled when the move has nothing to drive (card tilt is vanilla-tilt's own listener)
    const tg = e.target as Element;
    if (!magnet && !nears.length && !leaners.length && !tg.closest?.(MAGNET)) return;
    moveEv = e;
    if (!moveRaf) moveRaf = requestAnimationFrame(applyMove);
  };
  const applyMove = () => {
    moveRaf = 0;
    const e = moveEv;
    if (!kit || !e) return;
    const target = e.target as Element;
    const mEl = target.closest?.<HTMLElement>(MAGNET) ?? null;
    if (mEl !== magnet) releaseMagnet();
    const usable = mEl && !mEl.matches(":disabled,[aria-disabled='true']") && !mEl.closest("[data-product-card],dialog");
    if (usable && mEl) {
      magnet = mEl;
      const r = rectOf(mEl);
      const m = magnetOf(mEl);
      const [ox, oy] = rects.get(mEl)?.pull ?? [0, 0];
      const dx = e.clientX - (r.left - ox + r.width / 2);
      const dy = e.clientY - (r.top - oy + r.height / 2);
      m.rx(Math.max(-10, Math.min(10, dx * 0.3)));
      m.ry(Math.max(-8, Math.min(8, dy * 0.4)));
    }
    for (const host of nears) {
      if (!host.isConnected) continue;
      const r = rectOf(host);
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      const isNear = Math.hypot(dx, dy) <= NEAR;
      const svgs = svgsOfNear(host);
      if (isNear !== svgs.near) {
        svgs.near = isNear;
        svgs.all.forEach((sv) => sv.toggleAttribute("data-svg-hot", isNear));
      }
      if (isNear && svgs.para.length) {
        const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 || 1))).toFixed(3);
        const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 || 1))).toFixed(3);
        for (const sv of svgs.para) {
          sv.style.setProperty("--svg-px", nx);
          sv.style.setProperty("--svg-py", ny);
        }
      }
    }
    if (leaners.length) {
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = (e.clientY / innerHeight) * 2 - 1;
      for (const l of leaners) {
        if (!l.host.isConnected) continue;
        l.lx(nx * 18);
        l.ly(ny * 12);
      }
    }
  };
  const onLeaveDoc = (e: PointerEvent) => {
    if (!e.relatedTarget) releaseMagnet();
  };

  // ------------------------------------------------------------ start
  markHeadings(doc);
  const failSafe = window.setTimeout(() => !kit && releaseAll(), 4000); // chunk slow/failed: never leave headings hidden
  loadGsapSplit()
    .then((k) => {
      if (stopped) return;
      kit = k;
      const { gsap } = k;
      ctx = gsap.context(() => {});
      scanInto(doc);
      window.addEventListener("scroll", bumpGeo, { passive: true });
      window.addEventListener("resize", bumpGeo, { passive: true });
      if (fine()) {
        doc.addEventListener("pointermove", onMove, { passive: true });
        doc.addEventListener("pointerout", onLeaveDoc, { passive: true });
      }
      cleanups.push(() => {
        window.removeEventListener("scroll", bumpGeo);
        window.removeEventListener("resize", bumpGeo);
        cancelAnimationFrame(moveRaf);
        doc.removeEventListener("pointermove", onMove);
        doc.removeEventListener("pointerout", onLeaveDoc);
        const h = header();
        if (h && root.hasAttribute("data-header-hidden")) gsap.set(h, { clearProps: "transform" });
        root.removeAttribute("data-header-hidden");
        ctx?.revert(); // only this module's tweens (PinStage / Lenis own theirs)
        ctx = null;
        doc.querySelectorAll<HTMLElement>("[data-fx-magnet], [data-scroll-svg] > *").forEach((el) => {
          gsap.killTweensOf(el);
          gsap.set(el, { clearProps: "transform" });
          el.removeAttribute("data-fx-magnet");
        });
        doc.querySelectorAll("[data-split-wired]").forEach((el) => el.removeAttribute("data-split-wired"));
      });
    })
    .catch(releaseAll);

  return {
    scan(node) {
      if (stopped) return;
      markHeadings(node);
      if (kit) scanInto(node);
    },
    stop() {
      stopped = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(failSafe);
      headIo.disconnect();
      viewIo.disconnect();
      scrubIo.disconnect();
      near.clear();
      scrubbed.clear();
      syncScrub(); // reverts every scrub scene and gives the ScrollTrigger lease back
      releaseAll();
      cleanups.forEach((c) => c());
    },
  };
}
