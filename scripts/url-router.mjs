import { readFile } from "node:fs/promises";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { providerSiteMode } from "./provider-site-mode.mjs";

const SOURCE = new URL("../infra/aws/cloudfront/url-router.js", import.meta.url);
const FLAG = "var PROVIDER_SHOWCASE = false;";

/** The CloudFront URL router source for a provider site mode. */
export async function renderUrlRouter(mode = providerSiteMode()) {
  const source = await readFile(SOURCE, "utf8");
  if (source.split(FLAG).length !== 2) {
    throw new Error(`url-router.js must contain exactly one "${FLAG}" line.`);
  }
  return source.replace(FLAG, `var PROVIDER_SHOWCASE = ${providerSiteMode(mode) === "full"};`);
}

// `node scripts/url-router.mjs > router.js` prints the router for PROVIDER_SITE_MODE.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(await renderUrlRouter());
}
