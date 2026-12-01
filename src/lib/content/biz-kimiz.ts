/**
 * K-315: typed, server-side access to data/content/biz-kimiz.tr.json (the only module that reads it).
 * Empty fields are valid: the page hides or marks the matching block. Client components import types only.
 */
import raw from "@data/content/biz-kimiz.tr.json";
import { getStockImage } from "@/lib/images";

export interface Photo {
  src: string;
  alt: string;
}

export interface GalleryItem extends Photo {
  caption?: string;
  category?: string;
  blurDataURL?: string;
}

interface BizKimizFile {
  /** true while the file holds lorem ipsum: the page is noindex. Set to false with the real content. */
  placeholder: boolean;
  owner: { name: string; photo: Photo | null; message: string[] };
  story: string[];
  milestones: Array<{ year: string; title: string; text?: string }>;
  team: Array<{ name: string; role: string; photo?: Photo | null }>;
  gallery: { items: GalleryItem[]; fallbackSlots: string[] };
}

const data = raw as unknown as BizKimizFile;

export function getBizKimiz() {
  /** false = the owner's own photos have not arrived, licensed nature photos stand in. */
  const own = data.gallery.items.length > 0;
  const items: GalleryItem[] = own
    ? data.gallery.items
    : data.gallery.fallbackSlots.flatMap((slot) => {
        const p = getStockImage(slot);
        return p ? [{ src: p.src, alt: p.alt, blurDataURL: p.blurDataURL }] : [];
      });
  return { placeholder: data.placeholder, owner: data.owner, story: data.story, milestones: data.milestones, team: data.team, gallery: { own, items } };
}
