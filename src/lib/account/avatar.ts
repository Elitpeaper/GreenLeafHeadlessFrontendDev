/**
 * Profile photo pipeline (K-376 §3.5), browser only. Pick -> validate -> crop (react-easy-crop dialog) -> canvas re-encode.
 * Re-encoding drops EXIF/GPS (KVKK) and the raw file is never stored. Output: 512 px webp + 96 px thumb data URL.
 */
import type { AccountErrorCode } from "./types";

export const AVATAR_MAX_BYTES = 10 * 1024 * 1024;
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** null = fine. HEIC/HEIF are rejected on purpose (most browsers cannot decode them). */
export function validateAvatarFile(file: File): Extract<AccountErrorCode, "file-too-large" | "file-type"> | null {
  if (!ALLOWED.has(file.type) || /\.(heic|heif)$/i.test(file.name)) return "file-type";
  if (file.size > AVATAR_MAX_BYTES) return "file-too-large";
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("decode"));
    img.src = src;
  });
}

function draw(img: HTMLImageElement, area: CropArea, size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, size, size);
  return canvas;
}

const toBlob = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/webp", quality));

/** `area` is react-easy-crop's `croppedAreaPixels` (pixels of the natural image). */
export async function renderAvatar(objectUrl: string, area: CropArea): Promise<{ image: Blob; thumb: string }> {
  const img = await loadImage(objectUrl);
  const image = await toBlob(draw(img, area, 512), 0.85);
  const small = draw(img, area, 96);
  let thumb = small.toDataURL("image/webp", 0.8);
  for (const q of [0.6, 0.45, 0.3]) {
    if (thumb.length <= 8200) break;
    thumb = small.toDataURL("image/webp", q);
  }
  return { image, thumb };
}
