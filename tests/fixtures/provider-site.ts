import { providerSiteMode } from "../../scripts/provider-site-mode.mjs";

/** Browser tests run against an export built with the same PROVIDER_SITE_MODE. */
export const providerShowcase = providerSiteMode() === "full";
