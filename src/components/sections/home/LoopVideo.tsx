"use client";

import { useEffect, useRef } from "react";

export interface LoopSource {
  src: string;
  type: string;
  /** Pick this source when the query matches (first match wins); no query = default. */
  media?: string;
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string };

/**
 * Silent decorative loop (K-348, K-357; ana-sayfa-v3 §4). Nothing is requested until the band is within one screen
 * (preload="none", src set late); it plays only while visible and pauses off-screen, in a hidden tab and while a modal
 * or drawer holds the scroll lock (performance, not a control: there is NO pause button, K-350). With Save-Data, a 2g/3g
 * connection or ?motion=off the poster stays and the video file is never fetched. The poster is rendered by the parent
 * (next/image) under this layer; the video fades in once it is really playing.
 */
export function LoopVideo({ sources, className = "" }: { sources: LoopSource[]; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const html = document.documentElement;
    const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    if (html.dataset.motion === "off" || conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "3g" || conn?.effectiveType === "slow-2g") return;

    let loaded = false;
    let visible = false;
    const wantPlay = () => visible && document.visibilityState === "visible" && getComputedStyle(html).overflow !== "hidden";
    const sync = () => {
      if (!loaded) return;
      if (wantPlay()) {
        if (video.paused) void video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    };
    const load = () => {
      if (loaded) return;
      loaded = true;
      const pick = sources.find((s) => s.media && window.matchMedia(s.media).matches) ?? sources.find((s) => !s.media) ?? sources[0];
      if (!pick) return;
      video.src = pick.src;
      video.load();
    };
    const onPlaying = () => video.setAttribute("data-ready", "true");
    video.addEventListener("playing", onPlaying);

    const near = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (load(), near.disconnect(), sync()), { rootMargin: "100% 0px" });
    const seen = new IntersectionObserver(
      (e) => {
        visible = e.some((x) => x.isIntersecting);
        sync();
      },
      { threshold: 0.15 },
    );
    near.observe(video);
    seen.observe(video);
    const mo = new MutationObserver(sync); // scroll lock = html overflow hidden (modal-layer)
    mo.observe(html, { attributes: true, attributeFilter: ["style", "class"] });
    document.addEventListener("visibilitychange", sync);
    return () => {
      near.disconnect();
      seen.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.removeEventListener("playing", onPlaying);
    };
  }, [sources]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      data-loop-video=""
      className={`absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 data-[ready=true]:opacity-100 ${className}`}
    />
  );
}
