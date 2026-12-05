"use client";

import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

/**
 * K-295: render `children` only while the media query matches (after hydration). Decor that CSS hides on most viewports
 * (`hidden xl:block`) or a layout variant that only exists on some devices then costs no DOM elsewhere. The first HTML
 * carries nothing for it; do not use it for anything LCP, in-flow (shifts layout) or needed without JS.
 * `sync`: mount inside the query's change event with flushSync, so the content exists before sibling change listeners
 * (e.g. PinStage's) run. Once mounted it stays mounted (a resize back must not tear down a live pin).
 */
export function MountWhen({ query, sync = false, children }: { query: string; sync?: boolean; children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    let live = true;
    const apply = () => {
      if (!live || !mq.matches) return;
      if (sync) flushSync(() => setOn(true));
      else setOn(true);
    };
    // Effects run inside React's commit, where flushSync is not allowed. A microtask runs right after it, still before
    // PinStage's IntersectionObserver callback can look for the content. The change event below is a safe place.
    if (sync) queueMicrotask(apply);
    else apply();
    mq.addEventListener("change", apply);
    return () => {
      live = false;
      mq.removeEventListener("change", apply);
    };
  }, [query, sync]);
  return on ? <>{children}</> : null;
}

/**
 * K-295: render `children` after the page has loaded and the browser is idle (never inside the LCP window). For the lower
 * half of a card grid / rail: the first cards are in the first HTML, the rest follow. Not for the top of the page.
 */
export function IdleMount({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let id = 0;
    let cancelled = false;
    const go = () => {
      const run = () => !cancelled && setOn(true);
      if (typeof window.requestIdleCallback === "function") id = window.requestIdleCallback(run, { timeout: 2500 });
      else id = window.setTimeout(run, 600);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", go);
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);
  return on ? <>{children}</> : null;
}
