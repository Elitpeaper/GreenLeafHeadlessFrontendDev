import { C, Part, Svg, leafD, type IllustrationProps } from "./base";

/**
 * Hairline flow lines: thin, open strokes that read as wind, water and growing stems.
 * Built for <ScrollSvg mode="draw drift">: every stroke is drawn with the scroll and the whole line drifts sideways,
 * so scrolling back up rewinds them. Strokes keep their width at any size (non-scaling stroke).
 * Decorative only; place them in empty edges of a section, never across text.
 */

const hair = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;

/** Two nested arcs meeting at a sharp tip; the inner one curls back like a breaking wave. */
export function FlowSwash({ interact = "draw", ...p }: IllustrationProps) {
  return (
    <Svg viewBox="0 0 600 300" name="flow-swash" interact={interact} {...p}>
      <Part n="outer">
        <path d="M2 232C130 70 340 8 500 120C548 154 590 210 578 252C566 290 520 270 486 214C468 184 452 166 430 156" stroke={C.blue} strokeOpacity={0.7} strokeWidth={1.4} {...hair} />
      </Part>
      <Part n="inner" i={1}>
        <path d="M2 232C150 118 320 74 452 176C478 196 500 206 504 186C507 170 494 156 476 146" stroke={C.green} strokeOpacity={0.6} strokeWidth={1.2} {...hair} />
      </Part>
      <Part n="echo" i={2}>
        <path d="M40 252C190 150 330 128 430 196" stroke={C.lime} strokeOpacity={0.55} strokeWidth={1} {...hair} />
      </Part>
    </Svg>
  );
}

/** A long S-shaped stem with outlined leaves along it. */
export function FlowVine({ interact = "draw", ...p }: IllustrationProps) {
  const leaves: [number, number, number, number][] = [
    [128, 236, -62, 34],
    [218, 168, 48, 30],
    [318, 118, -40, 38],
    [420, 82, 64, 30],
    [512, 46, -30, 26],
  ];
  return (
    <Svg viewBox="0 0 620 300" name="flow-vine" interact={interact} {...p}>
      <Part n="stem">
        <path d="M6 290C90 268 150 214 196 180C260 132 300 124 360 104C440 78 520 48 612 8" stroke={C.green} strokeOpacity={0.7} strokeWidth={1.4} {...hair} />
      </Part>
      {leaves.map(([x, y, r, l], i) => (
        <Part key={i} n="leaf" i={i + 1} o="0% 100%">
          <g transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d={leafD(l, l * 0.42)} stroke={i % 2 ? C.blue : C.green} strokeOpacity={0.65} strokeWidth={1.1} {...hair} />
            <path d={`M0 0V${-l * 0.8}`} stroke={i % 2 ? C.blue : C.green} strokeOpacity={0.45} strokeWidth={0.9} {...hair} />
          </g>
        </Part>
      ))}
    </Svg>
  );
}

/** A tendril that loops once and runs on, with a parallel echo line. */
export function FlowTendril({ interact = "draw", ...p }: IllustrationProps) {
  return (
    <Svg viewBox="0 0 600 220" name="flow-tendril" interact={interact} {...p}>
      <Part n="line">
        <path d="M0 150C90 150 140 58 214 58C270 58 296 112 260 136C226 158 194 124 218 102C246 78 300 98 340 138C390 186 480 196 600 146" stroke={C.lime} strokeOpacity={0.75} strokeWidth={1.4} {...hair} />
      </Part>
      <Part n="echo" i={1}>
        <path d="M0 176C110 176 170 96 230 92M352 168C410 208 500 214 600 176" stroke={C.blue} strokeOpacity={0.55} strokeWidth={1} {...hair} />
      </Part>
    </Svg>
  );
}
