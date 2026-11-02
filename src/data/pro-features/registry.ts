import { PROFESSIONAL_PATH } from "../../lib/audience.ts";
import { providerShowcase } from "../../lib/provider-site.ts";
import type { ProFeatureSlug } from "./types.ts";

/**
 * Names and icons only, so the header menu does not ship page content.
 * Navigation order: the visit lifecycle, then practice operations.
 * Empty in the minimal provider site, which publishes no feature pages.
 */
export const proFeatures: { slug: ProFeatureSlug; title: string; icon: string }[] = !providerShowcase ? [] : [
  { slug: "client-records", title: "Client records", icon: "medical_information" },
  { slug: "health-data-sharing", title: "Client-controlled sharing", icon: "shield" },
  { slug: "online-booking", title: "Services & online booking", icon: "storefront" },
  { slug: "appointments", title: "Appointments", icon: "event_note" },
  { slug: "session-notes", title: "Sessions & notes", icon: "clinical_notes" },
  { slug: "care-programmes", title: "Care programmes & follow-up", icon: "event_repeat" },
  { slug: "xheal-ai", title: "xHeal AI", icon: "auto_awesome" },
  { slug: "messages", title: "Messages", icon: "forum" },
  { slug: "practice-analytics", title: "Practice analytics", icon: "monitoring" },
  { slug: "team-and-roles", title: "Team & roles", icon: "groups" },
];

export function proFeatureHref(slug: ProFeatureSlug) {
  return `${PROFESSIONAL_PATH}/${slug}`;
}

export function proFeatureTitle(slug: ProFeatureSlug) {
  return proFeatures.find((feature) => feature.slug === slug)!.title;
}
