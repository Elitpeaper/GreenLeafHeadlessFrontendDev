"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Swiper } from "swiper";
import { motionTier, onMotionTier } from "@/lib/motion/preference";

/**
 * K-307 brand logo slider on Swiper.js (K-256): one continuous, linear row of logo tiles (autoplay delay 0 + long speed),
 * loop, pauses on hover/focus (no pause button: user request 2026-12-05). It also stops while off screen (K-158):
 * its endless transition made every scroll frame of the whole page dearer, not only the part where it is visible. Server-rendered slides: before Swiper
 * arrives (lazy chunk) and in the reduced tier the same markup is a native horizontal scroll strip, never empty.
 * Children must be `.swiper-slide` elements.
 */
export function BrandSlider({ children, label }: { children: ReactNode; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const sw = useRef<Swiper | null>(null);
  const onScreen = useRef(false);

  /** Runs only while visible. */
  const sync = () => {
    const a = sw.current?.autoplay;
    if (!a) return;
    const run = onScreen.current;
    if (run && !a.running) a.start();
    else if (!run && a.running) a.stop();
  };

  useEffect(() => {
    let live = true;
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen.current = !!e?.isIntersecting;
        sync();
      },
      { rootMargin: "100px 0px" },
    );
    if (el.current) io.observe(el.current);
    let off = () => {};
    const build = async (tier: string) => {
      sw.current?.destroy(true, true);
      sw.current = null;
      if (tier !== "on" || !el.current) return;
      const { Swiper, A11y, Autoplay } = await import("@/lib/motion/swiper");
      if (!live || !el.current) return;
      sw.current = new Swiper(el.current, {
        modules: [A11y, Autoplay],
        slidesPerView: "auto",
        spaceBetween: 20,
        loop: true,
        speed: 6000,
        allowTouchMove: true,
        grabCursor: true,
        autoplay: { delay: 0, disableOnInteraction: false, pauseOnMouseEnter: true },
        a11y: { enabled: true, slideRole: "group" },
      });
      sync();
    };
    build(motionTier()).catch(() => {}); // chunk failed: the native strip stays usable
    off = onMotionTier((tier) => void build(tier).catch(() => {}));
    return () => {
      live = false;
      io.disconnect();
      off();
      sw.current?.destroy(true, true);
      sw.current = null;
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={el}
        data-brand-slider=""
        role="region"
        aria-label={label}
        onFocus={() => sw.current?.autoplay.pause()}
        onBlur={() => sw.current?.autoplay.resume()}
        className="swiper !overflow-visible"
      >
        <div className="swiper-wrapper">{children}</div>
      </div>
    </div>
  );
}
