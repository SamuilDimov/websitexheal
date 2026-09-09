import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

// MapLibre 6 ships native module workers. Its import.meta-relative default URL
// is lost when Next bundles the main library, so serve matching worker modules
// from a versioned public directory instead.
const root = new URL("../node_modules/maplibre-gl/", import.meta.url);
const { version } = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
const publicPath = `/vendor/maplibre/${version}`;
const destination = new URL(`../public${publicPath}/`, import.meta.url);
await mkdir(destination, { recursive: true });
for (const file of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  await copyFile(new URL(`dist/${file}`, root), new URL(file, destination));
}
await copyFile(new URL("LICENSE.txt", root), new URL("LICENSE.txt", destination));
await writeFile(new URL("../src/data/map-assets.json", import.meta.url), JSON.stringify({ workerUrl: `${publicPath}/maplibre-gl-worker.mjs` }, null, 2) + "\n");
console.log(`Prepared MapLibre ${version} module workers.`);
