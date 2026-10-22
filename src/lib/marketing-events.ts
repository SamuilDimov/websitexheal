export type MarketingSurface = "navigation" | "hero" | "article" | "footer" | "feature" | "other";
export const taskActions = ["how-it-works", "summary-example", "import-guide", "feature-guide", "article-next-step"] as const;
export type MarketingEvent =
  | { event: "app_store_clicked"; surface: MarketingSurface }
  | { event: "play_store_clicked"; surface: MarketingSurface }
  | { event: "task_link_clicked"; action: typeof taskActions[number]; surface: MarketingSurface }
  | { event: "summary_source_opened"; source: "record" | "sleep" | "note" }
  | { event: "clinic_search_completed"; result_count: number; connected_only: boolean }
  | { event: "clinic_profile_opened"; listing_slug: string }
  | { event: "clinic_action_clicked"; listing_slug: string; action: "website" | "directions" | "phone" | "email" | "sharing" }
  | { event: "lead_request_accepted"; form_type: "newsletter" | "professional" | "clinic" };

// Local integration seam, not an analytics SDK. A separately configured listener
// decides whether to send aggregate events. No cookies, storage or network here.
export function marketingEvent(detail: MarketingEvent) {
  window.dispatchEvent(new CustomEvent<MarketingEvent>("xheal:marketing", { detail }));
}
