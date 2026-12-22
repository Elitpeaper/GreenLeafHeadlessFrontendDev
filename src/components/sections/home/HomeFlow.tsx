import type { ReactNode } from "react";
import { ScrollSvg } from "@/components/motion";
import { FlowSwash, FlowTendril, FlowVine } from "@/components/illustrations";

const LINES = { swash: FlowSwash, vine: FlowVine, tendril: FlowTendril } as const;

export interface FlowLine {
  kind: keyof typeof LINES;
  /** Absolute placement inside the group (Tailwind classes: top/bottom, left/right, width). */
  place: string;
  /** Sideways drift direction; neighbouring lines use opposite signs so they cross while scrolling. */
  drift: 1 | -1;
  mirror?: boolean;
}

/**
 * Wraps a run of home sections and lays hairline flow lines over their edges. Each line is drawn with the scroll and
 * drifts sideways (ScrollSvg "draw drift"), so scrolling back up rewinds it. The layer is clipped to the group (no
 * horizontal scroll), ignores the pointer and is hidden below md, where the edges are too narrow.
 */
export function HomeFlow({ lines, children }: { lines: FlowLine[]; children: ReactNode }) {
  return (
    <div className="relative">
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] hidden overflow-hidden md:block">
        {lines.map((l, i) => {
          const Line = LINES[l.kind];
          return (
            <ScrollSvg key={i} mode="draw drift" data-drift={String(l.drift)} className={`absolute ${l.place}`}>
              <Line className={`h-auto w-full${l.mirror ? " -scale-x-100" : ""}`} />
            </ScrollSvg>
          );
        })}
      </div>
    </div>
  );
}
