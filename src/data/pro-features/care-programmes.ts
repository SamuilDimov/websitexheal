import type { ProFeatureContent } from "./types";

const careProgrammes: ProFeatureContent = {
  slug: "care-programmes",
  metaTitle: "Care programmes and follow-up | xHeal",
  metaDescription:
    "Plan dated care programmes for connected clients, send forms and messages, and review completed, skipped and pending tasks at their next visit.",
  eyebrow: "Provider Workspace · Care programmes & follow-up",
  heading: "Keep care going between visits.",
  lead:
    "Plan dated programmes for clients connected to xHeal, collect structured answers with forms, and review what was completed before you meet again.",
  hero: {
    kind: "image",
    src: "/images/guides/provider/routine.webp",
    width: 1340,
    height: 800,
    alt: "A client's Routine tab with a Create program button, Day and Programs views, a week of dates, today's progress and a list of pending daily tasks.",
    caption: "Routine shows daily tasks and care programmes for the selected date. Fictional demonstration data.",
  },
  highlights: [
    {
      icon: "event_repeat",
      title: "Dated programmes.",
      body: "Set start and end dates for a programme of supported tasks, and extend it when you want to continue.",
    },
    {
      icon: "checklist",
      title: "Progress you can review.",
      body: "At follow-up, see which tasks were completed, skipped or still pending.",
    },
    {
      icon: "quiz",
      title: "Forms and messages.",
      body: "Assign a form for structured answers, or open a conversation with the client when that suits better.",
    },
  ],
  workflow: {
    heading: "From a visit to the next one.",
    lead:
      "Follow-up works with the client's connection and sharing. Programmes, forms and messages reach clients who have connected xHeal, and what you can review depends on what they choose to share.",
    steps: [
      {
        title: "Plan a dated programme.",
        body:
          "Open the client's Routine and review existing tasks and active programmes before adding another. Create a programme from the supported task types and schedule controls, then check the start and end dates and the instructions the client will receive before you save.",
      },
      {
        title: "Ask for answers between visits.",
        body:
          "Choose a form from Templates, preview its questions and assign it to the client. Review assignment and response status in the client's forms view. For a conversation instead, open the client's messages in Chats and check the recipient before you send.",
        media: {
          kind: "image",
          src: "/images/guides/provider/forms.webp",
          width: 1440,
          height: 565,
          alt: "The Templates library with Forms selected, a New form button, search, and a list of questionnaires with draft and published statuses.",
          caption: "Forms in the Templates library, with published forms and drafts. Fictional demonstration data.",
        },
      },
      {
        title: "Review progress at the next visit.",
        body:
          "Review Completed, Skipped and Pending tasks, and extend a programme when you want to continue it, checking the new dates first. Where the client shares the relevant categories, compare their measurements across the same dates.",
        media: {
          kind: "image",
          src: "/images/professionals/screen-patient-dashboard.webp",
          width: 2560,
          height: 1655,
          alt: "A client dashboard in xHeal Provider Workspace charting sleep, stress and recovery scores, heart rate variability and daily movement over a chosen date range.",
          caption: "A client dashboard of shared measurements over time, shown with fictional demonstration data.",
        },
      },
    ],
  },
  details: {
    heading: "What your practice can add to the client's app.",
    items: [
      {
        title: "Care plans and recommendations.",
        body: "Send care plans, treatment instructions and referrals from your practice to the client's xHeal app.",
      },
      {
        title: "Measurements and goals.",
        body: "Add vitals, body measurements, and goals and intent to the client's health record.",
      },
      {
        title: "Goals kept in view.",
        body: "Keep each client's goals and priorities in view as you prepare for their next visit.",
      },
      {
        title: "Monitoring rules and reference ranges.",
        body: "Where available to your role, your practice can configure monitoring rules and reference ranges in Settings for the measures you agree to review. Availability can differ by release and role.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "Programmes, forms and messages depend on the client's connection to xHeal and the controls enabled for your practice. Linking an account does not on its own give access to their health information.",
      "Task completion records activity in the app, not a clinical outcome.",
      "A monitoring rule needs relevant shared data to evaluate. It is not continuous observation and does not guarantee a notification; agree within your team who reviews what, and when.",
      "Provider Workspace sits alongside your clinical record system. xHeal does not diagnose, treat or make clinical decisions.",
    ],
  },
  faqs: [
    {
      q: "Can I create a programme for a client without an xHeal account?",
      a: "Programmes are for clients connected to xHeal with the relevant routine access. You can keep a clinic record, sessions and files for any client, and invite them to connect xHeal later.",
    },
    {
      q: "What happens when a programme ends?",
      a: "Review the completed, skipped and pending tasks at follow-up. If you want to continue, use the programme extension controls and check the new dates before confirming.",
    },
    {
      q: "Will xHeal alert us if a client's measurements change?",
      a: "Do not rely on it for that. Your practice can configure monitoring rules and reference ranges where available, but a rule depends on the client sharing relevant data and does not guarantee a notification. Agree your own review process within the team.",
    },
    {
      q: "Is a form the same as a message?",
      a: "No. A form collects structured answers you can review in the client's forms view; a message is a conversation in Chats. AI chats and client messages are separate conversations.",
    },
  ],
  related: ["messages", "client-records", "health-data-sharing"],
};

export default careProgrammes;
