// Builds the small WebP thumbnails the contact sheet shows, from the full photos in public/photos.
// Run after adding or replacing a photo: npm run photos
// Static export has no image server, so resizing happens here, once, instead of on each request.
import { readdir, mkdir, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp";

const SRC = "public/photos";
const OUT = join(SRC, "thumbs");
const WIDTH = 480; // about 200 CSS px on screen, sharp on a 2x display

await mkdir(OUT, { recursive: true });
for (const file of await readdir(SRC)) {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
  const from = join(SRC, file);
  const to = join(OUT, `${parse(file).name}.webp`);
  const thumbTime = await stat(to).then((s) => s.mtimeMs, () => 0);
  if (thumbTime >= (await stat(from)).mtimeMs) continue; // already up to date
  await sharp(from).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 72 }).toFile(to);
  console.log(`thumbnail: ${to}`);
}
