import type { ProFeatureContent } from "./types";

const appointments: ProFeatureContent = {
  slug: "appointments",
  metaTitle: "Appointments in Provider Workspace | xHeal",
  metaDescription:
    "Follow bookings from confirmation through completion. See each visit's time, practitioner, price and status, and any health context the client chose to share.",
  eyebrow: "Provider Workspace · Appointments",
  heading: "Follow every booking through to the visit.",
  lead:
    "Appointments shows your practice's visits week by week. Open one to see when and with whom it is booked, its price and status, and whether the client has shared health context for it.",
  hero: {
    kind: "image",
    src: "/images/professionals/screen-appointments.webp",
    width: 2560,
    height: 1655,
    alt: "A week of appointments in xHeal Provider Workspace with one visit open, showing its time, practitioner, price, status and shared health context.",
    caption: "Appointments in Provider Workspace, shown with fictional demonstration data.",
  },
  highlights: [
    {
      icon: "calendar_today",
      title: "A week of visits in view.",
      body: "See the week's appointments by day, each with its client, service, practitioner and price.",
    },
    {
      icon: "event_note",
      title: "Every detail of a visit.",
      body: "Open a visit to check its time, practitioner, price and status before the client arrives.",
    },
    {
      icon: "shield",
      title: "Shared context, marked clearly.",
      body: "See whether the client has shared health context for a visit. A booking on its own does not give access to health records.",
    },
  ],
  workflow: {
    heading: "From a confirmed booking to a completed visit.",
    lead:
      "Bookings made through your practice's booking link arrive in Appointments. From there, each visit leads to the client's record and to the session where you document it.",
    steps: [
      {
        title: "Review the week.",
        body:
          "Open Appointments to review scheduled visits and their current status. Check the selected practice first, then open a visit to see its client, service, date, practitioner and price, and whether health context has been shared for it.",
      },
      {
        title: "Open the client before you meet.",
        body:
          "Move from the appointment to the client's record and check it is the right person. The record shows visits, key measures since the last visit, care goals and the clinical overview the client has shared.",
        media: {
          kind: "image",
          src: "/images/professionals/screen-client-profile.webp",
          width: 2560,
          height: 1655,
          alt: "A client record in xHeal Provider Workspace with visits, key measures since the last visit, care goals and the clinical overview the client has shared.",
          caption: "A client record in Provider Workspace, shown with fictional demonstration data.",
        },
      },
      {
        title: "Document the visit in a session.",
        body:
          "Start a session for the client and confirm who it is for before you write. Choose a note template if it helps, save the note, and reopen it from the client's session history to check the saved record.",
        media: {
          kind: "image",
          src: "/images/guides/provider/patient-sessions.webp",
          width: 1340,
          height: 540,
          alt: "A client's Sessions tab with a New session button, search, scope and an existing metabolic review.",
          caption: "A client's session history, with New session for the next consultation. Fictional demonstration data.",
        },
      },
    ],
  },
  details: {
    heading: "What a visit shows.",
    items: [
      {
        title: "When and with whom.",
        body: "The visit's time, the practitioner the client is seeing, and the service they booked.",
      },
      {
        title: "Price and status.",
        body: "The listed price for the service and where the booking stands, from confirmation through completion.",
      },
      {
        title: "Shared health context.",
        body: "Whether the client chose to share health context for this visit. Availability reflects their sharing choice, not how complete their records are.",
      },
      {
        title: "A route into analytics.",
        body: "Analytics draws on your bookings and appointment statuses, so you can compare practice figures with the visits behind them.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "Appointment details and permission to view health records are handled separately. A visible appointment does not itself grant access to a client's health information.",
      "Clients decide during booking whether to share health context, and can choose a narrower set of categories or dates than a service requests.",
      "Appointment value in Analytics reflects listed prices for completed visits, not settled payments. Imported visit history, where present, is not a new booking and does not show current availability.",
      "What you can see and change depends on your role. Provider Workspace sits alongside your clinical record system, not in place of it.",
    ],
  },
  faqs: [
    {
      q: "Where do appointments come from?",
      a: "Clients book the services your practice publishes in xHeal, for example through your practice booking link. The resulting visits appear in Appointments for your team to review.",
    },
    {
      q: "Can every team member see a client's health information from an appointment?",
      a: "No. Your team can access health information when the client has granted access through xHeal. Appointment details and permission to view health records are handled separately, and what each person sees also depends on their role.",
    },
    {
      q: "Why does a visit say no health context was shared?",
      a: "Sharing is the client's choice, made during booking. A visit without shared context reflects that choice, not missing records. You can still use the appointment, your clinic record and sessions.",
    },
    {
      q: "How does this fit with our current software?",
      a: "Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["online-booking", "session-notes", "practice-analytics"],
};

export default appointments;
