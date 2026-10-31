import type { ProFeatureContent } from "./types";

const messages: ProFeatureContent = {
  slug: "messages",
  metaTitle: "Client messages in Provider Workspace | xHeal",
  metaDescription:
    "Reply to clients in Provider Workspace with the conversation history in view, check the recipient before you send, and keep conversations next to their records.",
  eyebrow: "Provider Workspace · Messages",
  heading: "Reply to clients in the same place.",
  lead:
    "Reply to clients from the workspace, with the conversation history in view. Messages keep your conversations with clients next to their records.",
  hero: {
    kind: "video",
    src: "/videos/professionals/inbox.mp4",
    poster: "/images/professionals/video-inbox.webp",
    alt: "A practitioner opens a client conversation in Provider Workspace messages, types a reply and sends it.",
    caption: "Inside Provider Workspace: opening a client conversation and sending a reply. Demonstration data.",
  },
  highlights: [
    {
      icon: "forum",
      title: "Conversation history in view.",
      body: "Reply from the workspace with the earlier messages in the same thread in front of you.",
    },
    {
      icon: "medical_information",
      title: "Next to the client's record.",
      body: "Your conversations with clients sit next to their records. Keep relevant consultation documentation in the client's record.",
    },
    {
      icon: "account_circle",
      title: "The right recipient.",
      body: "Keep the recipient and conversation context in view, and check who you are writing to before you send.",
    },
  ],
  workflow: {
    heading: "From an open thread to a documented follow-up.",
    lead:
      "Decide whether you need a conversation or a structured answer, and check the client's connection. For a conversation, the messaging view lives in Chats.",
    steps: [
      {
        title: "Open the client's conversation.",
        body:
          "Open the client messaging view in Chats. Complete any messaging activation prompts shown for your practice. Chats also holds xHeal AI conversations, which are separate from your messages with clients.",
      },
      {
        title: "Check the recipient, then reply.",
        body:
          "Keep the recipient and conversation context in view. Check you have the intended client before sending your message.",
      },
      {
        title: "Review responses and keep the record.",
        body:
          "Review the client's responses in the same thread. Keep relevant consultation documentation in the client's record rather than relying on the conversation alone.",
      },
    ],
  },
  details: {
    heading: "Where messages fit.",
    items: [
      {
        title: "Messages and xHeal AI are different conversations.",
        body: "Both live in Chats. An AI chat asks questions about shared health context; a message is a conversation with a client.",
      },
      {
        title: "Forms for structured answers.",
        body: "When you need structured responses rather than a conversation, your practice can assign a form from Templates and review its status in the client's forms view.",
      },
      {
        title: "For connected clients.",
        body: "Messaging is for connected clients with the required feature access. If you cannot message a client, check their connection and the controls enabled for your practice.",
      },
    ],
  },
  boundaries: {
    heading: "What to know before you rely on it.",
    items: [
      "Messaging depends on the client's connection and on the controls enabled for your practice and your role, so availability can differ between clients and team members.",
      "Check the recipient before every message. Your practice's own communication policies and consent arrangements still apply.",
      "Messages support follow-up between visits; they do not replace your clinical judgement or your consultation record. Keep relevant documentation in the client's record.",
      "Provider Workspace sits alongside your clinical record system, not in place of it. xHeal does not diagnose, treat or make clinical decisions.",
    ],
  },
  faqs: [
    {
      q: "Where do client messages live?",
      a: "In Chats. Open the client messaging view there, and complete any messaging activation prompts shown for your practice. AI chats in the same area are separate conversations.",
    },
    {
      q: "Can I message every client?",
      a: "Messaging is for connected clients with the required feature access. If a client cannot be messaged, check their connection and the controls enabled for your practice.",
    },
    {
      q: "Should I use a message or a form?",
      a: "Use a message for a conversation. When you need structured answers, assign a form from Templates and review its response status in the client's forms view.",
    },
    {
      q: "How does this fit with our current software?",
      a: "Use Provider Workspace for services, bookings, documents and shared health information alongside your clinical record system. We'll discuss your current tools and setup needs during the demo.",
    },
  ],
  related: ["xheal-ai", "care-programmes", "client-records"],
};

export default messages;
