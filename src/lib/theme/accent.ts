/**
 * Hover tint trigger (K-066 rebuilt for K-297; hareket.md §29). Client-safe, framework-free.
 * The palette is resolved on the server (product.accent). A hover no longer rewrites accent custom properties on a
 * zone (the 9 @property vars re-styled the whole subtree every frame); it only names ONE colour that
 * src/lib/motion/tint-zone.ts copies onto an idle backdrop layer and cross-fades with opacity.
 *
 *   <section data-tint-zone className="relative isolate"><TintBackdrop /> … <a {...accentTriggerProps(p.accent)}>
 */
import type { AccentVars } from "./palette";

/** Attribute payload for a trigger element. Paletteless -> {} (the zone fades back to nothing). */
export function accentTriggerProps(vars: Partial<AccentVars> | null | undefined): { "data-tint"?: string } {
  const color = vars?.["--accent-decor"];
  return color ? { "data-tint": color } : {};
}
