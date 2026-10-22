import { useSyncExternalStore } from "react";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";

export type AppPlatform = "ios" | "android" | "other";

/**
 * Which store a visitor's device installs from. Read in the browser: the site
 * is a static export, so there is no server to look at the request. An iPad in
 * desktop mode reports a Mac user agent; touch support gives it away.
 */
function detect(): AppPlatform {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const ua = nav.userAgent;
  if (nav.userAgentData?.platform === "Android" || /Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)) return "ios";
  return "other";
}

const subscribe = () => () => {};

/**
 * The visitor's platform. The server and the first client render use "other",
 * so links render to the App Store in the HTML and switch after hydration on
 * Android, without a hydration mismatch.
 */
export function useAppPlatform(): AppPlatform {
  return useSyncExternalStore(subscribe, detect, () => "other");
}

/** Android installs from Google Play; iPhone, iPad and desktop go to the App Store. */
export function storeUrl(platform: AppPlatform) {
  return platform === "android" ? PLAY_STORE_URL : APP_STORE_URL;
}
