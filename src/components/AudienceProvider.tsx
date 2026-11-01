"use client";

import { createContext, Fragment, Suspense, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { usePathname } from "@/i18n/base-navigation";
import { audienceForLocation, PROFESSIONAL_PATH, type Audience } from "@/lib/audience";
import DotDome from "@/components/ui/DotDome";
import { useTheme } from "@/lib/theme";

type Location = { pathname: string; search: string };
const AudienceContext = createContext({
  audience: "you" as Audience,
  isPro: false,
  pathname: "/",
  search: "",
  homeHref: "/",
});

export function useAudience() {
  return useContext(AudienceContext);
}

/**
 * The URL owns audience state: no cookie, storage or last-visited-page heuristic.
 * Only this observer suspends during static export. Page content and navigation
 * remain server-rendered, with a consumer default on unqualified shared URLs.
 */
function AudienceLocation({ onChange }: { onChange: (location: Location) => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.toString();

  useLayoutEffect(() => {
    if ((pathname === "/guides" || pathname.startsWith("/guides/") || pathname === "/professionals/guides" || pathname.startsWith("/professionals/guides/")) && params.has("audience")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("audience");
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
      return;
    }
    const sync = () => onChange({ pathname, search });
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname, params, search, onChange]);
  return null;
}

export default function AudienceProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [location, setLocation] = useState<Location | null>(null);
  const search = location?.pathname === pathname ? location.search : "";
  const audience = audienceForLocation(pathname, search);
  const isPro = audience === "practices";
  const isLanding = pathname === "/" || pathname === PROFESSIONAL_PATH;
  const { theme } = useTheme();

  return (
    <AudienceContext.Provider value={{ audience, isPro, pathname, search, homeHref: isPro ? PROFESSIONAL_PATH : "/" }}>
      <Suspense fallback={null}><AudienceLocation onChange={setLocation} /></Suspense>
      {/* Colour follows the visitor's theme on <html>, not the audience. */}
      <div data-audience={audience} className={`page-wrapper w-full relative overflow-x-clip${isLanding ? " landing-dome isolate" : ""}`}>
        {isLanding && <DotDome key={pathname} surface={theme} className="fixed inset-0 -z-10 h-full w-full" />}
        {/* Same guard as around the page in the layout: the header and footer
            arrive as lazy client references, so a keyed Fragment, not this div,
            is what React replays if one resolves mid-hydration. */}
        <Fragment key="layout">{children}</Fragment>
      </div>
    </AudienceContext.Provider>
  );
}
