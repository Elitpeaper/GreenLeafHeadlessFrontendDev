"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Swiper } from "swiper";
import { ChevronLeft, ChevronRight, Plus, X } from "@/components/ui/lucide";
import { closeLayer, openLayer } from "@/lib/a11y/modal-layer";
import type { GalleryItem } from "@/lib/content/biz-kimiz";
import { motionTier } from "@/lib/motion/preference";

export interface GalleryLabels {
  filterAria: string;
  all: string;
  /** contains {n} */
  open: string;
  dialog: string;
  close: string;
  prev: string;
  next: string;
}

/**
 * Tile shape by position, repeating every 8 photos. One block fills 4 × 3 cells from 768 px and 2 × 6 below;
 * grid-flow-dense closes gaps for other counts.
 */
const SPAN = ["col-span-2 row-span-2", "md:row-span-2", "", "col-span-2 md:col-span-1", "", "", "", ""];

const navBtn =
  "grid size-12 place-items-center rounded-full bg-cream-50 text-forest-900 shadow-cta-cream transition-[opacity,background-color] duration-250 hover:bg-white";

/**
 * K-315 photo gallery: category chips (only with ≥ 2 categories), bento grid, full-screen viewer on the shared modal
 * layer (focus trap, Esc, focus return) with Swiper for swipe / arrows / keyboard (K-256, lazy chunk).
 * Before Swiper arrives the viewer is a native scroll-snap strip, so every photo stays reachable.
 */
export function PhotoGallery({ items, labels }: { items: GalleryItem[]; labels: GalleryLabels }) {
  const [category, setCategory] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const categories = [...new Set(items.flatMap((i) => (i.category ? [i.category] : [])))];
  const shown = category ? items.filter((i) => i.category === category) : items;

  const show = (index: number) => {
    if (!dialog.current) return;
    setOpen(index);
    openLayer(dialog.current, { onClose: () => setOpen(null) });
  };

  // Leaving the page with the viewer open must release the scroll lock.
  useEffect(() => {
    const d = dialog.current;
    return () => closeLayer(d);
  }, []);

  return (
    <>
      {categories.length > 1 && (
        <div role="group" aria-label={labels.filterAria} className="mb-6 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => (
            <button
              key={c ?? ""}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`inline-flex min-h-tap items-center rounded-pill px-5 text-sm font-semibold ring-1 ring-inset transition-[color,background-color,box-shadow] duration-250 ${
                category === c ? "bg-green-700 text-white ring-green-700" : "bg-surface text-ink ring-line hover:bg-green-50 hover:text-green-800"
              }`}
            >
              {c ?? labels.all}
            </button>
          ))}
        </div>
      )}

      <ul className="grid auto-rows-[9.5rem] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[13rem] md:grid-cols-4 md:gap-grid-gap lg:auto-rows-[16rem]">
        {shown.map((item, i) => (
          <li key={item.src} className={SPAN[i % SPAN.length]}>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${labels.open.replace("{n}", String(i + 1))}: ${item.caption ?? item.alt}`}
              onClick={() => show(i)}
              className="group relative block size-full overflow-hidden rounded-tile bg-surface-muted shadow-card transition-[box-shadow] duration-250 hover:shadow-tile-hover"
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes={i % SPAN.length === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"}
                className="object-cover transition-[scale] duration-500 ease-out motion-safe:group-hover:scale-105"
                placeholder={item.blurDataURL ? "blur" : "empty"}
                blurDataURL={item.blurDataURL}
              />
              <span
                aria-hidden="true"
                className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-cream-50 text-forest-900 opacity-0 shadow-badge transition-opacity duration-250 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <Plus size={20} />
              </span>
              {item.caption && (
                <span className="absolute inset-x-3 bottom-3 rounded-lg bg-cream-50 px-3 py-2 text-left text-sm font-medium text-forest-900 shadow-badge">
                  {item.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        popover="manual"
        aria-modal="true"
        tabIndex={-1}
        aria-label={labels.dialog}
        data-motion="search-sheet"
        className="fixed inset-0 z-(--z-drawer) m-0 h-dvh max-h-none w-full max-w-none bg-forest-950 text-cream-100 outline-none"
      >
        {open !== null && <Viewer items={shown} start={open} labels={labels} onClose={() => closeLayer(dialog.current)} />}
      </dialog>
    </>
  );
}

function Viewer({ items, start, labels, onClose }: { items: GalleryItem[]; start: number; labels: GalleryLabels; onClose: () => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const prev = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(start);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    el.scrollLeft = start * el.clientWidth; // native strip until Swiper takes over
    let swiper: Swiper | null = null;
    let live = true;
    import("@/lib/motion/swiper")
      .then(({ Swiper, A11y, Keyboard, Navigation }) => {
        if (!live) return;
        const at = el.clientWidth ? Math.round(el.scrollLeft / el.clientWidth) : start;
        el.scrollLeft = 0;
        swiper = new Swiper(el, {
          modules: [A11y, Keyboard, Navigation],
          initialSlide: at,
          speed: motionTier() === "on" ? 500 : 0,
          grabCursor: true,
          keyboard: { enabled: true, onlyInViewport: false },
          navigation: { prevEl: prev.current, nextEl: next.current, disabledClass: "opacity-40" },
          a11y: { enabled: true, prevSlideMessage: labels.prev, nextSlideMessage: labels.next, slideLabelMessage: "{{index}} / {{slidesLength}}" },
          on: { slideChange: (s) => setIndex(s.activeIndex) },
        });
        setIndex(at);
      })
      .catch(() => {}); // chunk failed: the native strip stays usable
    return () => {
      live = false;
      swiper?.destroy(true, true);
    };
  }, [start, labels]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p aria-live="polite" className="text-sm font-semibold tabular-nums text-cream-200">
          {index + 1} / {items.length}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className="grid size-12 place-items-center rounded-full text-cream-50 transition-colors duration-250 hover:bg-white/10"
        >
          <X size={26} />
        </button>
      </div>
      <div
        ref={strip}
        className="swiper min-h-0 w-full flex-1 overflow-hidden [scrollbar-width:none] [&:not(.swiper-initialized)]:snap-x [&:not(.swiper-initialized)]:snap-mandatory [&:not(.swiper-initialized)]:overflow-x-auto"
      >
        <div className="swiper-wrapper flex h-full">
          {items.map((item, i) => (
            <div key={item.src} className="swiper-slide flex h-full w-full shrink-0 snap-center flex-col px-4 sm:px-20">
              <div className="relative min-h-0 flex-1">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  loading={Math.abs(i - start) < 2 ? "eager" : "lazy"}
                  sizes="100vw"
                  draggable={false}
                  className="object-contain"
                />
              </div>
              {item.caption && <p className="pt-4 text-center text-base text-cream-100">{item.caption}</p>}
            </div>
          ))}
        </div>
      </div>
      <div className={`flex items-center justify-center gap-3 py-5 ${items.length < 2 ? "invisible" : ""}`}>
        <button ref={prev} type="button" aria-label={labels.prev} className={navBtn}>
          <ChevronLeft size={22} />
        </button>
        <button ref={next} type="button" aria-label={labels.next} className={navBtn}>
          <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}
