/**
 * Product card tilt + cursor glare (K-298) with the vanilla-tilt library — Penta values. Client only, started by the runtime.
 *
 * - Only for a fine hover pointer and the full tier (html[data-motion="on"]); checked on every hover, so the footer
 *   "Hareketi azalt" switch and pointer changes apply live.
 * - vanilla-tilt is a lazy chunk, loaded on the first card hover.
 * - A card gets its VanillaTilt instance on hover intent (pointerover) and loses it (destroy) once the pointer has left
 *   and the reset glide is over: no instance, listener, inline transform or will-change on cards nobody touches.
 *   Cards of a previous page are destroyed on the next hover (and all on stop).
 * - K-303: the transform sits on the card's image tile ([data-card-tile]) only. The card lift uses `translate` on the
 *   root, the image zoom `scale` on the <img>, the quick-add pill its own translate: separate elements/properties.
 * - Cursor glare: vanilla-tilt's own glare element is off (it would add DOM + a resize listener per card); its
 *   `tiltChange` event slides the card's pre-painted [data-card-glare] layer under the cursor (translate only).
 */
import type VanillaTiltType from "vanilla-tilt";
import type { TiltOptions } from "vanilla-tilt";

type Cleanup = () => void;
type TiltEl = HTMLElement & { vanillaTilt?: VanillaTiltType | null };

/** Penta collection cards (K-265, K-298). */
export const CARD_TILT: TiltOptions = {
  max: 7.5,
  speed: 1000,
  easing: "cubic-bezier(.10,.98,.52,.99)",
  perspective: 1000,
  scale: 1,
  reset: true,
  glare: false,
  gyroscope: false,
};
/** K-303: only the image tile of a product card tilts (the body, prices and name stay flat). */
const TILE = "[data-product-card] [data-card-tile]";
const RELEASE_MS = (CARD_TILT.speed ?? 1000) + 100; // after vanilla-tilt's own reset glide

export function startCardTilt(): Cleanup {
  const doc = document;
  const root = doc.documentElement;
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let lib: Promise<typeof VanillaTiltType> | null = null;
  let stopped = false;
  const live = new Map<TiltEl, number>(); // card -> pending release timer (0 = hovered)

  const onTilt = (e: Event) => {
    const d = (e as CustomEvent<{ percentageX: number; percentageY: number }>).detail;
    const glare = (e.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-card-glare]");
    // the glare layer is 2x the tile (inset -50%): translate % of its own size puts its centre under the cursor
    if (glare && d) glare.style.translate = `${((d.percentageX / 100 - 0.5) * 50).toFixed(2)}% ${((d.percentageY / 100 - 0.5) * 50).toFixed(2)}%`;
  };

  const release = (el: TiltEl) => {
    window.clearTimeout(live.get(el));
    live.delete(el);
    el.removeEventListener("tiltChange", onTilt);
    el.querySelector<HTMLElement>("[data-card-glare]")?.style.removeProperty("translate");
    el.vanillaTilt?.destroy(); // clears transform, transition and will-change
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || root.dataset.motion !== "on" || !fine.matches) return;
    const tile = (e.target as Element).closest?.<TiltEl>(TILE);
    for (const el of live.keys()) if (!el.isConnected) release(el);
    if (!tile) return;
    if (live.has(tile)) {
      window.clearTimeout(live.get(tile));
      live.set(tile, 0);
      return;
    }
    live.set(tile, 0);
    lib ??= import("vanilla-tilt").then((m) => m.default);
    lib
      .then((VanillaTilt) => {
        if (stopped || !live.has(tile) || tile.vanillaTilt) return;
        tile.addEventListener("tiltChange", onTilt);
        VanillaTilt.init(tile, CARD_TILT); // its constructor reads the rect and starts listening (mousemove/leave)
      })
      .catch(() => live.delete(tile)); // chunk failed: the CSS hover still works
  };
  const onOut = (e: PointerEvent) => {
    const tile = (e.target as Element).closest?.<TiltEl>(TILE);
    if (!tile || !live.has(tile) || tile.contains(e.relatedTarget as Node | null)) return;
    window.clearTimeout(live.get(tile));
    live.set(tile, window.setTimeout(() => release(tile), RELEASE_MS));
  };

  doc.addEventListener("pointerover", onOver, { passive: true });
  doc.addEventListener("pointerout", onOut, { passive: true });
  return () => {
    stopped = true;
    doc.removeEventListener("pointerover", onOver);
    doc.removeEventListener("pointerout", onOut);
    for (const el of Array.from(live.keys())) release(el);
  };
}
