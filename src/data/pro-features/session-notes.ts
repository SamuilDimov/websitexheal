import type { ProFeatureContent } from "./types";

const sessionNotes: ProFeatureContent = {
  slug: "session-notes",
  metaTitle: "Session notes and client files | xHeal",
  metaDescription:
    "Document each consultation in a session linked to the right client, use reusable note templates and keep PDFs and session documents with the client's record.",
  eyebrow: "Provider Workspace · Sessions & notes",
  heading: "Keep each consultation with the right client.",
  lead:
    "Start a session from the client's record, structure your note with a template your practice reuses, and keep the reports and files that belong to the visit with their profile.",
  hero: {
    kind: "image",
    src: "/images/guides/provider/patient-sessions.webp",
    width: 1340,
    height: 540,
    alt: "A client's Sessions tab in the clinic record, with a New session button, search, a scope filter and an existing metabolic review session.",
    caption: "Start from the client's Sessions tab to keep their identity in view, then use New session for the next consultation. Fictional demonstration data.",
  },
  highlights: [
    {
      icon: "clinical_notes",
      title: "Sessions linked to the client.",
      body: "Start a session from the client's record or from Sessions, and confirm the client before you write anything.",
    },
    {
      icon: "edit_note",
      title: "Reusable note templates.",
      body: "Give consultations a consistent structure with headings and prompts your practice reuses, then fill in the facts for this visit.",
    },
    {
      icon: "upload_file",
      title: "Files kept with the record.",
      body: "Upload PDFs to the client's clinic record and attach consultation material to the session it belongs to.",
    },
  ],
  workflow: {
    heading: "From an open record to a saved session.",
    lead:
      "Sessions holds consultation work, and every session belongs to a client. Work from the client's record so the note, its documents and its history stay together.",
    steps: [
      {
        title: "Start a session for the right client.",
        body:
          "Open the client's record and review their existing sessions, or start from Sessions and select the client. Confirm you have the right person before entering consultation information, and keep any client context and documents shown alongside the session in view.",
      },
      {
        title: "Choose a note template.",
        body:
          "Templates holds your practice's reusable note structures. Name a template clearly, choose who can use it and add the headings and prompts your consultations need, keeping client-specific facts out of it. When you start a note, pick the template or begin with a blank editor, then replace the prompts with what happened in this visit.",
        media: {
          kind: "image",
          src: "/images/guides/provider/note-template.webp",
          width: 1340,
          height: 730,
          alt: "An empty note template editor with fields for title, description, availability, category and template content.",
          caption: "New template opens this editor, where you name the template, choose who can use it and add reusable headings or placeholders. Demonstration workspace; this example has not been saved.",
        },
      },
      {
        title: "Save the record and check it.",
        body:
          "Write the consultation note and watch the save state. Confirm names, dates and any copied information before you leave, then reopen the session from the client's history to check the saved record.",
      },
      {
        title: "Keep documents in the right place.",
        body:
          "Use Files on the clinic record for client-level PDFs: choose Upload PDF, search by name and open the preview to check the contents. For material from a particular consultation, use the session's document controls after checking the client and session.",
        media: {
          kind: "image",
          src: "/images/guides/provider/files.webp",
          width: 1340,
          height: 430,
          alt: "The Files tab of a client's clinic record, with a file search, an Upload PDF button and a note of the 10 MB size limit.",
          caption: "Files on the clinic record holds client-level PDFs of up to 10 MB. This demonstration record has no uploaded files yet.",
        },
      },
    ],
  },
  details: {
    heading: "Where each part of the record lives.",
    items: [
      {
        title: "Sessions.",
        body: "Each saved session is associated with its client and can be reopened from their session history for review.",
      },
      {
        title: "Note templates.",
        body: "Templates give your notes a shared structure. Each client's note stays specific to their visit.",
      },
      {
        title: "Notes and forms.",
        body: "Forms and note templates sit in the same Templates library. A form collects structured answers; a note template structures your own documentation.",
      },
      {
        title: "Clinic files.",
        body: "The client's Files tab accepts readable PDFs of 10 MB or smaller, not photos or other file types.",
      },
      {
        title: "Shared xHeal documents.",
        body: "Documents a connected client shares from xHeal appear in their document or timeline view, subject to their sharing choices. Uploading a clinic PDF does not add it to the client's own xHeal timeline.",
      },
      {
        title: "Sharing a note.",
        body: "Saving a note and sharing it with a connected client are separate actions. Review the exact content before you share.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "Provider Workspace sits alongside your clinical record system, not in place of it. It is not a clinical system of record, and xHeal does not diagnose, treat or make clinical decisions.",
      "Navigation and editing controls depend on your role, so not every team member will see every session, template or file control.",
      "Sessions, notes and files belong to your practice's clinic record. They are separate from the health information a client chooses to share, and revoking that sharing does not erase them.",
    ],
  },
  faqs: [
    {
      q: "Does a client need an xHeal account before we can document a session?",
      a: "No. Your practice can keep details, sessions and files in a clinic-managed record without an xHeal account or an email address, and invite the client to connect xHeal later.",
    },
    {
      q: "Can we use our own note structure?",
      a: "Yes. Create note templates with the headings and prompts your practice uses, choose who can use each one, and pick a template when you start a note.",
    },
    {
      q: "What files can we keep with a client?",
      a: "The client's Files tab accepts readable PDFs of 10 MB or smaller. Consultation-specific material can be attached through the session's document controls.",
    },
    {
      q: "Does this replace our clinical record system?",
      a: "No. Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["client-records", "care-programmes", "appointments"],
};

export default sessionNotes;
