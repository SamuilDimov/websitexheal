export type Audience = "you" | "practices";

export const PROFESSIONAL_PATH = "/professionals";

export function isProfessionalPath(pathname: string) {
  return pathname === PROFESSIONAL_PATH || pathname.startsWith(`${PROFESSIONAL_PATH}/`);
}

export function audienceForLocation(pathname: string, search: string): Audience {
  if (isProfessionalPath(pathname)) return "practices";
  if (pathname === "/" || pathname === "/guides" || pathname.startsWith("/guides/")) return "you";
  return new URLSearchParams(search).get("audience") === "practices" ? "practices" : "you";
}

/** Only the audience travels between topics; destination queries and hashes stay intact. */
export function audienceHref(href: string, audience: Audience) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const url = new URL(href, "https://xheal.ai");
  if (url.pathname === "/guides" || url.pathname.startsWith("/guides/") || url.pathname === "/professionals/guides" || url.pathname.startsWith("/professionals/guides/")) {
    url.searchParams.delete("audience");
    return `${url.pathname}${url.search}${url.hash}`;
  }
  if (url.pathname === "/" || isProfessionalPath(url.pathname)) return href;
  if (url.searchParams.has("audience") || audience === "you") return href;
  url.searchParams.set("audience", audience);
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * The switch changes product, not theme: each side always opens its own
 * landing page. Re-theming the current page left consumer content on a
 * practice surface.
 */
export function audienceSwitchHref(audience: Audience) {
  return audience === "practices" ? PROFESSIONAL_PATH : "/";
}
