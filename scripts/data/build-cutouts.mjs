// Lists local product packshots whose background is transparent (all four corners clear).
// Scenes that place products straight on a photo use only these; others keep their card or frame.
// Output: data/content/cutout-packshots.json. Run after the image step: npm run data:cutouts
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve("public/products");
const images = [];
for (const dir of fs.readdirSync(root).sort()) {
  const file = path.join(root, dir, "main.webp");
  if (!fs.existsSync(file)) continue;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const alpha = (x, y) => data[(y * info.width + x) * 4 + 3];
  const w = info.width - 3;
  const h = info.height - 3;
  if ([alpha(2, 2), alpha(w, 2), alpha(2, h), alpha(w, h)].every((a) => a < 10)) images.push(`/products/${dir}/main.webp`);
}
fs.writeFileSync("data/content/cutout-packshots.json", JSON.stringify({ images }, null, 2) + "\n");
console.log(`${images.length} cutout packshots`);
