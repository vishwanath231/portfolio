// Saves a cut-out portrait (a PNG with a transparent background) for the site,
// in three sizes plus a WebP for browsers without AVIF.
// Re-encodes and scales only: no cropping, retouching or colour changes.
//   npm run portrait -- "My new portrait.png"
import sharp from "sharp";
import { fileURLToPath } from "node:url";

/** The same list as in components/Portrait.tsx. */
const widths = [480, 828, 1123];

const source = process.argv[2];
if (!source) throw new Error('Name the file: npm run portrait -- "My new portrait.png"');
const { width, hasAlpha } = await sharp(source).metadata();
if (!hasAlpha) throw new Error("The portrait needs a transparent background.");
if (width < widths.at(-1)) throw new Error(`The portrait needs to be at least ${widths.at(-1)} pixels wide.`);

const save = async (name, image) => {
  const { width, height, size } = await image.toFile(fileURLToPath(new URL(`../public/media/${name}`, import.meta.url)));
  console.log(`public/media/${name} ${width}x${height}, ${Math.round(size / 1024)}KB`);
};
await Promise.all([
  ...widths.map((w) => save(`portrait-${w}.avif`, sharp(source).resize(w).avif({ quality: 55 }))),
  save("portrait.webp", sharp(source).resize(widths.at(-1)).webp({ quality: 82 })),
]);
