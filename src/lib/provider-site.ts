/**
 * Whether the website publishes the full Provider Workspace showcase. See
 * scripts/provider-site-mode.mjs. next.config.ts inlines PROVIDER_SITE_MODE at
 * build time, so showcase-only data is dropped from minimal client bundles.
 */
export const providerShowcase = process.env.PROVIDER_SITE_MODE === "full";

/** Blog articles that show Provider Workspace, published only in the full site. */
export const PROVIDER_SHOWCASE_POSTS = ["xheal-provider-workspace"];

/**
 * Article media that shows Provider Workspace screens, published only in the
 * full site. Keep in step with PROVIDER_SHOWCASE_ASSETS in
 * scripts/provider-site-mode.mjs; validate:export checks the export.
 */
export const PROVIDER_SHOWCASE_MEDIA = [
  "/images/blog/sacred-vitality/xheal-overview.mp4",
  "/images/blog/sacred-vitality/xheal-cover.mp4",
];
