"use client";

import { usePathname } from "@/lib/i18n/client";
import type { ReactNode } from "react";

/** Renders children everywhere except the home page (footer PV/finder strip repeats the home tiles). */
export function HideOnHome({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}
