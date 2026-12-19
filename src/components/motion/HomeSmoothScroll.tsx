"use client";

import { useEffect } from "react";
import { startWheelSmooth } from "@/lib/motion/wheel-smooth";

/** Home page only: wheel smoothing (K-392, src/lib/motion/wheel-smooth.ts). Renders nothing. */
export function HomeSmoothScroll() {
  useEffect(() => startWheelSmooth(), []);
  return null;
}
