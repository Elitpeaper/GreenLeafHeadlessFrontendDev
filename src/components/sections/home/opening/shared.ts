/** Client helpers shared by the two opening players. */

/** Where "Mağazayı keşfet" lands: Vitrin 1 (frontend-gelistirici puts id="vitrin1" on it), else the end of the trailer. */
export function storeTarget(): HTMLElement | null {
  return document.getElementById("vitrin1") ?? document.getElementById("vitrin1-title") ?? document.getElementById("acilis-son");
}

/** Scrolls to `el` below the sticky header and moves focus there without a second jump. */
export function goTo(el: HTMLElement | null): void {
  if (!el) return;
  const header = document.getElementById("header-accent")?.getBoundingClientRect().height ?? 0;
  const y = el.getBoundingClientRect().top + window.scrollY - header - 8;
  window.scrollTo({ top: Math.max(0, y), behavior: document.documentElement.dataset.motion === "on" ? "smooth" : "auto" });
  if (!el.hasAttribute("tabindex") && !el.matches("a[href],button,input,select,textarea")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Window event that (re)opens the opening dialog in modal mode: announcement bar / hero "Açılış hikâyesi" links. */
export const OPENING_OPEN_EVENT = "gl-opening:open";
