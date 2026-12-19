declare module "smoothscroll-for-websites" {
  interface SmoothScrollOptions {
    frameRate?: number;
    animationTime?: number;
    stepSize?: number;
    pulseAlgorithm?: boolean;
    pulseScale?: number;
    pulseNormalize?: number;
    accelerationDelta?: number;
    accelerationMax?: number;
    keyboardSupport?: boolean;
    arrowScroll?: number;
    fixedBackground?: boolean;
    excluded?: string;
  }
  interface SmoothScrollFn {
    (options?: SmoothScrollOptions): void;
    destroy(): void;
  }
  const SmoothScroll: SmoothScrollFn;
  export default SmoothScroll;
}
