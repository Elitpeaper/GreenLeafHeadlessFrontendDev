import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { TintBackdrop } from "./TintBackdrop";

/**
 * Hover tint zone (K-066 / K-075, rebuilt for K-297; hareket.md §29). Server component — tint-zone.ts (started by the
 * global MotionRuntime) handles the events, so no client JS and no hook are needed.
 *
 *   <RecolorZone as="section">                          any area that may tint
 *     <a {...accentTriggerProps(p.accent)}>…</a>         trigger with palette (data-tint)
 *   </RecolorZone>
 *   <RecolorZone link={["header-accent"]}>              mirrored on another element's own <TintBackdrop />
 *
 * Only opacity is animated (two backdrop layers); no custom property is inherited or transitioned.
 * Off on touch; hidden under prefers-contrast: more / forced colours (motion.css).
 */
export function RecolorZone({
  kind,
  link,
  as: Tag = "div",
  className,
  style,
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & {
  /** label only (kept for the motion lab): "menu" | "showcase" | … */
  kind?: string;
  /** ids of elements that mirror the zone; each needs its own <TintBackdrop /> as first child */
  link?: string[];
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <Tag
      {...rest}
      data-tint-zone={kind ?? ""}
      data-tint-link={link?.join(" ") || undefined}
      className={`relative isolate ${className ?? ""}`}
      style={style}
    >
      <TintBackdrop />
      {children}
    </Tag>
  );
}
