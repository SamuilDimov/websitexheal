import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Reuse the three paths of the official xHeal mark, without the wordmark.
const logo = await readFile(new URL("../public/images/logo.svg", import.meta.url), "utf8");
const paths = logo.match(/<path\b[^>]*\/>/g);
if (paths?.length !== 7) throw new Error("Unexpected xHeal logo structure");
const icon = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 104 104">
<rect width="104" height="104" rx="22" fill="#4764ff"/>
<g transform="translate(10 16.5)">${paths.slice(0, 3).join("")}</g>
</svg>`);
const root = new URL("../", import.meta.url);

for (const [file, size] of [
  ["public/favicon.png", 48],
  ["public/apple-touch-icon.png", 180],
  ["public/images/xheal-icon.png", 512],
]) {
  await sharp(icon).resize(size, size).png().toFile(new URL(file, root).pathname);
}
await sharp(Buffer.from(logo)).resize(750, 213).png()
  .toFile(new URL("public/images/logo-email.png", root).pathname);

// ICO supports PNG-encoded frames; include small and high-DPI browser sizes.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((size) => sharp(icon).resize(size, size).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((frame, index) => {
  const entry = 6 + index * 16;
  header[entry] = sizes[index];
  header[entry + 1] = sizes[index];
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(frame.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
await writeFile(new URL("src/app/favicon.ico", root), Buffer.concat([header, ...frames]));
console.log("Generated xHeal favicon, touch icon, sender icon, and email wordmark.");
