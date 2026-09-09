export type Audience = "you" | "practices";

export const PROFESSIONAL_PATH = "/professionals";

export function isProfessionalPath(pathname: string) {
  return pathname === PROFESSIONAL_PATH || pathname.startsWith(`${PROFESSIONAL_PATH}/`);
}

export function audienceForLocation(pathname: string, search: string): Audience {
  if (isProfessionalPath(pathname)) return "practices";
  if (pathname === "/") return "you";
  return new URLSearchParams(search).get("audience") === "practices" ? "practices" : "you";
}

/** Only the audience travels between topics; destination queries and hashes stay intact. */
export function audienceHref(href: string, audience: Audience) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const url = new URL(href, "https://xheal.ai");
  if (url.pathname === "/" || isProfessionalPath(url.pathname)) return href;
  if (url.searchParams.has("audience") || audience === "you") return href;
  url.searchParams.set("audience", audience);
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Shared pages keep their topic. Home sections map to their audience equivalent. */
export function audienceSwitchHref(pathname: string, search: string, hash: string, audience: Audience) {
  if (pathname === "/" || pathname === PROFESSIONAL_PATH) {
    const home = audience === "practices" ? PROFESSIONAL_PATH : "/";
    if (hash === "#how-it-works" || hash === "#shared-context") return `${home}#how-it-works`;
    if (hash === "#features" || hash === "#workspace") return `${home}${audience === "practices" ? "#workspace" : "#features"}`;
    if (hash === "#faq") return `${home}#faq`;
    return home;
  }
  const params = new URLSearchParams(search);
  params.delete("audience");
  if (audience === "practices") params.set("audience", audience);
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}${hash}`;
}
