/**
 * K-307 brand logos: official Greenleaf brand marks from greenleaf-global.com (brand strip, original sizes; K-102 official
 * imagery). Source files are cached in .cache/brands/big/<slug>.<ext> (download: see docs/tasarim/gorsel-kaynaklari.md).
 * Output: public/images/brands/<slug>.webp (trimmed, height <= 160 px) + data/content/brand-logos.json (src, size, source).
 *   node scripts/brands/build-logos.mjs
 */
import sharp from "sharp";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";

const SRC = ".cache/brands/big/";
const OUT = "public/images/brands/";
const SOURCE = {
  greenleaf: "1/2310271459nsy7W7UceO.png", pinkpoint: "1/2310271520bpBmHMUpXZ.png", marvisia: "1/2310271536tNlLvjbLmm.png",
  nilrich: "1/2310271647d0gk5pIXqA.png", sealuxe: "1/23102716586FfL9QkUMe.png", carich: "1/2310272003fjdRq5ugFl.png",
  miaorou: "1/23072811550LyCUDSnXh.png", ilife: "9627/2311221325wYOTaXDrdg.jpg", yuezhonggui: "9627/23112213441bfWTQOKHk.jpg",
  bluepoint: "9627/2311221454O8fxq2Q72L.jpg", yibeile: "9627/2311221606bJYriTaavd.jpg", maiweis: "9627/2311221628fbkEgLsDay.jpg",
  kardli: "9627/2311221725PvX8GwPgWU.jpg", jinghuxi: "9627/2311221749igl3nDt4U8.jpg",
};
mkdirSync(OUT, { recursive: true });
const out = {};
for (const f of readdirSync(SRC).sort()) {
  const slug = f.replace(/\.[a-z]+$/, "");
  // JPGs sit on white: flatten to white, trim the white margin; PNGs: trim transparent margin
  const img = sharp(SRC + f).flatten({ background: "#ffffff" }).trim({ background: "#ffffff", threshold: 12 });
  const { data, info } = await img.resize({ height: 160, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
  writeFileSync(`${OUT}${slug}.webp`, data);
  out[slug] = { src: `/images/brands/${slug}.webp`, width: info.width, height: info.height, source: `https://greenleaf-global.com/data/files/article/${SOURCE[slug]}` };
  console.log(slug, info.width, info.height, data.length);
}
writeFileSync("data/content/brand-logos.json", JSON.stringify(out, null, 1) + "\n");
