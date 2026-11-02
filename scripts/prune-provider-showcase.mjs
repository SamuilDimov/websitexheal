import { readdir, rm, rmdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { PROVIDER_SHOWCASE_ASSETS, isProviderShowcaseAsset, providerSiteMode } from "./provider-site-mode.mjs";

// Runs after `next build`. public/ is copied into the export as-is, so a
// minimal export still contains the workspace screenshots and videos until
// they are removed here.
const mode = providerSiteMode();
const exportRoot = path.resolve(process.env.EXPORT_DIR ?? process.env.NEXT_DIST_DIR ?? "out");

if (mode === "full") {
  console.log("Provider site: full. All provider assets kept.");
} else {
  const files = (await readdir(exportRoot, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(exportRoot, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"))
    .filter(isProviderShowcaseAsset);
  for (const file of files) await rm(path.join(exportRoot, file));
  // Drop directories the removal emptied; ones with kept files stay.
  for (const entry of PROVIDER_SHOWCASE_ASSETS.filter((item) => item.endsWith("/"))) {
    await rmdir(path.join(exportRoot, entry)).catch(() => {});
  }
  console.log(`Provider site: minimal. Removed ${files.length} provider showcase asset(s) from ${path.relative(process.cwd(), exportRoot)}/.`);
}
