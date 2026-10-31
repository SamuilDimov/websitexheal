/**
 * Content contract for a Provider Workspace feature page.
 *
 * Every claim must be traceable to the product sources listed in
 * docs/pro-feature-pages.md. No statistics, testimonials, competitor
 * comparisons, certifications or outcomes that are not already published.
 */

export type ProFeatureSlug =
  | "client-records"
  | "health-data-sharing"
  | "online-booking"
  | "appointments"
  | "practice-analytics"
  | "session-notes"
  | "care-programmes"
  | "xheal-ai"
  | "messages"
  | "team-and-roles";

export type ProFeatureMedia =
  | {
      kind: "image";
      /** A file under /public, e.g. /images/guides/provider/vitals.webp. */
      src: string;
      width: number;
      height: number;
      /** Describes what the screen shows, for screen-reader users. */
      alt: string;
      caption?: string;
    }
  | {
      kind: "video";
      /** One of the recorded walkthroughs under /videos/professionals. */
      src: string;
      poster: string;
      alt: string;
      caption?: string;
    };

export interface ProFeatureContent {
  slug: ProFeatureSlug;
  /** <title>, 60 characters or fewer, ending "| xHeal". */
  metaTitle: string;
  /** Meta description, 120–160 characters. */
  metaDescription: string;
  /** Short label above the heading, e.g. "Provider Workspace · Client records". */
  eyebrow: string;
  /** The page's single h1. Sentence case, ending with a full stop. */
  heading: string;
  /** One or two sentences under the h1. */
  lead: string;
  hero: ProFeatureMedia;
  /** Exactly three at-a-glance capabilities. `icon` is a key of components/ui/Icon. */
  highlights: [ProFeatureHighlight, ProFeatureHighlight, ProFeatureHighlight];
  /** The workflow, shown as alternating text-and-screen rows. Two to four steps. */
  workflow: {
    heading: string;
    lead: string;
    steps: { title: string; body: string; media?: ProFeatureMedia }[];
  };
  /** Optional detail list for specifics that do not need a screen. Three to six items. */
  details?: {
    heading: string;
    items: { title: string; body: string }[];
  };
  /** Limits a buyer should know: consent, what it is not, what varies. Two to four items. */
  boundaries: {
    heading: string;
    items: string[];
  };
  /** Three to five questions a practice would ask before a demo. */
  faqs: { q: string; a: string }[];
  /** Two or three other feature slugs to suggest next. */
  related: ProFeatureSlug[];
}

export interface ProFeatureHighlight {
  icon: string;
  title: string;
  body: string;
}
