import type { ProFeatureContent } from "./types";

const clientRecords: ProFeatureContent = {
  slug: "client-records",
  metaTitle: "Client records in Provider Workspace | xHeal",
  metaDescription:
    "Keep a clinic record for every client, with or without an xHeal account, and see what has changed since the last visit in the history they choose to share.",
  eyebrow: "Provider Workspace · Client records",
  heading: "See what happened since the last visit.",
  lead:
    "Each client's record brings your practice's own details, visits and files together with the history the client chooses to share, so you start each visit knowing where things stand.",
  hero: {
    kind: "video",
    src: "/videos/professionals/client-record.mp4",
    poster: "/images/professionals/video-client-record.webp",
    alt: "A walkthrough of a client record in Provider Workspace: key measures since the last visit, the overview, then the timeline, vitals, journal and routine behind them.",
    caption: "Inside Provider Workspace: key measures since the last visit, then the timeline, vitals, journal and routine behind them.",
  },
  highlights: [
    {
      icon: "medical_information",
      title: "A record for every client.",
      body: "Create a clinic-managed record without an xHeal account or an email address, and keep details, sessions and files in one place.",
    },
    {
      icon: "history_toggle_off",
      title: "Changes since the last visit.",
      body: "Key measures since the last visit sit above the timeline, vitals, journal and routine they come from.",
    },
    {
      icon: "target",
      title: "Goals kept in view.",
      body: "Keep each client's goals and priorities in view as you prepare for their visit.",
    },
  ],
  workflow: {
    heading: "From a new client to a prepared visit.",
    lead:
      "Start with the record your practice keeps. When a client connects xHeal and chooses to share, their health history appears alongside it, with the dates it covers.",
    steps: [
      {
        title: "Create the clinic record.",
        body:
          "Choose New patient in Clients and enter the details you have. An identifier can be assigned automatically, and neither an email address nor an xHeal account is required. Record medical history, medications, allergies and notes, and attach readable PDFs of 10 MB or smaller.",
        media: {
          kind: "image",
          src: "/images/guides/provider/new-patient.webp",
          width: 564,
          height: 414,
          alt: "The create new patient form with fields for patient identifier, name, date of birth, gender, email and phone.",
          caption: "The new client form, shown with demonstration data. An email address is not required.",
        },
      },
      {
        title: "Read what changed since you last met.",
        body:
          "Open the client from Clients or from their appointment and check it is the right person. The record shows visits, key measures since the last visit, care goals and the clinical overview the client has shared.",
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
        title: "Check the detail behind a summary.",
        body:
          "Open the labs, vitals, timeline items or documents you want to discuss. Compare dates, units, reference ranges and original sources rather than relying on a summary, and use the journal and routine for context around the same dates.",
        media: {
          kind: "image",
          src: "/images/guides/provider/vitals.webp",
          width: 1340,
          height: 800,
          alt: "A client's Vitals tab with searchable measurements, lab results and their units.",
          caption: "Vitals groups the available measurements and lab results. Fictional demonstration data.",
        },
      },
    ],
  },
  details: {
    heading: "What the clinic records, and what the client shares.",
    items: [
      {
        title: "Kept by your practice.",
        body: "Details, medical history, medications, allergies, notes, sessions and PDF files are maintained by your practice in the clinic record.",
      },
      {
        title: "Shared by the client.",
        body: "Vitals and scores, lab results, the health timeline, documents, journal and daily logs, and routine and tasks, when the client includes them.",
      },
      {
        title: "Dated by the client.",
        body: "A client can share from a chosen date. Check the earliest shared date before reading a trend or looking for an older document.",
      },
      {
        title: "Connected later.",
        body: "You can invite a client to connect xHeal at any time. Linking an account does not on its own give access to their health information.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "Clients choose which health categories they share and from which date. A blank period may mean nothing was recorded or that it falls outside what the client shares.",
      "Revoking health sharing does not erase the clinic's own record. Your practice's details, sessions and files stay in the clinic record.",
      "Extracted results can contain errors. Compare values and units with the original document before you interpret them.",
      "Provider Workspace sits alongside your clinical record system, not in place of it. xHeal does not diagnose, treat or make clinical decisions.",
    ],
  },
  faqs: [
    {
      q: "Does a client need an xHeal account to have a record?",
      a: "No. Your practice can create a clinic-managed record without an xHeal account or an email address, and keep details, sessions and files there. You can invite the client to connect xHeal later.",
    },
    {
      q: "What can my team see?",
      a: "Your team can access health information when the client has granted access through xHeal. Appointment details and permission to view health records are handled separately.",
    },
    {
      q: "Why is some of a client's history missing?",
      a: "Clients can share some categories and not others, or share only from a chosen date. Check the sharing summary, date coverage and your role before assuming information has been deleted.",
    },
    {
      q: "How does this fit with our current software?",
      a: "Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["health-data-sharing", "session-notes", "xheal-ai"],
};

export default clientRecords;
