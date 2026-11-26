/**
 * PROVIDER_SITE_MODE selects how much of Provider Workspace the website
 * publishes:
 *
 * - "minimal" (default): one /professionals page with a short introduction
 *   and the demo request. No feature pages, product imagery or launch article.
 * - "full": the complete practice experience, including feature pages,
 *   workspace screenshots and videos, and the launch article.
 *
 * The mode is fixed at build time. Change it and rebuild/redeploy to switch.
 */
export const PROVIDER_SITE_MODES = ["minimal", "full"];

export function providerSiteMode(value = process.env.PROVIDER_SITE_MODE) {
  const mode = value?.trim() || "minimal";
  if (!PROVIDER_SITE_MODES.includes(mode)) {
    throw new Error(`PROVIDER_SITE_MODE must be "minimal" or "full", received "${value}".`);
  }
  return mode;
}

/**
 * Public files that show the product and are removed from a minimal export.
 * Entries ending in "/" are directories; others are file-name prefixes.
 */
export const PROVIDER_SHOWCASE_ASSETS = [
  "images/professionals/",
  "videos/professionals/",
  "images/guides/provider/",
  "images/optimized/professionals-",
  "images/products/xheal-provider-workspace-",
  "images/optimized/products-xheal-provider-workspace-",
  "images/blog/xheal-provider-workspace",
  "images/optimized/blog-xheal-provider-workspace",
  // The product walkthrough includes Provider Workspace screens.
  "images/blog/sacred-vitality/xheal-overview.mp4",
  "images/blog/sacred-vitality/xheal-cover.mp4",
];

/** Exceptions kept in a minimal export: the hero laptop's Analytics screen. */
export const PROVIDER_MINIMAL_ASSETS = [
  "images/professionals/laptop-poster.webp",
  "images/professionals/laptop-poster-dark.webp",
  "images/professionals/screen-analytics.webp",
  "images/professionals/screen-analytics-dark.webp",
  "images/optimized/professionals-laptop-poster-",
  "images/optimized/professionals-screen-analytics-",
];

/** Whether a public path (without a leading slash) is removed from a minimal export. */
export function isProviderShowcaseAsset(file) {
  return PROVIDER_SHOWCASE_ASSETS.some((entry) => file.startsWith(entry))
    && !PROVIDER_MINIMAL_ASSETS.some((entry) => file.startsWith(entry));
}
