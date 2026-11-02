import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { providerSiteMode } from "./scripts/provider-site-mode.mjs";

const providerMode = providerSiteMode();

const nextConfig: NextConfig = {
  output: "export",
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // Mode-specific routes are named page.full.tsx or page.minimal.tsx; only the
  // selected mode's files are compiled into the build.
  pageExtensions: [`${providerMode}.tsx`, "tsx", "ts"],
  env: {
    PROVIDER_SITE_MODE: providerMode,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: __dirname,
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
