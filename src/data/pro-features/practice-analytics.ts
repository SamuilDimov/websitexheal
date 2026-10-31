import type { ProFeatureContent } from "./types";

const practiceAnalytics: ProFeatureContent = {
  slug: "practice-analytics",
  metaTitle: "Practice analytics for bookings and capacity | xHeal",
  metaDescription:
    "Review your practice's bookings, appointment value, utilisation, returning clients and no-shows in Provider Workspace, then check the visits behind each figure.",
  eyebrow: "Provider Workspace · Practice analytics",
  heading: "Review bookings, revenue and capacity.",
  lead: "See operational trends derived from your bookings and appointment statuses. These figures describe practice activity, not clinical outcomes.",
  hero: {
    kind: "image",
    src: "/images/professionals/screen-analytics.webp",
    width: 2560,
    height: 1655,
    alt: "xHeal Provider Workspace analytics for a demonstration clinic: appointment value, utilisation, returning clients, no-shows and visit trends.",
    caption: "Sample workspace. Figures are demonstration data.",
  },
  highlights: [
    {
      icon: "monitoring",
      title: "Appointment value and visit flow.",
      body: "Follow appointment value from completed visits alongside booked visits over the reporting period you select.",
    },
    {
      icon: "speed",
      title: "Capacity and utilisation.",
      body: "See how much of your bookable capacity is booked, and when in the week your appointments tend to fall.",
    },
    {
      icon: "groups",
      title: "Returning clients and no-shows.",
      body: "Review how many clients have visited more than once, and how many visits were missed rather than completed.",
    },
  ],
  workflow: {
    heading: "From a practice summary to the visits behind it.",
    lead: "Team members with appointment or analytics access can move from practice-level figures to the underlying visit information before drawing conclusions.",
    steps: [
      {
        title: "Choose the practice and period.",
        body: "Open Analytics from the navigation rail and check that the intended practice is selected. Choose the available reporting period and check the practitioner scope above the figures.",
        media: {
          kind: "image",
          src: "/images/guides/provider/workspace.webp",
          width: 1440,
          height: 850,
          alt: "Analytics dashboard in Provider Workspace with the navigation rail, reporting period, practitioner scope, headline figures and appointment charts.",
          caption: "Analytics is selected in the left rail. Fictional practice; demonstration data.",
        },
      },
      {
        title: "Read the definitions with the figures.",
        body: "Each figure has a label and definition. Appointment value represents the listed prices of completed visits, not settled payments, so read the chart definitions alongside the totals.",
      },
      {
        title: "Compare with the visits themselves.",
        body: "Open Appointments to review scheduled visits and their current status, and open a visit to inspect its client, service and date. Compare summary figures with the relevant visits and services before drawing conclusions.",
      },
    ],
  },
  details: {
    heading: "What the figures are based on.",
    items: [
      {
        title: "Appointment value.",
        body: "Based on the listed prices of completed visits. It is not a record of payments received.",
      },
      {
        title: "Appointments.",
        body: "Counts visits across appointment statuses, so you can see booking activity as well as completed work.",
      },
      {
        title: "Utilisation.",
        body: "Shows booked capacity: how much of the time your practice has made bookable is filled.",
      },
      {
        title: "No-show rate.",
        body: "Compares missed visits with completed and missed visits together.",
      },
      {
        title: "Referral activity.",
        body: "Where available, review your practice's referral link or code and the associated activity. Referral links are separate from booking and account-connection links.",
      },
    ],
  },
  boundaries: {
    heading: "What to keep in mind.",
    items: [
      "Analytics describes practice activity derived from bookings and appointment statuses. It does not measure clinical outcomes.",
      "Appointment value reflects listed prices for completed visits, not settled payments. Provider Workspace sits alongside your clinical record system and existing tools, not in place of them.",
      "What you can see depends on your role. If figures differ from what you expect, check the reporting period, the selected practice and your access.",
      "Imported visit history, where present, is not a new native booking, and historical imported records do not establish current availability or upcoming appointments.",
    ],
  },
  faqs: [
    {
      q: "Who in my practice can see analytics?",
      a: "Team members with appointment or analytics access. Analytics shows practice-wide information, subject to each person's role.",
    },
    {
      q: "Is appointment value the same as revenue received?",
      a: "No. Appointment value represents the listed prices of completed visits, not settled payments. Read the definitions shown alongside each figure.",
    },
    {
      q: "Why do the figures differ from what I expected?",
      a: "Check the reporting period, the selected practice and practitioner scope, and your access role. Then compare the summary with the relevant visits in Appointments.",
    },
    {
      q: "How does this fit with our current software?",
      a: "Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["appointments", "online-booking", "team-and-roles"],
};

export default practiceAnalytics;
