import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { isProviderShowcaseAsset } from "./provider-site-mode.mjs";

// Static export has no image optimizer. Generate actual smaller files, not just sizes hints.
const root = path.resolve("public");
const portraits = ["trifon.png", "kalin.png", "kristiyan.png", "nikolay-k.png", "rayna.jpg", "nikolay-m.png"].map((file) => `images/${file}`);
const workspace = (await readdir("public/images/professionals")).filter((file) => /\.(png|jpe?g|webp)$/.test(file)).map((file) => `images/professionals/${file}`);
const sources = [
  "images/closing-phone.webp", "images/closing-phone-dark.webp",
  "images/screens-hero.webp", "images/screens-hero-dark.webp",
  ...workspace,
  ...portraits,
  ...(await readdir("public/images/blog", { recursive: true })).filter((file) => /\.(png|jpe?g|webp)$/.test(file)).map((file) => `images/blog/${file}`),
  "images/products/xheal-provider-workspace-demo-poster.jpg",
  ...(await readdir("public/images/screenshots")).filter((file) => /\.(png|jpe?g|webp)$/.test(file)).map((file) => `images/screenshots/${file}`),
];
await mkdir("public/images/optimized", { recursive: true });
const manifest = {};
for (const source of sources.sort()) {
  const image = sharp(path.join(root, source));
  const metadata = await image.metadata();
  // Workspace screenshots are dense desktop UI shown wide; their text needs
  // the larger widths on high-density screens.
  const sizes = portraits.includes(source)
    ? [72, 144, 384]
    : source.startsWith("images/closing-phone")
      ? [256, 384, 512, 768, 1280, 1494]
      : workspace.includes(source)
        ? [640, 1280, 1920, 2560]
        : [384, 768, 1280];
  const widths = [...new Set(sizes.map((width) => Math.min(width, metadata.width)))];
  const variants = [];
  for (const width of widths) {
    const target = `/images/optimized/${source.replace(/^images\//, "").replaceAll("/", "-").replace(/\.[^.]+$/, "")}-${width}.webp`;
    await image.clone().rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(root, target));
    variants.push({ src: target, width });
  }
  manifest[`/${source}`] = { width: metadata.width, height: metadata.height, variants };
}
// Provider showcase images get their own manifest so a minimal build does
// not ship their paths (see scripts/provider-site-mode.mjs).
const split = (provider) => Object.fromEntries(Object.entries(manifest).filter(([key]) => isProviderShowcaseAsset(key.slice(1)) === provider));
await writeFile("src/data/responsive-images.json", `${JSON.stringify(split(false), null, 2)}\n`);
await writeFile("src/data/responsive-images-provider.json", `${JSON.stringify(split(true), null, 2)}\n`);
console.log(`Generated responsive WebP variants for ${sources.length} images.`);
