import data from "@data/content/cutout-packshots.json";

const CUTOUTS = new Set<string>(data.images);

/** True when the packshot has a transparent background and can sit directly on a photo. */
export const isCutout = (src: string | null | undefined): boolean => !!src && CUTOUTS.has(src);
