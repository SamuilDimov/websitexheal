import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  // The v3 site publishes English only. Keep the catalog-backed components.
  locales: ["en"],

  // Default locale — no prefix in URL
  defaultLocale: "en",

  // Public links must also be unprefixed in the server-rendered static export.
  localePrefix: "never",
  localeDetection: false,
  localeCookie: false,
});
