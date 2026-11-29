/**
 * Showcase hover tint backdrop (K-297 cheap recolor, hareket.md §29). Server component, pure markup.
 * Put it as the FIRST child of a `data-tint-zone` section that is `relative isolate` (the backdrop sits at z -1).
 * Cards inside the zone carry `data-tint="<colour>"`; lib/motion/tint-zone.ts cross-fades the two layers.
 */
export function TintBackdrop() {
  return (
    <span aria-hidden="true" data-tint-bg="">
      <span data-tint-layer="" />
      <span data-tint-layer="" />
    </span>
  );
}
