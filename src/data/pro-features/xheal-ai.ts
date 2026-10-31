import type { ProFeatureContent } from "./types";

const xhealAi: ProFeatureContent = {
  slug: "xheal-ai",
  metaTitle: "xHeal AI for practitioners | xHeal",
  metaDescription:
    "Ask xHeal AI about one client's shared health context or your whole panel. Answers show the sources they cite, so you can check them before you act.",
  eyebrow: "Provider Workspace · xHeal AI",
  heading: "Ask about a client, then check the sources.",
  lead:
    "xHeal AI answers questions from the health context a client has shared and shows its sources. Use it to prepare, then return to the records it cites.",
  hero: {
    kind: "video",
    src: "/videos/professionals/ai-chat.mp4",
    poster: "/images/professionals/video-ai-chat.webp",
    alt: "A practitioner chooses a client, asks xHeal AI about their sleep, heart rate variability and stress, and reads the answer and its sources.",
    caption: "Inside Provider Workspace: a question about one client's sleep, heart rate variability and stress, with the sources behind the answer. Fictional demonstration data.",
  },
  highlights: [
    {
      icon: "auto_awesome",
      title: "One client or your whole panel.",
      body: "Choose the context before you ask: an individual client, or your whole client panel.",
    },
    {
      icon: "checklist",
      title: "Answers that show their sources.",
      body: "Answers show the sources they cite, so you can compare dates, values and units before you act.",
    },
    {
      icon: "library_books",
      title: "Your own reference documents.",
      body: "Add practice reference documents to the Library and trace supported answers back to the cited passage.",
    },
  ],
  workflow: {
    heading: "From a question to the records behind it.",
    lead:
      "Treat an answer as a route into the available evidence. The records it cites, and your own judgement, are what you prepare from.",
    steps: [
      {
        title: "Choose the context and ask a focused question.",
        body:
          "Open Chats and check the selected context before writing. Choose the client you mean, or keep the whole panel selected. Focused questions with a date or a measurement work best, such as which lab results are available from a particular month.",
      },
      {
        title: "Read the answer and open its sources.",
        body:
          "Open the records an answer cites and compare dates, values and units against them. If the answer lacks enough evidence, ask a narrower question or go back to the original record.",
      },
      {
        title: "Build a library of practice references.",
        body:
          "Upload reference documents your practice is entitled to use and wait for each one's processing status before expecting it in an answer. When an answer cites the Library, check the passage and document version before using it in your work.",
        media: {
          kind: "image",
          src: "/images/guides/provider/library.webp",
          width: 1440,
          height: 470,
          alt: "The Library in Provider Workspace listing reference PDFs with Searchable processing statuses, a search field and an Upload button.",
          caption: "The Library shows each document's processing status and who can see it. Demonstration data.",
        },
      },
    ],
  },
  details: {
    heading: "What to expect from an answer.",
    items: [
      {
        title: "Drawn from what is shared.",
        body: "xHeal AI cannot retrieve health categories or dates a client has not shared. Check the client's sharing scope before asking about their health information.",
      },
      {
        title: "Proposed tasks need your confirmation.",
        body: "If an answer proposes a routine task, review the task details and the client it is for before using the explicit confirmation control.",
      },
      {
        title: "Library visibility is shown on screen.",
        body: "Check the visibility the Library displays rather than assuming every upload is shared across the practice.",
      },
      {
        title: "Kept apart from client files.",
        body: "Practice knowledge documents stay distinct from the files attached to a client's record.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "xHeal AI supports your preparation. It does not make clinical decisions; verify sources and apply your own judgement.",
      "A confident answer is not proof that a source is complete or correct. Inspect the original record before drawing a conclusion.",
      "Keep your clinical interpretation and consultation record separate from the generated answer.",
      "A document that is still processing or has failed may not be available to an answer. Check its status and the original file.",
    ],
  },
  faqs: [
    {
      q: "What information does xHeal AI use about a client?",
      a: "It answers from the health context the client has chosen to share. It cannot retrieve categories or dates outside what they share.",
    },
    {
      q: "Can I ask about more than one client?",
      a: "Yes. Choose the whole client panel as the context, or select an individual client when your question is about one person.",
    },
    {
      q: "How do I check an answer?",
      a: "Open the sources an answer cites and compare dates, values and units. If an answer cites nothing or the evidence is thin, ask a narrower question or return to the source record.",
    },
    {
      q: "Can it use our own reference documents?",
      a: "Your practice can upload reference documents to the Library. Once a document has finished processing, answers can cite passages from it for you to check.",
    },
  ],
  related: ["client-records", "messages", "health-data-sharing"],
};

export default xhealAi;
