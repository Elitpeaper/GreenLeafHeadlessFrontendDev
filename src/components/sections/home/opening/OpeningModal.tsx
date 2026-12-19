"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { closeLayer, openLayer } from "@/lib/a11y/modal-layer";
import { loadGsapCore } from "@/lib/motion/gsap";
import { buildFilm, timecode } from "./timeline";
import { goTo, OPENING_OPEN_EVENT, storeTarget } from "./shared";

export const OPENING_STORAGE_KEY = "gl-opening";

/**
 * Boot decision before the first paint (rendered by OpeningStage in modal mode, only on "/"; an inline script never runs
 * after a client navigation, so the dialog opens by itself only on a full load). Sets on <html>:
 *  - data-opening-want   the dialog should open (version not closed on this device yet, or ?acilis=1)
 *  - data-opening-modal  the K-233 hero entrance holds (opening.css) until the dialog closes (M-3). Safety net: cleared
 *                        after 6 s if the dialog never opened (chunk failed), so the hero can never stay hidden.
 * Storage: localStorage gl-opening = { v, closedAt }; sessionStorage when localStorage is blocked.
 */
export const openingBootScript = (version: number) =>
  `(function(){try{var d=document.documentElement,k='${OPENING_STORAGE_KEY}',v=${Number(version) || 1},raw=null,want=new URLSearchParams(location.search).get('acilis')==='1';if(!want){try{raw=localStorage.getItem(k)}catch(e){try{raw=sessionStorage.getItem(k)}catch(e2){}}var o=null;try{o=raw?JSON.parse(raw):null}catch(e3){}want=!o||o.v!==v}if(want){d.setAttribute('data-opening-want','');d.setAttribute('data-opening-modal','');setTimeout(function(){if(!d.hasAttribute('data-opening-live'))d.removeAttribute('data-opening-modal')},6000)}}catch(e){}})();`;

function remember(version: number) {
  const value = JSON.stringify({ v: version, closedAt: new Date().toISOString() });
  try {
    localStorage.setItem(OPENING_STORAGE_KEY, value);
  } catch {
    try {
      sessionStorage.setItem(OPENING_STORAGE_KEY, value);
    } catch {
      /* storage blocked: the dialog may open again on the next full load */
    }
  }
}

/**
 * Modal player (K-347 B, K-356, K-377): full-screen dialog on the shared modal layer (K-293: popover top layer, focus
 * trap, Esc, scroll lock, background inert after paint). Opens after `load` (its JS and images never compete with the
 * hero LCP); the same trailer timeline plays in time (≈ 21 s, GSAP core only, no ScrollTrigger). It does not close by
 * itself at the end: the closing scene's links wait. "Fragmanı geç" jumps to the end; Kapat / Esc close at any time.
 * Reduced tier: no timeline, the static layout scrolls inside the dialog.
 */
export function OpeningModal({
  headingId,
  version,
  labels,
  children,
}: {
  headingId: string;
  version: number;
  labels: { skipTrailer: string; close: string };
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const skipFn = useRef<() => void>(() => {});

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const html = document.documentElement;
    const time = dialog.querySelector<HTMLElement>("[data-op-time]");
    let tl: { progress(v: number): unknown; kill(): void } | null = null;
    let revert: (() => void) | null = null;
    let live = true;
    let afterClose: (() => void) | null = null;

    const cleanup = () => {
      revert?.();
      revert = null;
      tl = null;
      dialog.removeAttribute("data-op-ready");
      dialog.removeAttribute("data-op-end");
    };

    const onClose = () => {
      remember(version);
      html.removeAttribute("data-opening-want");
      html.removeAttribute("data-opening-live");
      html.removeAttribute("data-opening-modal"); // the hero entrance plays now (M-3)
      cleanup();
      const next = afterClose;
      afterClose = null;
      if (next) next();
      else {
        // focus returns to the start of the page (the hero heading)
        const h1 = document.querySelector<HTMLElement>("main h1");
        if (h1) {
          if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
          h1.focus({ preventScroll: true });
        }
      }
    };

    const open = () => {
      if (!live || dialog.open) return;
      html.setAttribute("data-opening-live", "");
      html.setAttribute("data-opening-modal", "");
      openLayer(dialog, { initialFocus: skipRef.current ?? dialog, restoreFocus: false, onClose });
      if (html.dataset.motion !== "on") return; // static layout inside the dialog
      loadGsapCore()
        .then(({ gsap }) => {
          if (!live || !dialog.open) return;
          const ctx = gsap.context(() => {
            const film = buildFilm(gsap, dialog, {
              full: true,
              narrow: window.matchMedia("(max-width: 767px)").matches,
              onUpdate: (sec, end) => {
                if (time) time.textContent = timecode(sec);
                dialog.toggleAttribute("data-op-end", end);
              },
            });
            tl = film.tl;
          }, dialog);
          revert = () => ctx.revert();
          dialog.setAttribute("data-op-ready", "");
        })
        .catch(() => dialog.setAttribute("data-op-static", ""));
    };

    // auto-open: decided before paint by the boot script, or a client navigation to /?acilis=1
    const want = html.hasAttribute("data-opening-want") || new URLSearchParams(location.search).get("acilis") === "1";
    let idle = 0;
    const openSoon = () => {
      idle = window.setTimeout(() => requestAnimationFrame(open), 120);
    };
    if (want) {
      if (document.readyState === "complete") openSoon();
      else window.addEventListener("load", openSoon, { once: true });
    }
    const onOpenEvent = () => open();
    window.addEventListener(OPENING_OPEN_EVENT, onOpenEvent);

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest?.('[data-op-cta="store"]')) {
        e.preventDefault();
        afterClose = () => goTo(storeTarget());
        closeLayer(dialog);
      } else if (t.closest?.("a[href]")) {
        afterClose = () => {}; // a page link: let the navigation take focus
        closeLayer(dialog);
      }
    };
    dialog.addEventListener("click", onClick);
    skipFn.current = () => {
      tl?.progress(1);
      requestAnimationFrame(() => dialog.querySelector<HTMLElement>('[data-op-cta="store"]')?.focus());
    };

    return () => {
      live = false;
      window.clearTimeout(idle);
      window.removeEventListener("load", openSoon);
      window.removeEventListener(OPENING_OPEN_EVENT, onOpenEvent);
      dialog.removeEventListener("click", onClick);
      if (dialog.open) closeLayer(dialog);
      cleanup();
    };
  }, [version]);

  return (
    <dialog
      ref={ref}
      popover="manual"
      aria-modal="true"
      aria-labelledby={headingId}
      tabIndex={-1}
      data-opening=""
      data-mode="modal"
    >
      <div data-op-track="">{children}</div>
      <div data-op-controls="">
        <button ref={skipRef} type="button" onClick={() => skipFn.current()} className="op-control op-control-skip">
          {labels.skipTrailer}
        </button>
        <button type="button" onClick={() => closeLayer(ref.current)} aria-label={labels.close} className="op-control op-control-close">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
