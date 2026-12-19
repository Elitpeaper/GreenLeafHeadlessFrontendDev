"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { acquireScrollTrigger, type ScrollTriggerLease } from "@/lib/motion/gsap";
import { onMotionTier } from "@/lib/motion/preference";
import { buildFilm, timecode, type Film } from "./timeline";
import { goTo, storeTarget } from "./shared";

const NARROW = "(max-width: 767px)";

/**
 * Pin player (K-347 A, K-377): the stage is CSS `position: sticky` inside a tall track (K-346: no GSAP pin, no
 * pin-spacer, no transform pin on native scrolling), and ONE ScrollTrigger scrubs the trailer timeline over the track.
 * No progress rail, no snap (acilis-fragmani §0). The scene sits at the top of "/", so the ScrollTrigger lease (K-299)
 * is taken as soon as the page mounts and given back when the track is a full viewport away (and re-taken on return).
 * Only in the full motion tier; otherwise the CSS static layout is the content. A failed chunk switches to it too.
 */
export function OpeningPin({ headingId, children }: { headingId: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    const track = root?.querySelector<HTMLElement>("[data-op-track]");
    if (!root || !track) return;
    const html = document.documentElement;
    const narrowMq = window.matchMedia(NARROW);
    const time = root.querySelector<HTMLElement>("[data-op-time]");

    // sticky offset = the sticky header's real height (CSS default covers the first paint)
    const header = document.getElementById("header-accent");
    const setTop = () => root.style.setProperty("--op-top", `${Math.round(header?.getBoundingClientRect().height ?? 0)}px`);
    const ro = header ? new ResizeObserver(setTop) : null;
    if (header) {
      setTop();
      ro!.observe(header);
    }

    let live = true;
    let near = false;
    let loading = false;
    let lease: ScrollTriggerLease | null = null;
    let revert: (() => void) | null = null;
    let film: Film | null = null;
    let st: { start: number; end: number } | null = null;

    const wanted = () => live && near && html.dataset.motion === "on" && !root.hasAttribute("data-op-static");
    const drop = () => {
      revert?.();
      revert = null;
      film = null;
      st = null;
      root.removeAttribute("data-op-ready");
      root.removeAttribute("data-op-end");
      lease?.release();
      lease = null;
    };

    const sync = () => {
      if (!wanted()) return drop();
      if (revert || loading) return;
      loading = true;
      acquireScrollTrigger()
        .then((kit) => {
          loading = false;
          if (revert || !wanted()) return kit.release();
          lease = kit;
          const { gsap, ScrollTrigger } = kit;
          const ctx = gsap.context(() => {
            film = buildFilm(gsap, root, {
              full: false,
              narrow: narrowMq.matches,
              onUpdate: (sec, atEnd) => {
                if (time) time.textContent = timecode(sec);
                root.toggleAttribute("data-op-end", atEnd);
              },
            });
            const trigger = ScrollTrigger.create({
              trigger: track,
              start: () => `top top+=${Math.round(header?.getBoundingClientRect().height ?? 0)}`,
              end: "bottom bottom",
              scrub: 1,
              animation: film.tl,
              invalidateOnRefresh: true,
            });
            st = trigger;
          }, root);
          revert = () => ctx.revert();
          root.setAttribute("data-op-ready", "");
        })
        .catch(() => {
          loading = false;
          root.setAttribute("data-op-static", ""); // GSAP did not arrive: the static layout is the content
          drop();
        });
    };

    // focus inside a scene: scroll to the moment that scene is fully on stage (scrub is not a precondition for access)
    const onFocus = (e: FocusEvent) => {
      if (!film || !st) return;
      const sceneEl = (e.target as Element).closest?.("[data-op-scene]");
      const key = sceneEl?.getAttribute("data-op-scene") as keyof Film["marks"] | null;
      if (!key || !(key in film.marks)) return;
      const p = film.marks[key] / film.tl.duration();
      window.scrollTo({ top: st.start + p * (st.end - st.start), behavior: "instant" as ScrollBehavior });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('[data-op-cta="store"]');
      if (!a) return;
      e.preventDefault();
      goTo(storeTarget());
    };
    root.addEventListener("focusin", onFocus);
    root.addEventListener("click", onClick);

    const io = new IntersectionObserver(
      (entries) => {
        near = entries.some((x) => x.isIntersecting);
        sync();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(root);
    const off = onMotionTier(sync);
    const onNarrow = () => {
      drop();
      sync();
    };
    narrowMq.addEventListener("change", onNarrow);
    return () => {
      live = false;
      io.disconnect();
      ro?.disconnect();
      off();
      narrowMq.removeEventListener("change", onNarrow);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("click", onClick);
      drop();
    };
  }, []);

  return (
    <section ref={ref} data-opening="" data-mode="pin" aria-labelledby={headingId}>
      <div data-op-track="">{children}</div>
      <span id="acilis-son" tabIndex={-1} data-op-end-anchor="" />
    </section>
  );
}
