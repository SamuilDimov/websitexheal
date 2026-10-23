export type Audience = "you" | "practices";

export const PROFESSIONAL_PATH = "/professionals";

export function isProfessionalPath(pathname: string) {
  return pathname === PROFESSIONAL_PATH || pathname.startsWith(`${PROFESSIONAL_PATH}/`) || pathname === "/professional/guide" || pathname.startsWith("/professional/guide/");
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
  if (url.pathname === "/guides" || url.pathname.startsWith("/guides/") || url.pathname === "/professional/guide" || url.pathname.startsWith("/professional/guide/")) {
    url.searchParams.delete("audience");
    return `${url.pathname}${url.search}${url.hash}`;
  }
  if (url.pathname === "/" || isProfessionalPath(url.pathname)) return href;
  if (url.searchParams.has("audience") || audience === "you") return href;
  url.searchParams.set("audience", audience);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Shared pages keep their topic. Switching landing pages starts at the top. */
export function audienceSwitchHref(pathname: string, search: string, hash: string, audience: Audience) {
  if (pathname === "/professional/guide" || pathname.startsWith("/professional/guide/")) {
    return audience === "practices" ? pathname : "/";
  }
  if (pathname === "/" || pathname === PROFESSIONAL_PATH) {
    return audience === "practices" ? PROFESSIONAL_PATH : "/";
  }
  const params = new URLSearchParams(search);
  params.delete("audience");
  if (audience === "practices" && pathname !== "/guides" && !pathname.startsWith("/guides/")) params.set("audience", audience);
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}
