import type { ProFeatureContent } from "./types";

const onlineBooking: ProFeatureContent = {
  slug: "online-booking",
  metaTitle: "Services and online booking for practices | xHeal",
  metaDescription:
    "Publish your practice's services with duration, price and location so clients can choose and book their next appointment in xHeal, then share your link.",
  eyebrow: "Provider Workspace · Services & online booking",
  heading: "Give clients a way to book.",
  lead: "Publish your services so clients can choose their next appointment in xHeal. Each service describes the visit: how long it takes, what it costs and where it happens.",
  hero: {
    kind: "image",
    src: "/images/professionals/book-service.webp",
    width: 2560,
    height: 1600,
    alt: "A service in xHeal Provider Workspace with its duration, price and location, beside a preview of how clients see the listing.",
    caption: "Example workspace. Demonstration data.",
  },
  highlights: [
    {
      icon: "storefront",
      title: "Services clients can book.",
      body: "Make your practice's services available for booking in xHeal, each with its own duration, price and location.",
    },
    {
      icon: "groups",
      title: "The right place and practitioner.",
      body: "Choose which of your locations and practitioners offer each service, so clients see the options that apply.",
    },
    {
      icon: "link",
      title: "A direct route to your practice.",
      body: "Share your practice booking link on your website or in client communications, and follow the resulting visits in Appointments.",
    },
  ],
  workflow: {
    heading: "From your locations to a published service.",
    lead: "Owners and administrators with editing access set up where the practice works and what clients can book, then check the booking experience as a client would see it.",
    steps: [
      {
        title: "Add where you work.",
        body: "Open Practice and add or review your locations. Check each name, address and contact details before saving. Each location card summarises its opening hours and assignments.",
        media: {
          kind: "image",
          src: "/images/guides/provider/locations.webp",
          width: 1440,
          height: 600,
          alt: "Practice Locations view in Provider Workspace with location cards, opening hours and Add location controls.",
          caption: "The Practice locations view, with Services in the same section. Fictional practice; demonstration data.",
        },
      },
      {
        title: "Describe each service.",
        body: "In Services, create or edit a service and complete the duration, pricing and other fields shown in the editor. Choose the locations and practitioners that offer it. If the service asks for health context, review the requested sharing categories and history window.",
      },
      {
        title: "Check what clients will see.",
        body: "Save the service and review its availability and published state. Then open the booking experience to check the service and location a client will see, as in the listing preview above.",
      },
      {
        title: "Share your booking link.",
        body: "Your practice booking link gives clients a direct route to the services, locations and practitioners you have published. Open it yourself first and check the practice identity and booking steps, then share it on your website or in client communications.",
      },
    ],
  },
  details: {
    heading: "Good to know when setting up.",
    items: [
      {
        title: "Part of practice setup.",
        body: "When you create a practice workspace, setup takes you through locations, services and team. You can skip steps and complete them later.",
      },
      {
        title: "Practitioner details appear in booking.",
        body: "Keep practitioner details and photos current where they appear in booking, and check service assignments after a colleague joins.",
      },
      {
        title: "Bookings arrive in Appointments.",
        body: "Visits booked through your services appear in Appointments, where your team can follow them from confirmation through completion.",
      },
    ],
  },
  boundaries: {
    heading: "What to keep in mind.",
    items: [
      "A service's requested sharing is not the client's final consent. Clients choose what to share and from which date, and can choose a narrower set of categories or dates than the service asks for.",
      "Editing locations and services depends on your role. Owners and administrators with editing access set them up.",
      "A booking link and an invitation for a client to connect their xHeal account serve different purposes.",
      "Provider Workspace handles services and bookings alongside your clinical record system, not in place of it.",
    ],
  },
  faqs: [
    {
      q: "What can a service include?",
      a: "A service has a duration, pricing and the other fields shown in the editor, plus the locations and practitioners that offer it. A service can also request health context, with the sharing categories and history window you want to ask for.",
    },
    {
      q: "Do clients have to share health information to book?",
      a: "No. Your practice can use services, appointments and documents whether or not a client shares health information. Where a service requests health context, the client still chooses what to share and from which date.",
    },
    {
      q: "Why is a service missing from booking?",
      a: "Check that the service is published and that its location and practitioner assignments are in place. Then open the booking experience again to confirm what a client will see.",
    },
    {
      q: "How does this fit with our current software?",
      a: "Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["appointments", "practice-analytics", "team-and-roles"],
};

export default onlineBooking;
