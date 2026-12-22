import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "@/lib/i18n/Link";
import { TextureGrain } from "@/components/illustrations";
import { isPagePassive } from "@/config/page-status";
import { getLocale } from "#i18n-runtime";
import { INTL_TAGS } from "@/lib/i18n/config";
import type { OpeningData, OpeningImage } from "@/lib/opening";
import type { ProductSummary } from "@/lib/products";

/**
 * Opening trailer markup. Server component: every scene S0–S7 is in
 * the first HTML, in reading order. Two CSS layouts (opening.css):
 *  - film   (html[data-motion="on"]): one sticky/fixed stage, scenes stacked; S2 is the resting first frame,
 *           S3–S7 wait at opacity 0 for the GSAP timeline (timeline.ts). Never hidden from assistive tech.
 *  - static (reduced tier, ?motion=off, no JS, chunk failure): S2 logo + title, S5 owner card, S6 "opened" + products,
 *           S7 links as plain blocks; decorative scenes (S0 line, S1 leaves, S3 words, S4 numbers) are not shown.
 * The official logo is used untouched; only its wrapper moves. Paper leaves are separate shapes, not part of the logo.
 */

export type OpeningCounts = { products: number; categories: number; brands: number };

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* Paper leaf: same cut as the curtain (viewBox -50 -170 100 180, stem at the origin). */
const PAPER = "M0 0 C 40 -30 46 -110 0 -160 C -46 -110 -40 -30 0 0 Z";
const FILL = ["var(--color-brand-green)", "var(--color-brand-lime)", "var(--color-brand-blue)"] as const;
/** Resting frame of the 14 leaves (% of the stage), around the edges so the centre stays free for the logo. */
const LEAVES: Array<[x: number, y: number, r: number, w: number, c: 0 | 1 | 2]> = [
  [6, 16, -30, 9, 1],
  [17, 6, 40, 6, 0],
  [86, 9, 25, 10, 2],
  [95, 33, 120, 7, 0],
  [3, 50, -100, 7, 2],
  [9, 82, -150, 11, 0],
  [27, 93, 160, 6, 1],
  [71, 91, 200, 8, 2],
  [90, 76, 140, 11, 1],
  [97, 58, 80, 6, 0],
  [40, 3, 10, 5, 2],
  [61, 5, -20, 6, 1],
  [21, 31, -60, 5, 0],
  [79, 27, 50, 5, 1],
];

/**
 * Rainforest spots (S6): where each packshot lives around the closing title.
 *  hang  = swings on a vine from the top edge (y = product centre)
 *  water = drops into the warm pool and sits half under the surface, steam rising
 *  perch = lands on a rock or ledge
 * x / y are percentages of the stage; mx / my the phone spot (only the first four play there).
 */
type Spot = { place: "hang" | "water" | "perch"; x: number; y: number; mx: number; my: number; r: number };
const SPOTS: Spot[] = [
  { place: "hang", x: 66, y: 30, mx: 74, my: 27, r: 6 },
  { place: "water", x: 14, y: 81, mx: 24, my: 82, r: -5 },
  { place: "perch", x: 22, y: 58, mx: 78, my: 76, r: -8 },
  { place: "hang", x: 86, y: 22, mx: 24, my: 24, r: -5 },
  { place: "water", x: 34, y: 87, mx: 0, my: 0, r: 7 },
  { place: "hang", x: 77, y: 44, mx: 0, my: 0, r: 4 },
  { place: "perch", x: 91, y: 80, mx: 0, my: 0, r: 9 },
  { place: "water", x: 53, y: 90, mx: 0, my: 0, r: -4 },
];

const optimised = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`;

export function OpeningScenes({
  mode,
  data,
  products,
  counts,
  headingId,
}: {
  mode: "pin" | "modal";
  data: OpeningData;
  products: ProductSummary[];
  counts: OpeningCounts;
  headingId: string;
}) {
  const fmt = new Intl.NumberFormat(INTL_TAGS[getLocale()]);
  const Title = mode === "pin" ? "h1" : "h2";
  const Sub = mode === "pin" ? "h2" : "h3";
  const packs = products.filter((p) => p.image).slice(0, SPOTS.length);
  const stats = (
    [
      ["products", counts.products, data.stats.products],
      ["categories", counts.categories, data.stats.categories],
      ["brands", counts.brands, data.stats.brands],
    ] as const
  ).filter(([, v]) => v > 0);
  const statSentence = data.stats.sentence
    .replace("{products}", fmt.format(counts.products))
    .replace("{categories}", fmt.format(counts.categories))
    .replace("{brands}", fmt.format(counts.brands));
  const nameWords = data.owner.name.split(/\s+/).filter(Boolean);
  const secondary = isPagePassive(data.cta.secondary.href) ? null : data.cta.secondary;
  const chars = Array.from(data.brandWord);
  const lastDot = (w: string) => (
    <>
      {w}
      <span className="op-dot">.</span>
    </>
  );

  return (
    <div data-op-stage="">
      {/* ground: forest gradient + film grain (6 %) + vignette; the shade layer lifts in S7 ("lights on") */}
      <div data-op-ground="" aria-hidden="true">
        <TextureGrain strength={0.06} className="op-fill" />
        <span data-op="shade" />
      </div>

      {/* S4 flashes: category photos glow for a moment behind each number */}
      <div data-op-flashes="" aria-hidden="true">
        {data.flash.slice(0, stats.length).map((p, i) => (
          <span key={p.src + i} data-op-flash="">
            <Photo image={p} sizes="100vw" decorative />
          </span>
        ))}
      </div>

      {/* S1 paper leaves (decor) */}
      <div data-op-leaves="" aria-hidden="true">
        {LEAVES.map(([x, y, r, w, c], i) => {
          const a = (i / LEAVES.length) * Math.PI * 2 + 0.4;
          const cx = `${(50 - x).toFixed(1)}cqw`;
          const cy = `${(50 - y).toFixed(1)}cqh`;
          return (
            <span
              key={i}
              data-op-leaf=""
              style={vars({
                "--x": `${x}%`,
                "--y": `${y}%`,
                "--r": `${r}deg`,
                "--w": `${w}vmin`,
                "--i": i,
                "--cx": cx,
                "--cy": cy,
                "--fx": `calc(${cx} + ${(Math.cos(a) * 70).toFixed(1)}cqmax)`,
                "--fy": `calc(${cy} + ${(Math.sin(a) * 70).toFixed(1)}cqmax)`,
                "--fr": `${(i % 2 ? 1 : -1) * (220 + i * 17)}deg`,
              })}
            >
              <svg viewBox="-50 -170 100 180" focusable="false">
                <path d={PAPER} fill={FILL[c]} />
                <path d="M0 -8 C 2 -60 2 -110 0 -150" fill="none" stroke="var(--color-forest-950)" strokeOpacity={0.22} strokeWidth={2.5} strokeLinecap="round" />
              </svg>
            </span>
          );
        })}
      </div>
      <span data-op="glow" aria-hidden="true" />

      {/* S0 + S2: the resting first frame (also the no-JS / reduced first block) */}
      <div data-op-scene="s2">
        <p data-op="date" className="op-eyebrow">
          <time dateTime={data.openingDate}>{data.dateLabel}</time>
        </p>
        <span data-op="logo" aria-hidden="true">
          <span data-op-logo-roll="">
            <Image src="/brand/greenleaf-mark.svg" alt="" width={148} height={148} loading="eager" unoptimized draggable={false} />
          </span>
        </span>
        <Title id={headingId} className="op-brand">
          <span className="sr-only">{data.headline}</span>
          <span aria-hidden="true" className="op-brand-word">
            {chars.map((ch, i) => (
              <span key={i} data-op-char="" style={vars({ "--i": i })}>
                {ch}
              </span>
            ))}
          </span>
        </Title>
        <span data-op="line" aria-hidden="true" />
        <p data-op="tagline" className="op-tagline">
          {data.tagline}
        </p>
      </div>

      {/* S3 journey: giant words, a photo flows inside the letters (SVG clip, the text itself is sr-only) */}
      <div data-op-scene="s3">
        <p className="sr-only">{data.journey.sentence}</p>
        <JourneyWord id={`${headingId}-o`} part="origin" word={data.journey.origin} photo={data.journey.originPhoto} />
        <JourneyWord id={`${headingId}-d`} part="destination" word={data.journey.destination} photo={data.journey.destinationPhoto} />
      </div>

      {/* S4 scale: three numbers from the data (same source as the counter band) */}
      <div data-op-scene="s4">
        <p className="sr-only">{statSentence}</p>
        {stats.map(([key, value, label]) => (
          <div key={key} data-op-stat="" aria-hidden="true">
            <span data-op-num="" data-value={value} style={vars({ minWidth: `${fmt.format(value).length}ch` })}>
              {fmt.format(value)}
            </span>
            <span className="op-stat-label">{label}</span>
          </div>
        ))}
      </div>

      {/* S5 the face: franchise owner */}
      <div data-op-scene="s5">
        <div data-op="frame">
          {data.owner.photo ? (
            <span data-op="portrait">
              <Photo image={data.owner.photo} sizes="(min-width: 1024px) 34vw, 60vw" />
            </span>
          ) : (
            <span data-op="portrait" className="op-monogram" aria-hidden="true">
              {data.owner.initials}
            </span>
          )}
        </div>
        <div className="op-owner-text">
          <Sub className="op-owner-name">
            {nameWords.map((w, i) => (
              <span key={i} data-op-line="">
                <span>{w}</span>{" "}
              </span>
            ))}
          </Sub>
          <p data-op="owner-meta" className="op-owner-title">
            {data.owner.title}
          </p>
          {data.owner.quote && (
            <blockquote data-op="owner-meta" className="op-owner-quote">
              <p>“{data.owner.quote}”</p>
            </blockquote>
          )}
        </div>
      </div>

      {/* S6 the products arrive in a rainforest: some swing on vines, some drop into the warm pool, some land on rocks */}
      <div data-op-scene="s6">
        {data.jungle && (
          <div data-op="jungle" aria-hidden="true">
            {/* src is attached when the film is built: the photo never competes with the first paint */}
            {/* eslint-disable-next-line @next/next/no-img-element -- deferred on purpose; the src already goes through the image optimiser */}
            <img data-src={optimised(data.jungle.src)} alt="" decoding="async" draggable={false} />
            <span className="op-jungle-shade" />
          </div>
        )}
        <ul data-op-packs="" aria-hidden="true">
          {packs.map((p, i) => {
            const s = SPOTS[i]!;
            return (
              <li
                key={p.id}
                data-op-pack=""
                data-op-place={s.place}
                data-op-mobile={i < 4 ? "" : undefined}
                style={vars({ "--x": `${s.x}%`, "--y": `${s.y}%`, "--yy": s.y, "--mx": `${s.mx}%`, "--my": `${s.my}%`, "--myy": s.my, "--r": `${s.r}deg`, "--i": i })}
              >
                <span data-op-swing="">
                  {s.place === "hang" && <span data-op-vine="" />}
                  <span data-op-body="">
                    <Image src={p.image!.src} alt="" fill sizes="(min-width: 1024px) 150px, 96px" fetchPriority="low" draggable={false} />
                  </span>
                  {s.place === "water" && (
                    <>
                      <svg data-op-ripple="" viewBox="0 0 200 60" aria-hidden="true" focusable="false">
                        <ellipse cx="100" cy="30" rx="60" ry="9" />
                        <ellipse cx="100" cy="30" rx="88" ry="15" />
                      </svg>
                      <svg data-op-steam="" viewBox="0 0 120 160" aria-hidden="true" focusable="false">
                        <path d="M30 150c-14-22 14-34 0-58s14-38 4-62" />
                        <path d="M62 152c-14-24 16-38 2-64s12-40 4-70" />
                        <path d="M92 150c-12-20 12-32 0-54s12-34 4-58" />
                      </svg>
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="op-finale">
          <span data-op="kicker" className="op-kicker">
            {data.finale.kicker}
          </span>{" "}
          <span data-op="word" className="op-word">
            {lastDot(data.finale.word)}
          </span>
        </p>
      </div>

      {/* S7 lights on: the store begins */}
      <div data-op-scene="s7">
        <p className="op-lead">{data.finale.lead}</p>
        <div className="op-ctas">
          <a href={data.cta.primary.href} data-op-cta="store" className="op-cta-primary">
            {data.cta.primary.label}
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M12 5v14M5 12l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          {secondary && (
            <Link href={secondary.href} className="op-cta-secondary">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>

      {/* letterbox bars; the bottom one carries the skip link (pin) and the decorative timecode */}
      <span data-op-bar="top" aria-hidden="true" />
      <div data-op-bar="bottom">
        {mode === "pin" && (
          <a href="#acilis-son" data-op-skip="" className="op-skip">
            {data.labels.skipIntro}
          </a>
        )}
        <span className="op-scroll" aria-hidden="true">
          {mode === "pin" ? data.labels.scroll : null}
        </span>
        <span className="op-timecode" aria-hidden="true">
          <span data-op-time="">00:00:00</span> / {data.labels.timecode}
        </span>
      </div>
    </div>
  );
}

function Photo({ image, sizes, decorative = false }: { image: OpeningImage; sizes: string; decorative?: boolean }) {
  return (
    <Image
      src={image.src}
      alt={decorative ? "" : image.alt}
      fill
      sizes={sizes}
      fetchPriority="low"
      placeholder={image.blurDataURL ? "blur" : "empty"}
      blurDataURL={image.blurDataURL}
      className="op-photo"
      draggable={false}
    />
  );
}

/**
 * Giant word with a photo inside its letters. The text is fitted to the viewBox (textLength), so it never overflows at
 * 360 px. The image href is attached by the client only when the timeline is built (data-href): no download before the
 * trailer needs it. Until then (and without the photo) the letters are a cream outline.
 */
function JourneyWord({ id, part, word, photo }: { id: string; part: "origin" | "destination"; word: string; photo: OpeningImage | null }) {
  const len = Math.min(960, Math.max(420, word.length * 92));
  const text = (extra: Record<string, string | number>) => (
    <text x="500" y="168" textAnchor="middle" textLength={len} lengthAdjust="spacingAndGlyphs" className="op-journey-text" {...extra}>
      {word}
    </text>
  );
  return (
    <svg data-op={part} viewBox="0 0 1000 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={id}>{text({})}</clipPath>
      </defs>
      {photo && (
        <g clipPath={`url(#${id})`}>
          <image data-href={optimised(photo.src)} x="0" y="-140" width="1000" height="500" preserveAspectRatio="xMidYMid slice" />
        </g>
      )}
      {text({ fill: "none", stroke: "var(--color-cream-100)", strokeOpacity: 0.55, strokeWidth: 2 })}
    </svg>
  );
}
