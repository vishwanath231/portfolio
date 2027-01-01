// Saves a cut-out portrait (a PNG with a transparent background) for the site.
// Re-encodes only: no cropping, retouching or colour changes.
//   npm run portrait -- "My new portrait.png"
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const source = process.argv[2];
if (!source) throw new Error('Name the file: npm run portrait -- "My new portrait.png"');
const { width, height, hasAlpha } = await sharp(source).metadata();
if (!hasAlpha) throw new Error("The portrait needs a transparent background.");

const target = fileURLToPath(new URL("../public/media/portrait.webp", import.meta.url));
const { size } = await sharp(source).webp({ quality: 94, alphaQuality: 100, smartSubsample: true }).toFile(target);
console.log(`public/media/portrait.webp ${width}x${height}, ${Math.round(size / 1024)}KB`);
