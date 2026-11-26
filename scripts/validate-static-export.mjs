import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { isProviderShowcaseAsset, providerSiteMode } from "./provider-site-mode.mjs";

const exportRoot = path.resolve(process.env.EXPORT_DIR ?? "out");
const errors = [];

function fail(message) {
  errors.push(message);
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function internalRoute(publicPath) {
  if (publicPath === "/") return "/en";
  return `/en${publicPath}`;
}

async function collectHtml(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectHtml(entryPath);
      return entry.name.endsWith(".html") ? [entryPath] : [];
    }),
  );
  return files.flat();
}

for (const requiredFile of [
  "404.html",
  "en.html",
  "en.txt",
  "google9d80d9bffb68e2b1.html",
  "llms-full.txt",
  "llms.txt",
  "robots.txt",
  "sitemap.xml",
]) {
  if (!(await fileExists(path.join(exportRoot, requiredFile)))) {
    fail(`missing ${requiredFile}`);
  }
}

for (const retired of ["bg.html", "bg.txt", "bg"]) {
  if (await fileExists(path.join(exportRoot, retired))) {
    fail(`English-only export contains ${retired}`);
  }
}

const googleVerificationPath = path.join(
  exportRoot,
  "google9d80d9bffb68e2b1.html",
);
if (await fileExists(googleVerificationPath)) {
  const verification = (await readFile(googleVerificationPath, "utf8")).trim();
  if (
    verification !==
    "google-site-verification: google9d80d9bffb68e2b1.html"
  ) {
    fail("Google site verification file has unexpected content");
  }
}

const sitemapPath = path.join(exportRoot, "sitemap.xml");
if (await fileExists(sitemapPath)) {
  const sitemap = await readFile(sitemapPath, "utf8");
  const sitemapUrls = [...sitemap.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map(
    (match) => match[1].trim().replaceAll("&amp;", "&"),
  );

  if (sitemapUrls.length === 0) fail("sitemap.xml contains no URLs");

  for (const sitemapUrl of sitemapUrls) {
    const url = new URL(sitemapUrl);
    if (/^\/(en|bg)(?:\/|$)/.test(url.pathname)) {
      fail(`${url.pathname} must use the public English URL`);
    }
    const route = internalRoute(url.pathname);

    for (const extension of [".html", ".txt"]) {
      const artifact = path.join(exportRoot, `${route.slice(1)}${extension}`);
      if (!(await fileExists(artifact))) {
        fail(`${url.pathname} is missing ${path.relative(exportRoot, artifact)}`);
      }
    }
  }
}

const htmlFiles = await collectHtml(exportRoot);
for (const htmlFile of htmlFiles) {
  const html = await readFile(htmlFile, "utf8");
  if (html.includes("/_next/image")) {
    fail(`${path.relative(exportRoot, htmlFile)} depends on Next image optimization`);
  }
}

// Every heavy asset shipped in the export must be referenced by something in
// it. Unreferenced fonts and video fail the build; unreferenced images are
// reported so they can be pruned (image paths are sometimes assembled at
// runtime, so they only warn).
async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? collectFiles(entryPath) : [entryPath];
    }),
  );
  return files.flat();
}

const HEAVY_ASSET = /\.(mp4|webm|mov|woff2?|ttf|otf)$/i;
const IMAGE_ASSET = /\.(png|jpe?g|webp|avif|gif|svg)$/i;
const TEXT_SOURCE = /\.(html|css|js|mjs|txt|xml|json|webmanifest)$/i;

const allFiles = await collectFiles(exportRoot);
const corpus = (
  await Promise.all(
    allFiles
      .filter((file) => TEXT_SOURCE.test(file))
      .map((file) => readFile(file, "utf8")),
  )
).join("\n");

const unreferencedImages = [];
for (const file of allFiles) {
  const isHeavy = HEAVY_ASSET.test(file);
  const isImage = IMAGE_ASSET.test(file);
  if (!isHeavy && !isImage) continue;
  const publicPath = `/${path.relative(exportRoot, file).split(path.sep).join("/")}`;
  if (publicPath.startsWith("/_next/")) continue;
  // The hero frame sequence is addressed by pattern from HeroSequence.tsx.
  if (publicPath.startsWith("/images/hero-seq/")) continue;
  // A dark-theme recording is addressed by pattern from WorkspaceVideo.tsx and
  // ProTour.tsx: it ships only beside a light file that is referenced.
  const lightTwin = publicPath.replace(/-dark(\.[a-z0-9]+)$/i, "$1");
  if (lightTwin !== publicPath && publicPath.startsWith("/videos/") && corpus.includes(lightTwin)) continue;
  const referenced =
    corpus.includes(publicPath) ||
    corpus.includes(encodeURI(publicPath)) ||
    corpus.includes(publicPath.slice(1));
  if (referenced) continue;
  if (isHeavy) fail(`${publicPath} is shipped but referenced by nothing in the export`);
  else unreferencedImages.push(publicPath);
}
// The minimal provider site must not publish Provider Workspace pages, media
// or their paths. The full site must still contain them.
const providerMode = providerSiteMode();
const featurePages = (await readdir(path.join(exportRoot, "en/professionals")).catch(() => [])).filter((name) => name.endsWith(".html"));
const showcaseFiles = allFiles
  .map((file) => path.relative(exportRoot, file).split(path.sep).join("/"))
  .filter(isProviderShowcaseAsset);
if (providerMode === "minimal") {
  for (const page of featurePages) fail(`minimal provider site publishes /professionals/${page.replace(/\.html$/, "")}`);
  for (const file of showcaseFiles) fail(`minimal provider site ships ${file}`);
  // Showcase paths, other than the hero's kept Analytics screen.
  const showcasePaths = new Set(
    [...corpus.matchAll(/\/((?:images|videos)\/[\w./-]+)/g)].map((match) => match[1]).filter(isProviderShowcaseAsset),
  );
  for (const file of showcasePaths) fail(`minimal provider site export references /${file}`);
  for (const marker of ["/blog/xheal-provider-workspace", "Client-controlled sharing", "Practice analytics"]) {
    if (corpus.includes(marker)) fail(`minimal provider site export still contains "${marker}"`);
  }
  if (/(?<!images|videos)\/professionals\/[a-z]/.test(corpus)) fail("minimal provider site export links to a /professionals/ subpage");
} else {
  if (featurePages.length === 0) fail("full provider site is missing its feature pages");
  if (showcaseFiles.length === 0) fail("full provider site is missing its workspace media");
}

if (unreferencedImages.length > 0) {
  console.warn(
    `Warning: ${unreferencedImages.length} image(s) in the export are not referenced by any HTML, CSS or JS:`,
  );
  for (const image of unreferencedImages) console.warn(`- ${image}`);
}

if (errors.length > 0) {
  console.error(`Static export validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Static export validation passed (${htmlFiles.length} HTML files, ${providerMode} provider site).`);
}
