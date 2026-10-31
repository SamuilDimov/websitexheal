import type { ProFeatureContent, ProFeatureSlug } from "./types";
import clientRecords from "./client-records";
import healthDataSharing from "./health-data-sharing";
import onlineBooking from "./online-booking";
import appointments from "./appointments";
import practiceAnalytics from "./practice-analytics";
import sessionNotes from "./session-notes";
import careProgrammes from "./care-programmes";
import xhealAi from "./xheal-ai";
import messages from "./messages";
import teamAndRoles from "./team-and-roles";

export type { ProFeatureContent, ProFeatureSlug } from "./types";
export { proFeatures, proFeatureHref } from "./registry";

const content: Record<ProFeatureSlug, ProFeatureContent> = {
  "client-records": clientRecords,
  "health-data-sharing": healthDataSharing,
  "online-booking": onlineBooking,
  appointments,
  "practice-analytics": practiceAnalytics,
  "session-notes": sessionNotes,
  "care-programmes": careProgrammes,
  "xheal-ai": xhealAi,
  messages,
  "team-and-roles": teamAndRoles,
};

/**
 * Questions asked on more than one feature page. They stay visible, but only
 * page-specific questions go into FAQPage structured data, so the same
 * question is not marked up across the site.
 */
export const sharedFaqQuestions = new Set(
  Object.values(content)
    .flatMap((page) => page.faqs.map((faq) => faq.q))
    .filter((question, index, all) => all.indexOf(question) !== index),
);

export function getProFeature(slug: string): ProFeatureContent | undefined {
  return Object.hasOwn(content, slug) ? content[slug as ProFeatureSlug] : undefined;
}
