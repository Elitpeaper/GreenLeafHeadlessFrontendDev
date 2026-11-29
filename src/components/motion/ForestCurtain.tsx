import type { CSSProperties } from "react";
import "./curtain.css";

/**
 * K-308 loading screen (K-287 option D, chosen by the user): forest curtain + paper-cut leaves + the official Greenleaf
 * logo on a white plate (logo untouched, always on white) + the signature stripes. Server component, no JS of its own:
 *   - first full load of the session: html[data-splash] (boot script) → covers from the first paint, lifts by itself
 *     (pure CSS, so it can never stick); the home hero entrance waits for it (curtain.css).
 *   - client navigation slower than the threshold: html[data-nav-pending] → rises from below; html[data-nav-leaving] →
 *     lifts away (runtime.ts sets both).
 * Decorative (aria-hidden); the page underneath is never moved or hidden from assistive tech (CLS 0).
 */
const PAPER = "M0 0 C 40 -30 46 -110 0 -160 C -46 -110 -40 -30 0 0 Z";
const PAPERS = [
  { w: "clamp(70px, 13vmin, 150px)", x: "14%", y: "18%", r: "-28deg", fx: "-30vw", fy: "-10vh", fill: "var(--color-cream-200)" },
  { w: "clamp(90px, 18vmin, 200px)", x: "66%", y: "10%", r: "34deg", fx: "30vw", fy: "-20vh", fill: "var(--color-lime-200)" },
  { w: "clamp(60px, 11vmin, 120px)", x: "76%", y: "60%", r: "142deg", fx: "25vw", fy: "30vh", fill: "var(--color-cream-100)" },
  { w: "clamp(50px, 9vmin, 100px)", x: "20%", y: "66%", r: "-150deg", fx: "-25vw", fy: "25vh", fill: "var(--color-brand-lime)" },
];

const vars = (v: Record<string, string | number>) => v as CSSProperties;

export function ForestCurtain() {
  return (
    <div data-curtain="" aria-hidden="true">
      {PAPERS.map((p, n) => (
        <svg
          key={n}
          data-curtain-paper=""
          viewBox="-50 -170 100 180"
          focusable="false"
          style={vars({ "--i": n, "--w": p.w, "--x": p.x, "--y": p.y, "--r": p.r, "--fx": p.fx, "--fy": p.fy })}
        >
          <path d={PAPER} fill={p.fill} />
          <path d="M0 -8 C 2 -60 2 -110 0 -150" fill="none" stroke="var(--color-forest-900)" strokeOpacity={0.18} strokeWidth={2.5} strokeLinecap="round" />
        </svg>
      ))}
      <div data-curtain-logo="">
        {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG, must paint with the first frame */}
        <img src="/brand/greenleaf-logo.svg" alt="" width={914} height={184} decoding="sync" />
      </div>
      <span data-curtain-stripes="">
        <span style={vars({ "--i": 0 })} />
        <span style={vars({ "--i": 1 })} />
        <span style={vars({ "--i": 2 })} />
      </span>
    </div>
  );
}
