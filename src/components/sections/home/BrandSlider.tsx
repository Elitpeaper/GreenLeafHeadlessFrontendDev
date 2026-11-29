"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Swiper } from "swiper";
import { motionTier, onMotionTier } from "@/lib/motion/preference";

/**
 * K-307 brand logo slider on Swiper.js (K-256): one continuous, linear row of logo tiles (autoplay delay 0 + long speed),
 * loop, pauses on hover/focus and with the visible pause button (WCAG 2.2.2). Server-rendered slides: before Swiper
 * arrives (lazy chunk) and in the reduced tier the same markup is a native horizontal scroll strip, never empty.
 * Children must be `.swiper-slide` elements.
 */
export function BrandSlider({ children, label, pauseLabel, playLabel }: { children: ReactNode; label: string; pauseLabel: string; playLabel: string }) {
  const el = useRef<HTMLDivElement>(null);
  const sw = useRef<Swiper | null>(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    let off = () => {};
    const build = async (tier: string) => {
      sw.current?.destroy(true, true);
      sw.current = null;
      setReady(false);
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
      setReady(true);
    };
    build(motionTier()).catch(() => {}); // chunk failed: the native strip stays usable
    off = onMotionTier((tier) => void build(tier).catch(() => {}));
    return () => {
      live = false;
      off();
      sw.current?.destroy(true, true);
      sw.current = null;
    };
  }, []);

  const toggle = () => {
    const s = sw.current;
    if (!s) return;
    if (paused) s.autoplay.start();
    else s.autoplay.stop();
    setPaused(!paused);
  };

  return (
    <div className="relative">
      <div
        ref={el}
        data-brand-slider=""
        role="region"
        aria-label={label}
        onFocus={() => sw.current?.autoplay.pause()}
        onBlur={() => !paused && sw.current?.autoplay.resume()}
        className="swiper !overflow-visible"
      >
        <div className="swiper-wrapper">{children}</div>
      </div>
      {ready && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={paused}
          className="mx-auto mt-8 flex min-h-tap-min items-center gap-2 rounded-pill px-4 text-sm font-medium text-ink-muted ring-1 ring-line-strong hover:bg-surface hover:text-ink"
        >
          <span aria-hidden="true" className="inline-flex gap-[3px]">
            {paused ? (
              <svg viewBox="0 0 12 12" className="size-3" fill="currentColor">
                <path d="M3 1.5v9l7.5-4.5z" />
              </svg>
            ) : (
              <>
                <span className="h-3 w-[3px] rounded-sm bg-current" />
                <span className="h-3 w-[3px] rounded-sm bg-current" />
              </>
            )}
          </span>
          {paused ? playLabel : pauseLabel}
        </button>
      )}
    </div>
  );
}
