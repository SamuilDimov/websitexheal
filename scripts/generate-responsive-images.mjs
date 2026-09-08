import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Static export has no image optimizer. Generate actual smaller files, not just sizes hints.
const root = path.resolve("public");
const portraits = ["trifon.png", "kalin.png", "kristiyan.png", "nikolay-k.png", "rayna.jpg", "nikolay-m.png"].map((file) => `images/${file}`);
const sources = [
  "images/closing-phone.webp", "images/provider-workspace-laptop.webp",
  "images/screens-hero.webp", "images/provider-workspace.webp",
  ...portraits,
  ...(await readdir("public/images/blog")).filter((file) => /\.(png|jpe?g|webp)$/.test(file)).map((file) => `images/blog/${file}`),
  ...(await readdir("public/images/screenshots")).filter((file) => /\.(png|jpe?g|webp)$/.test(file)).map((file) => `images/screenshots/${file}`),
];
await mkdir("public/images/optimized", { recursive: true });
const manifest = {};
for (const source of sources.sort()) {
  const image = sharp(path.join(root, source));
  const metadata = await image.metadata();
  const sizes = portraits.includes(source) ? [72, 144, 384] : source === "images/closing-phone.webp" ? [256, 384, 512, 768, 1280] : [384, 768, 1280];
  const widths = [...new Set(sizes.map((width) => Math.min(width, metadata.width)))];
  const variants = [];
  for (const width of widths) {
    const target = `/images/optimized/${source.replace(/^images\//, "").replaceAll("/", "-").replace(/\.[^.]+$/, "")}-${width}.webp`;
    await image.clone().rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(root, target));
    variants.push({ src: target, width });
  }
  manifest[`/${source}`] = { width: metadata.width, height: metadata.height, variants };
}
await writeFile("src/data/responsive-images.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Generated responsive WebP variants for ${sources.length} images.`);
