import type { ReactNode } from "react";
import { Leaf } from "@/components/ui/lucide";

/**
 * Frame of /uye-ol, /giris and the password screens: form card + (≥ lg) forest side panel with the member benefits.
 * Server component; the form itself is a client island passed as children.
 */
export function AuthShell({ eyebrow, title, lead, benefits, benefitsTitle, children }: { eyebrow?: string; title: string; lead?: string; benefits?: string[]; benefitsTitle?: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-page gap-6 px-gutter pb-section-tight pt-6 sm:pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
      <div className="rounded-tile bg-surface p-6 shadow-xs ring-1 ring-line sm:p-10">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-eyebrow text-green-700">{eyebrow}</p>}
        <h1 className="mt-2 text-4xl text-ink">{title}</h1>
        {lead && <p className="mt-3 max-w-xl text-lg text-ink-muted">{lead}</p>}
        <div className="mt-8">{children}</div>
      </div>
      {benefits && benefits.length > 0 && (
        <aside className="relative isolate hidden overflow-hidden rounded-tile bg-gradient-forest-deep p-10 text-cream-100 shadow-long lg:block">
          <Leaf size={260} aria-hidden="true" className="absolute -bottom-12 -right-10 -z-10 rotate-12 text-cream-100/10" />
          {benefitsTitle && <h2 className="text-2xl text-cream-50">{benefitsTitle}</h2>}
          <ul className="mt-6 flex flex-col gap-4">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3 text-cream-100">
                <Leaf size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-lime-200" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
