// Turns every image in image-originals/ into resized WebP files in public/.
// Run `npm run images` after adding or replacing an original. Finished images
// are skipped; use `npm run images -- --force` to redo them all.
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { variantPath, variantWidths } from "../src/utils/imageWidths.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const originals = path.join(root, "image-originals");
const publicDir = path.join(root, "public");
const manifestPath = path.join(root, "src/data/images.json");
const favicon = "/assets/ukLogo.png";

const files = (await fs.readdir(originals, { recursive: true }))
  .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
  .map((f) => "/" + f.replaceAll("\\", "/"))
  .sort();

const force = process.argv.includes("--force");
const modified = async (file) => (await fs.stat(file).catch(() => null))?.mtimeMs ?? 0;
const isDone = async (input, output) =>
  !force && (await modified(output)) > (await modified(input));

const manifest = {};
let written = 0;

const optimize = async (src) => {
  const input = path.join(originals, src);
  await fs.mkdir(path.dirname(path.join(publicDir, src)), { recursive: true });

  if (src === favicon) {
    const output = path.join(publicDir, src);
    if (await isDone(input, output)) return;
    await sharp(input).resize(192).png({ palette: true }).toFile(output);
    written++;
    return;
  }

  // autoOrient reports the size after applying the camera's rotation flag
  const { autoOrient } = await sharp(input).metadata();
  manifest[src] = [autoOrient.width, autoOrient.height];

  for (const width of variantWidths(autoOrient.width)) {
    const output = path.join(publicDir, variantPath(src, width));
    if (await isDone(input, output)) continue;
    await sharp(input)
      .rotate()
      .resize(width)
      .webp({ quality: 84, smartSubsample: true })
      .toFile(output);
    written++;
  }
};

// Leave some cores free: a few of the originals are very large.
const queue = [...files];
const workers = Math.max(1, Math.min(4, os.availableParallelism() - 2));
sharp.concurrency(1);
await Promise.all(
  Array.from({ length: workers }, async () => {
    while (queue.length) await optimize(queue.shift());
  })
);

const sorted = Object.keys(manifest).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(manifest[k])}`);
await fs.mkdir(path.dirname(manifestPath), { recursive: true });
await fs.writeFile(manifestPath, `{\n${sorted.join(",\n")}\n}\n`);
console.log(`${files.length} originals, ${written} files written`);
