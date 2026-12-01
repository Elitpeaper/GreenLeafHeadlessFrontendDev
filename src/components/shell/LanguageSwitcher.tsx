"use client";

/**
 * Language switcher (K-321): same page, other language. Plain <a> on purpose — a full load swaps <html lang>, the menu
 * cache and the cart catalogue together, so two languages never mix on one page. The current query string (filters,
 * search) and hash are added on click. Language names are always written in their own language.
 */
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Check, ChevronDown } from "@/components/ui/lucide";
import { useLocale, usePathname } from "@/lib/i18n/client";
import { LOCALE_NAMES, LOCALES, localizeHref, type Locale } from "@/lib/i18n/config";
import { useT } from "@/lib/ui-text/client";

function useLanguageLink() {
  const pathname = usePathname();
  const current = useLocale();
  return (locale: Locale) => ({
    href: localizeHref(locale, pathname),
    hrefLang: locale,
    lang: locale,
    "aria-current": locale === current ? ("true" as const) : undefined,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      e.currentTarget.href = localizeHref(locale, pathname) + location.search + location.hash;
    },
  });
}

/** Desktop header: "TR ▾" button with a small list. */
export function LanguageMenu() {
  const { t } = useT();
  const current = useLocale();
  const link = useLanguageLink();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative max-lg:hidden"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${t("header.language")}: ${LOCALE_NAMES[current]}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-12 min-w-12 items-center justify-center gap-1 rounded-md px-2 text-sm font-semibold text-ink transition-colors duration-250 hover:bg-surface-muted"
      >
        {current.toUpperCase()}
        <ChevronDown size={16} className={`transition-transform duration-250 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={id} data-motion="popover" className="absolute right-0 top-full z-(--z-overlay) mt-2 w-44 rounded-lg bg-surface p-2 shadow-overlay ring-1 ring-line">
          {LOCALES.map((l) => (
            <li key={l}>
              <a
                {...link(l)}
                className={`flex min-h-tap items-center justify-between rounded-md px-3 text-base transition-colors duration-250 hover:bg-green-50 hover:text-green-800 ${
                  l === current ? "font-semibold text-green-800" : "text-ink"
                }`}
              >
                {LOCALE_NAMES[l]}
                {l === current && <Check size={18} />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Mobile drawer and footer: the three languages side by side. */
export function LanguageLinks({ tone = "light", className = "" }: { tone?: "light" | "onDark"; className?: string }) {
  const { t } = useT();
  const current = useLocale();
  const link = useLanguageLink();
  const active = tone === "onDark" ? "bg-cream-100 text-forest-900" : "bg-green-700 text-white";
  const idle =
    tone === "onDark"
      ? "text-cream-100 ring-1 ring-inset ring-cream-100/40 hover:bg-white/10"
      : "text-ink ring-1 ring-inset ring-line hover:bg-green-50 hover:text-green-800";
  return (
    <nav aria-label={t("header.language")} className={className}>
      <ul className="flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <li key={l}>
            <a {...link(l)} className={`inline-flex min-h-tap items-center rounded-pill px-4 text-sm font-medium transition-colors duration-250 ${l === current ? active : idle}`}>
              {LOCALE_NAMES[l]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
