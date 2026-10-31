import type { ProFeatureContent } from "./types";

const healthDataSharing: ProFeatureContent = {
  slug: "health-data-sharing",
  metaTitle: "Client-controlled health sharing | xHeal",
  metaDescription:
    "In xHeal, clients choose which health categories to share with your practice and from which date. Account linking and health sharing stay separate.",
  eyebrow: "Provider Workspace · Client-controlled sharing",
  heading: "Health information arrives by the client's choice.",
  lead: "Clients build their health picture in the xHeal app and choose what to share with your practice, and from which date. Your team sees only what they made available.",
  hero: {
    kind: "video",
    src: "/videos/professionals/sharing.mp4",
    poster: "/images/professionals/video-sharing.webp",
    alt: "In xHeal Provider Workspace, a client marked Partial in the client list; their record shows what they shared and from which date.",
    caption: "A client marked Partial, with the shared scope and start date shown on their record. Demonstration data.",
  },
  highlights: [
    {
      icon: "link",
      title: "Linking is not sharing.",
      body: "Connecting a client's xHeal account to your clinic record does not by itself grant access to their health information.",
    },
    {
      icon: "tune",
      title: "Categories the client chooses.",
      body: "Vitals and scores, lab results, health timeline, documents, journal and daily logs, routine and tasks. The client decides which ones.",
    },
    {
      icon: "calendar_today",
      title: "From a date they set.",
      body: "Sharing can start from a chosen date, so your team checks the earliest shared date before reading a trend.",
    },
  ],
  workflow: {
    heading: "From clinic record to shared context.",
    lead: "Your practice can keep a clinic record whether or not a client uses xHeal. Health information from xHeal is added only when the client chooses to share it.",
    steps: [
      {
        title: "Start with a clinic record.",
        body: "Create a clinic-managed client without an xHeal account or an email address. Details, sessions and PDFs are kept by your practice, independently of health sharing.",
        media: {
          kind: "image",
          src: "/images/guides/provider/new-patient.webp",
          width: 564,
          height: 414,
          alt: "Create new patient dialog with patient identifier, name, date of birth, gender, email and phone fields.",
          caption: "New patient in Clients. An identifier can be assigned automatically and an email address is not required. Demonstration workspace.",
        },
      },
      {
        title: "Invite the client to connect.",
        body: "When it is useful, invite the client by email or with a staff-assisted QR code or link. The record shows whether the account is Not linked, Pending, Linked or Disconnected.",
        media: {
          kind: "image",
          src: "/images/guides/provider/connection.webp",
          width: 1290,
          height: 235,
          alt: "Clinic record header for a client, with the xHeal app menu showing Linked.",
          caption: "The xHeal app menu on a clinic record, here showing Linked. That account state is separate from the client's health-sharing choices. Fictional client.",
        },
      },
      {
        title: "The client chooses what to share.",
        body: "When they book, clients choose what to share from xHeal and from which date. A service can request certain categories and a history window, but the client can choose a narrower set.",
      },
      {
        title: "Your team reads the scope.",
        body: "Sharing shows as Shared, Partial or Private. Partial can exclude categories, older records, or both. Check the categories and earliest shared date before reviewing the client's health information.",
        media: {
          kind: "image",
          src: "/images/guides/provider/sharing.webp",
          width: 750,
          height: 175,
          alt: "Health context sharing tooltip beside a client's name, showing All xHeal data, any time.",
          caption: "The shield beside the client's name shows the health-sharing scope. This fictional client shares all categories with no date limit; a client's own scope may be narrower.",
        },
      },
    ],
  },
  details: {
    heading: "What sharing covers, and what it does not.",
    items: [
      {
        title: "Six categories.",
        body: "Vitals and scores, lab results, health timeline, documents, journal and daily logs, and routine and tasks.",
      },
      {
        title: "A sharing window.",
        body: "A record from before the earliest shared date may not be visible. A blank period can mean nothing was recorded or that it falls outside the window.",
      },
      {
        title: "Not shared is an access state.",
        body: "If a section shows as not shared by the client, it does not mean the history is missing. Ask the client to review their sharing choices in xHeal if more context would help.",
      },
      {
        title: "Appointments are handled separately.",
        body: "Appointment details and permission to view health records are separate, so your practice can run services, appointments and documents whether or not a client shares.",
      },
    ],
  },
  boundaries: {
    heading: "Good to know.",
    items: [
      "Clinic membership and account linking do not override a client's sharing choices.",
      "Stopping health sharing does not erase your practice's own clinic record, and does not recall a copy already exported or received.",
      "A service's requested sharing is not the client's final consent; they can choose fewer categories or a later start date.",
      "Provider Workspace sits alongside your clinical record system, not in place of it.",
    ],
  },
  faqs: [
    {
      q: "What can my team see?",
      a: "Your team can access health information when the client has granted access through xHeal. Appointment details and permission to view health records are handled separately.",
    },
    {
      q: "Does connecting a client's account give us their health data?",
      a: "No. Linking the account connects the clinic record to the client's xHeal account. Health sharing is shown separately, by category and date, and is the client's choice.",
    },
    {
      q: "Do my clients need the xHeal app?",
      a: "Clients use the app to build and share their health picture. Your practice can use services, appointments and documents whether or not a client shares health information.",
    },
    {
      q: "What does Partial mean?",
      a: "The client has shared some of their xHeal information. Partial access can exclude categories, older records, or both, so check the scope before interpreting a trend.",
    },
  ],
  related: ["client-records", "xheal-ai", "care-programmes"],
};

export default healthDataSharing;
