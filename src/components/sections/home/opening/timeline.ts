/**
 * The ONE opening-trailer timeline. Two players drive it:
 *  - pin:   ScrollTrigger scrub over the sticky stage (OpeningPin). S0–S2 already played as the CSS entrance on load
 *           (logo roll, full load only), so the scroll timeline starts from the resting S2 frame.
 *  - modal: played in time (≈ 21 s, OpeningModal), S0–S2 included.
 * transform / opacity / clip-path only. Every tween targets an element the CSS entrance does not animate (scene
 * groups, outer leaf wrappers, the logo's outer span), so CSS animations and GSAP never fight over one property.
 */
import type { gsap as GsapCore } from "gsap";

type Gsap = typeof GsapCore;
type Timeline = ReturnType<Gsap["timeline"]>;

export interface FilmOptions {
  /** true = include S0–S2 (modal). false = start from the resting S2 frame (pin). */
  full: boolean;
  /** Narrow screen: S6 shows the first 4 packshots only. */
  narrow: boolean;
  /** Called on every update with the trailer clock in seconds (timecode) and whether S7 is reached. */
  onUpdate?: (seconds: number, atEnd: boolean) => void;
}

export interface Film {
  tl: Timeline;
  /** Timeline time of each scene's key frame (focus -> scroll / seek). */
  marks: Record<"s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "end", number>;
}

/** Seconds of the S0–S2 opening that the CSS entrance replaces in pin mode (keeps the timecode continuous). */
export const INTRO_SECONDS = 4.8;

export function buildFilm(gsap: Gsap, root: HTMLElement, opts: FilmOptions): Film {
  const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
  const one = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
  const stage = one("[data-op-stage]")!;
  const scene = (n: string) => one(`[data-op-scene="${n}"]`);
  const s2 = scene("s2");
  const s3 = scene("s3");
  const s4 = scene("s4");
  const s5 = scene("s5");
  const s6 = scene("s6");
  const s7 = scene("s7");
  const leaves = q("[data-op-leaf]");
  const glow = one('[data-op="glow"]');
  const line = one('[data-op="line"]');
  const date = one('[data-op="date"]');
  const logo = one('[data-op="logo"]');
  const chars = q("[data-op-char]");
  const tagline = one('[data-op="tagline"]');
  const origin = one<SVGSVGElement>('[data-op="origin"]');
  const dest = one<SVGSVGElement>('[data-op="destination"]');
  const stats = q("[data-op-stat]");
  const flashes = q("[data-op-flash]");
  const frame = one('[data-op="frame"]');
  const portrait = one('[data-op="portrait"]');
  const nameLines = q("[data-op-line] > span");
  const ownerMeta = q('[data-op="owner-meta"]');
  const packs = q("[data-op-pack]").filter((p) => !opts.narrow || p.hasAttribute("data-op-mobile"));
  const kicker = one('[data-op="kicker"]');
  const word = one('[data-op="word"]');
  const bars = q("[data-op-bar]");
  const shade = one('[data-op="shade"]');

  const jungle = one('[data-op="jungle"]');
  const jungleImg = jungle?.querySelector<HTMLImageElement>("img") ?? null;
  const placed = (p: string) => packs.filter((el) => el.dataset.opPlace === p);
  const swingOf = (el: HTMLElement) => el.querySelector<HTMLElement>("[data-op-swing]");

  // photos inside the journey letters and the rainforest backdrop: attached now, not with the first HTML
  root.querySelectorAll<SVGImageElement>("image[data-href]").forEach((im) => {
    if (!im.getAttribute("href")) im.setAttribute("href", im.dataset.href!);
  });
  if (jungleImg && !jungleImg.getAttribute("src") && jungleImg.dataset.src) jungleImg.src = jungleImg.dataset.src;

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  const H = () => stage.clientHeight || window.innerHeight;
  const W = () => stage.clientWidth || window.innerWidth;

  // ---------------------------------------------------------------- S0–S2 (modal only; pin = CSS entrance)
  if (opts.full) {
    // start states render at once (fromTo below renders its "from" immediately too)
    gsap.set(chars, { opacity: 0, yPercent: 60 });
    // S0 black-out: the horizon draws, the date appears
    tl.fromTo(line, { opacity: 1, scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power2.inOut" }, 0.2);
    tl.fromTo(date, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8 }, 0.5);
    // S1 gathering: leaves fly in from beyond the frame, swirl through the centre, settle at the edges
    const sc = stage.getBoundingClientRect();
    const cx = sc.left + sc.width / 2;
    const cy = sc.top + sc.height / 2;
    const reach = Math.max(sc.width, sc.height) * 0.75;
    leaves.forEach((leaf, i) => {
      const svg = leaf.firstElementChild;
      if (!svg) return;
      const r = leaf.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const a = (i / leaves.length) * Math.PI * 2 + 0.4;
      const spin = (i % 2 ? 1 : -1) * (220 + i * 17);
      tl.fromTo(
        svg,
        { x: dx + Math.cos(a) * reach, y: dy + Math.sin(a) * reach, rotation: spin, scale: 0.7, opacity: 0 },
        {
          keyframes: [
            { x: dx * 0.9, y: dy * 0.9, rotation: spin / 3, scale: 0.45, opacity: 1, duration: 1.25, ease: "power2.in" },
            { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "power3.out" },
          ],
        },
        1.1 + i * 0.04,
      );
    });
    // light burst at the centre of the vortex
    tl.fromTo(glow, { opacity: 0, scale: 0.3 }, { opacity: 0.9, scale: 1.1, duration: 0.45, ease: "power2.out" }, 2.3);
    tl.to(glow, { opacity: 0, scale: 1.6, duration: 0.9, ease: "power1.in" }, 2.75);
    // S2 the logo is born: roll (1.5 turns over 1.5 x pi x its width, no slipping)
    const lw = logo?.getBoundingClientRect().width || 120;
    tl.fromTo(logo, { opacity: 0, x: -1.5 * Math.PI * lw, rotation: -540 }, { opacity: 1, x: 0, rotation: 0, duration: 1.1, ease: "power3.out" }, 2.4);
    tl.to(chars, { opacity: 1, yPercent: 0, duration: 0.6, stagger: 0.05 }, 3.1);
    tl.fromTo(tagline, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 3.8);
  }

  // ---------------------------------------------------------------- S3 journey
  const T = opts.full ? INTRO_SECONDS : 0.6; // pin: a short hold on the resting frame before the first cut
  tl.addLabel("s2", T - 0.6);
  tl.to(s2, { opacity: 0, y: () => -H() * 0.08, scale: 0.96, duration: 0.8, ease: "power2.in" }, T);
  tl.to(
    leaves,
    {
      x: (i: number) => (i % 2 ? 1 : -1) * W() * 0.18,
      y: (i: number) => (i % 3 ? -1 : 1) * H() * 0.12,
      rotation: (i: number) => (i % 2 ? 60 : -60),
      opacity: 0,
      duration: 1.2,
      ease: "power2.in",
      stagger: 0.02,
    },
    T,
  );
  const S3 = T + 0.5;
  tl.set(s3, { opacity: 1 }, S3);
  tl.fromTo(origin, { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1 }, S3 + 0.1);
  const originImg = origin?.querySelector("image");
  if (originImg) tl.fromTo(originImg, { scale: 1.25, transformOrigin: "50% 50%" }, { scale: 1, duration: 2.6, ease: "none" }, S3 + 0.1);
  tl.to(origin, { xPercent: -120, opacity: 0, duration: 0.9, ease: "power3.in" }, S3 + 1.7);
  tl.fromTo(dest, { xPercent: 120, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1 }, S3 + 2.0);
  const destImg = dest?.querySelector("image");
  if (destImg) tl.fromTo(destImg, { scale: 1.25, transformOrigin: "50% 50%" }, { scale: 1, duration: 2.4, ease: "none" }, S3 + 2.0);
  tl.to(s3, { opacity: 0, scale: 1.04, duration: 0.6, ease: "power2.in" }, S3 + 3.6);

  // ---------------------------------------------------------------- S4 scale (numbers count, photos flash)
  const S4 = S3 + 4.1;
  const fmt = new Intl.NumberFormat(document.documentElement.lang || undefined);
  tl.set(s4, { opacity: 1 }, S4);
  stats.forEach((stat, i) => {
    const at = S4 + i * 1.15;
    const num = stat.querySelector<HTMLElement>("[data-op-num]");
    const value = Number(num?.dataset.value ?? 0);
    const counter = { v: 0 };
    tl.fromTo(stat, { opacity: 0, xPercent: 40 }, { opacity: 1, xPercent: 0, duration: 0.35 }, at);
    if (num) {
      tl.fromTo(
        counter,
        { v: 0 },
        {
          v: value,
          duration: 0.7,
          ease: "power2.out",
          onUpdate: () => {
            const text = fmt.format(Math.round(counter.v));
            if (num.textContent !== text) num.textContent = text;
          },
        },
        at,
      );
    }
    const flash = flashes[i];
    if (flash) {
      tl.fromTo(flash, { opacity: 0 }, { opacity: 0.5, duration: 0.15, ease: "power1.out" }, at + 0.1);
      tl.to(flash, { opacity: 0, duration: 0.3, ease: "power1.in" }, at + 0.3);
    }
    tl.to(stat, { xPercent: -140, opacity: 0, duration: 0.35, ease: "power3.in" }, at + 0.85);
  });
  tl.set(s4, { opacity: 0 }, S4 + Math.max(1, stats.length) * 1.15 + 0.1);

  // ---------------------------------------------------------------- S5 the face
  const S5 = S4 + 3.6;
  tl.set(s5, { opacity: 1 }, S5);
  tl.fromTo(frame, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut" }, S5);
  tl.fromTo(portrait, { scale: 1.08 }, { scale: 1, duration: 2.8, ease: "none" }, S5);
  tl.fromTo(nameLines, { yPercent: 105 }, { yPercent: 0, duration: 0.8, stagger: 0.12 }, S5 + 0.4);
  tl.fromTo(ownerMeta, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15 }, S5 + 1.0);
  tl.to(s5, { opacity: 0, y: () => -H() * 0.05, duration: 0.6, ease: "power2.in" }, S5 + 3.0);

  // ---------------------------------------------------------------- S6 the products arrive in the rainforest
  const S6 = S5 + 3.4;
  tl.set(s6, { opacity: 1 }, S6);
  if (jungle) {
    tl.fromTo(jungle, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power1.inOut" }, S6);
    if (jungleImg) tl.fromTo(jungleImg, { scale: 1.14 }, { scale: 1, duration: 3.2, ease: "power2.out" }, S6);
  }
  // vines: the item lowers on its vine, then swings out and settles (the idle sway takes over once alive)
  placed("hang").forEach((el, k) => {
    const at = S6 + 0.3 + k * 0.18;
    tl.fromTo(el, { y: () => -H() * 0.75, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power2.out" }, at);
    const sw = swingOf(el);
    if (sw) tl.fromTo(sw, { rotation: k % 2 ? -26 : 26 }, { rotation: 0, duration: 2, ease: "elastic.out(1, 0.32)" }, at + 0.5);
  });
  // pool: the item drops in, the rings spread and the steam rises
  placed("water").forEach((el, k) => {
    const at = S6 + 0.6 + k * 0.22;
    tl.fromTo(el, { y: () => -H() * 0.9, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power2.in" }, at);
    const ring = el.querySelector("[data-op-ripple]");
    const steam = el.querySelector("[data-op-steam]");
    if (ring) tl.fromTo(ring, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: "power2.out" }, at + 0.65);
    if (steam) tl.fromTo(steam, { opacity: 0, y: 20 }, { opacity: 0.4, y: 0, duration: 1.2, ease: "power1.out" }, at + 0.9);
  });
  // rocks: the item tumbles in and lands
  placed("perch").forEach((el, k) => {
    tl.fromTo(
      el,
      { y: () => -H() * 1.05, rotation: k % 2 ? 70 : -70, opacity: 0 },
      { y: 0, rotation: 0, opacity: 1, duration: 1, ease: "back.out(1.6)" },
      S6 + 0.45 + k * 0.2,
    );
  });
  tl.fromTo(kicker, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, S6 + 0.8);
  tl.fromTo(word, { opacity: 0, scale: 1.15, yPercent: 20 }, { opacity: 1, scale: 1, yPercent: 0, duration: 0.9, ease: "expo.out" }, S6 + 1.0);

  // ---------------------------------------------------------------- S7 lights on
  const S7 = S6 + 2.6;
  tl.to(bars, { scaleY: 0, duration: 1, ease: "power3.inOut" }, S7);
  tl.to(shade, { opacity: 0, duration: 1.2, ease: "power1.inOut" }, S7);
  tl.fromTo(s7, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8 }, S7 + 0.5);
  const END = S7 + 1.6;
  tl.addLabel("end", END);
  tl.set({}, {}, END); // the timeline lasts until the end mark (scroll room after the last tween)

  const offset = opts.full ? 0 : INTRO_SECONDS - (T - 0.6);
  let lastSecond = -1;
  let lastEnd: boolean | null = null;
  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    const sec = Math.floor(t + offset);
    const atEnd = t >= S7 + 0.4;
    // idle loops (sway, bob, steam) only once everything has landed, and only while the scene is up
    s6?.toggleAttribute("data-op-alive", t >= S6 + 2.6);
    if (sec !== lastSecond || atEnd !== lastEnd) {
      lastSecond = sec;
      lastEnd = atEnd;
      opts.onUpdate?.(sec, atEnd);
    }
  });

  return { tl, marks: { s2: T - 0.6, s3: S3 + 1.2, s4: S4 + 0.5, s5: S5 + 1.6, s6: S6 + 1.8, s7: S7 + 1.4, end: END } };
}

/** "00:00:07" */
export const timecode = (s: number) => `00:00:${String(Math.max(0, Math.min(59, s))).padStart(2, "0")}`;
