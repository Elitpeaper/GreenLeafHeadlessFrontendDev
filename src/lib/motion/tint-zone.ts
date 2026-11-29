/**
 * Cheap showcase hover tint (K-066 / K-075 rebuilt for K-297; hareket.md §29). Client only, started by the runtime.
 *
 *   <section data-tint-zone className="relative isolate">        any product area that may tint
 *     <TintBackdrop />                                           one aria-hidden backdrop, two colour layers
 *     … <article data-tint="#86b726"> …                           trigger: a product card with a palette colour
 *
 * Nothing on the page inherits or animates a custom property. Hovering a card copies ITS colour onto the idle backdrop
 * layer (one paint of one contained layer, while it is invisible) and cross-fades the two layers with opacity only
 * (compositor, motion.css). Card to card = set the target colour, nothing else. One pointerover + one focusin
 * listener, no rAF, no layout reads. Touch never tints; prefers-contrast / forced-colors hide the backdrop in CSS.
 *
 * Linked surfaces: `data-tint-link="header-accent"` on a zone mirrors its colour on that element's own TintBackdrop
 * (mega menu panel -> header, K-075 Z1/Z2). The linked element is not a zone itself.
 */
const RELEASE_MS = 200; // gap between cards: keep the colour, fade out only when the pointer stays off cards

type Cleanup = () => void;

export function startTintZones(): Cleanup {
  const doc = document;
  let zone: HTMLElement | null = null;
  let timer = 0;

  const set = (z: HTMLElement, color: string | null) => {
    setOne(z, color);
    for (const id of (z.dataset.tintLink ?? "").split(/\s+/)) {
      const el = id ? doc.getElementById(id) : null;
      if (el && el !== z) setOne(el, color);
    }
  };

  const setOne = (z: HTMLElement, color: string | null) => {
    const layers = z.querySelectorAll<HTMLElement>(":scope > [data-tint-bg] > [data-tint-layer]");
    const a = layers[0];
    const b = layers[1];
    if (!a || !b) return;
    const on = a.hasAttribute("data-on") ? a : b.hasAttribute("data-on") ? b : null;
    if (!color) {
      on?.removeAttribute("data-on");
      return;
    }
    if (on?.dataset.color === color) return;
    const next = on === a ? b : a;
    if (next.dataset.color !== color) {
      next.dataset.color = color;
      next.style.setProperty("--tint", color); // the layer has no children: nothing inherits it
    }
    on?.removeAttribute("data-on");
    next.setAttribute("data-on", "");
  };

  const apply = (t: Element | null) => {
    const z = t?.closest?.<HTMLElement>("[data-tint-zone]") ?? null;
    window.clearTimeout(timer);
    if (zone && zone !== z) set(zone, null);
    zone = z;
    if (!z || !t) return;
    const color = t.closest<HTMLElement>("[data-tint]")?.dataset.tint ?? null;
    if (color) set(z, color);
    else timer = window.setTimeout(() => set(z, null), RELEASE_MS);
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== "touch") apply(e.target as Element);
  };
  const onOut = (e: PointerEvent) => {
    if (!e.relatedTarget) apply(null); // pointer left the window
  };
  const onFocus = (e: FocusEvent) => {
    const t = e.target as Element;
    if (t.matches?.(":focus-visible")) apply(t);
    else if (zone) apply(null);
  };

  // A zone that closes (mega menu: Esc, outside click, navigation) drops its tint and its linked surface (header) at once.
  const closed = (el: HTMLElement) => el.hidden || el.dataset.state === "closed";
  const mo = new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target as HTMLElement;
      if (!el.matches?.("[data-tint-zone]") || !closed(el)) continue;
      window.clearTimeout(timer);
      set(el, null);
      if (zone === el) zone = null;
    }
  });
  mo.observe(doc.body, { subtree: true, attributes: true, attributeFilter: ["hidden", "data-state"] });

  doc.addEventListener("pointerover", onOver, { passive: true });
  doc.addEventListener("pointerout", onOut, { passive: true });
  doc.addEventListener("focusin", onFocus);
  return () => {
    window.clearTimeout(timer);
    mo.disconnect();
    doc.removeEventListener("pointerover", onOver);
    doc.removeEventListener("pointerout", onOut);
    doc.removeEventListener("focusin", onFocus);
    if (zone) set(zone, null);
    zone = null;
  };
}
