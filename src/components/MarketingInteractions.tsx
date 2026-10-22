"use client";

import { useEffect } from "react";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/site";
import { marketingEvent, taskActions, type MarketingSurface } from "@/lib/marketing-events";

/** Allowlisted local events only. No URLs, text, form values or network sink. */
export default function MarketingInteractions() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || (event.type === "auxclick" && event.button !== 1)) return;
      const value = link.closest("[data-marketing-surface]")?.getAttribute("data-marketing-surface");
      const surface: MarketingSurface = value === "hero" || value === "article" || value === "footer" || value === "feature" ? value : link.closest("header nav, #navbar") ? "navigation" : "other";
      if (link.href === APP_STORE_URL) marketingEvent({ event: "app_store_clicked", surface });
      if (link.href === PLAY_STORE_URL) marketingEvent({ event: "play_store_clicked", surface });
      const action = taskActions.find((name) => name === link.dataset.marketingAction);
      if (action) marketingEvent({ event: "task_link_clicked", action, surface });
    };
    const toggle = (event: Event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute("data-example-source")) return;
      const source = details.id.replace("example-", "");
      if (source === "record" || source === "sleep" || source === "note") marketingEvent({ event: "summary_source_opened", source });
    };
    document.addEventListener("click", click);
    document.addEventListener("auxclick", click);
    document.addEventListener("toggle", toggle, true);
    return () => { document.removeEventListener("click", click); document.removeEventListener("auxclick", click); document.removeEventListener("toggle", toggle, true); };
  }, []);
  return null;
}
