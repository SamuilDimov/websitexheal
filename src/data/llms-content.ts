// Editorial source for /llms.txt and /llms-full.txt.
//
// Blog posts and guides are listed automatically from `blog-posts.ts` and
// `guides.ts`. This file holds what cannot be derived from them: the product
// summary, the claim-scoped availability statements, the product page list and
// any hand-written summary that should replace a post excerpt or guide
// description in the index.

import { providerShowcase } from "../lib/provider-site.ts";

export type LlmsLink = {
  title: string;
  path: string;
  summary?: string;
};

export const llmsBrandLine = "Stop guessing. Start knowing.";

export const llmsSummary =
  "xHeal is a personal health companion that connects the health records, wearable data and daily notes a member chooses to add, helping them ask questions, explore patterns and understand their health. Members can also create reports for care conversations. Sharing with a connected practice is a separate choice in the app.";

export const llmsIntro =
  "xHeal was co-founded by Trifon Getsov following his four-year search for answers about his own health. Founder accounts describe individual experiences, not general clinical validation. xHeal does not diagnose, treat or prescribe. Pattern associations do not establish causation.";

export const llmsAvailability: string[] = [
  "The website links to the App Store for iPhone and Google Play for Android. Check the store listing for regional availability. Current in-app purchase screens determine feature access, usage allowances, trial eligibility and subscription terms.",
  "Explore Provider Workspace by booking a demo. Members choose whether to share health context; public clinic discovery does not grant access. A demo request is followed by arranging a time.",
  "The clinic map includes researched listings and separately identified connected providers. Coverage is incomplete and updated as records are researched. A listing or connection is not a clinical endorsement.",
  "xHeal stores records and conversation history and uses service providers for processing. It is not an on-device-only store. Revoking live access cannot recall exported reports.",
];

export const llmsAvailabilityLinks: LlmsLink[] = [
  { title: "Data and sharing explained", path: "/how-we-handle-data" },
  { title: "Clinic map", path: "/clinics" },
  { title: "Listing methodology", path: "/clinics/methodology" },
];

// Listed only when the full provider site publishes these pages.
const providerFeaturePages: LlmsLink[] = [
  { title: "Provider Workspace: Client records", path: "/professionals/client-records", summary: "A clinic-managed record of details, visits and files, alongside the history a client chooses to share" },
  { title: "Provider Workspace: Client-controlled sharing", path: "/professionals/health-data-sharing", summary: "Clients choose which health categories to share and from which date; account linking alone does not grant access" },
  { title: "Provider Workspace: Services & online booking", path: "/professionals/online-booking", summary: "Publish services with duration, price and location so clients can book in xHeal" },
  { title: "Provider Workspace: Appointments", path: "/professionals/appointments", summary: "Follow bookings from confirmation through completion, with time, practitioner, price, status and any shared context" },
  { title: "Provider Workspace: Sessions & notes", path: "/professionals/session-notes", summary: "Document consultations with reusable note templates and keep visit files with the client; works alongside a clinical record system" },
  { title: "Provider Workspace: Care programmes & follow-up", path: "/professionals/care-programmes", summary: "Dated programmes and forms for connected clients; task completion records app activity, not a clinical outcome" },
  { title: "Provider Workspace: xHeal AI", path: "/professionals/xheal-ai", summary: "Ask about a client's shared context and check the cited sources; supports preparation and does not make clinical decisions" },
  { title: "Provider Workspace: Messages", path: "/professionals/messages", summary: "Reply to connected clients from the workspace with the conversation history in view" },
  { title: "Provider Workspace: Practice analytics", path: "/professionals/practice-analytics", summary: "Operational trends from bookings and appointment statuses; describes practice activity, not clinical outcomes" },
  { title: "Provider Workspace: Team & roles", path: "/professionals/team-and-roles", summary: "Create a practice workspace, invite colleagues with a role and manage access; client sharing choices still apply" },
];

export const llmsProductPages: LlmsLink[] = [
  { title: "Home", path: "/", summary: "Bring health information together, understand what changed and prepare for an appointment" },
  { title: "About", path: "/about", summary: "Founding story, team, and medical advisors" },
  { title: "For Professionals", path: "/professionals", summary: "Review client-shared records, wearable trends and symptom notes before appointments. Book a demo of Provider Workspace and discuss setup and commercial terms for your practice; it is not a clinical system of record." },
  ...(providerShowcase ? providerFeaturePages : []),
  { title: "Workouts & Recovery", path: "/workouts", summary: "Readiness-based workout guidance, session logging, and progress tracking" },
  { title: "Nutrition", path: "/nutrition", summary: "Seven-day meal planning based on targets, restrictions, allergies, and preferences" },
  { title: "Mindfulness & Wellbeing", path: "/mindfulness", summary: "Contextual breathing practices, mood check-ins, and mindful activity" },
  { title: "Chat With Your Health", path: "/chat-with-your-health", summary: "AI health assistant" },
  { title: "Health Timeline", path: "/health-timeline", summary: "Unified view of health history across sources" },
  { title: "Flare-Up Trigger Patterns", path: "/flare-up-trigger-patterns", summary: "Symptom tracking and exploration of possible associations" },
  { title: "Health Awareness", path: "/health-awareness", summary: "Understanding the information in a member's health profile" },
  { title: "Specialist-Ready Reports", path: "/specialist-ready-reports", summary: "Appointment preparation and data summaries" },
  { title: "Log Life Events", path: "/log-life-events", summary: "Contextual health event logging" },
  { title: "Example appointment summary", path: "/specialist-ready-reports#example-summary", summary: "A fictional lab report, wearable trend and note shown alongside a readable summary; illustrative workflow, not a patient outcome" },
  { title: "Guides", path: "/guides", summary: "How-to guides for using the xHeal app, grouped by feature" },
  { title: "Blog", path: "/blog", summary: "Articles on health records, wearables, appointments and xHeal product updates" },
  { title: "Support", path: "/support", summary: "Frequently asked questions about xHeal features and how to use them" },
];

export const llmsAuthors: LlmsLink[] = [
  {
    title: "Trifon Getsov: Author Bio",
    path: "/team/trifon-getsov",
    summary: "CEO and co-founder, writing about his own experiences and the product. Articles identify their author and any named reviewer individually; product updates are not universally medically reviewed.",
  },
];

export const llmsLegalPages: LlmsLink[] = [
  { title: "Privacy Policy", path: "/privacy-policy" },
  { title: "Terms & Conditions", path: "/terms-conditions" },
  { title: "Cookie Policy", path: "/cookie-policy" },
];

// Index titles that replace a long or overstated headline. The full-text file
// keeps the published page title.
export const llmsBlogTitles: Record<string, string> = {
  "how-to-know-which-lab-tests-to-order": "Questions about lab testing",
  "case-study-how-xheal-helped-me-reduce-early-insulin-resistance": "A Lab Result I Wanted to Understand",
  "how-xheal-connected-my-headaches-to-my-eyes": "Recurring Headaches That Led to an Eye Exam",
  "understanding-your-health-data": "Understanding Your Health Data: A Complete Guide",
  "understanding-hrv-the-number-that-predicts-tomorrow": "What Does HRV Mean? Heart Rate Variability Explained",
  "how-sleep-stress-nutrition-connect": "The Sleep-Stress-Nutrition Triangle",
  "the-lab-tests-your-annual-checkup-misses": "6 Lab Tests Your Annual Checkup Misses",
  "from-four-hospitals-to-one-timeline": "How to Organize Medical Records from Multiple Hospitals",
  "overtraining-how-my-data-proved-it": "Overtraining and Recovery: What My HRV, Resting Heart Rate and Sleep Data Showed",
};

// Index summaries that replace a post excerpt. Use one when an excerpt reads as
// marketing copy and the index needs a narrower, claim-scoped description.
export const llmsBlogSummaries: Record<string, string> = {
  "chronic-condition-management-guide": "Symptom histories, records, wearable research limits and care-team communication",
  "what-happens-48-hours-before-a-flare-up": "What studies of rheumatoid arthritis flares show, with limits on prediction windows and xHeal alert claims",
  "five-flare-up-triggers-hiding-in-plain-sight": "Context to discuss; timing and associations do not establish a cause",
  "understanding-your-health-data": "Pillar guide connecting HRV, lab results, wearable blind spots, and sleep-stress-nutrition patterns",
  "understanding-hrv-the-number-that-predicts-tomorrow": "HRV measurement methods, individual context and the limits of using trends",
  "your-apple-watch-tracks-47-metrics": "Wearable estimates alongside lab reports, medications, nutrition, history and subjective experience",
  "how-sleep-stress-nutrition-connect": "How sleep, stress and eating patterns can feed into each other, the limits of the cortisol research, and 5 places to start",
  "the-lab-tests-your-annual-checkup-misses": "Six tests often left out of routine panels (HOMA-IR, hs-CRP, ferritin, vitamin D, thyroid antibodies and HbA1c), and how to ask your care team whether they apply to you",
  "from-four-hospitals-to-one-timeline": "A personal account of gathering records from patient portals such as MyChart, PDFs and other sources into one timeline; check which connections your app offers",
  "how-to-know-which-lab-tests-to-order": "A founder's personal account of discussing results and follow-up testing",
  "the-doctor-visit-cheat-sheet": "One-page health summary template, top questions to ask, doorknob moment avoidance",
  "what-your-specialist-wishes-you-brought": "Editorial preparation guide; confirm the practice's requirements and keep source records available",
  "overtraining-how-my-data-proved-it": "Comparing HRV, resting heart rate and sleep patterns when reviewing training and recovery",
  "case-study-how-xheal-helped-me-reduce-early-insulin-resistance": "Trifon Getsov's personal beta-testing account; not a diagnosis, clinical validation or evidence of treatment effectiveness",
  "xheal-at-health-optimisation-summit": "More than 230 demos at booth B57 in London, where practitioners asked about client consent and using xHeal under their own brand; follow-up requests were not signed partnerships",
  "six-months-building-xheal-v2": "The features, internal testing, automated checks and release work behind xHeal v2; engineering checks, not clinical validation",
  "how-xheal-connected-my-headaches-to-my-eyes": "Kalin Stoev's personal account of recurring headaches that led to an eye exam; the eye doctor, not xHeal, assessed his vision",
};

// Index summaries that replace a guide description, keyed by `category/slug`.
export const llmsGuideSummaries: Record<string, string> = {
  "advanced-features/document-upload": "Timeline upload, processing status and checking the source information",
  "understanding-your-health/xheal-score": "Read the definition in the installed app; awareness, readiness and clinical measurements are different",
  "account-rewards/subscription-plans": "Where to check current plan terms and manage an Apple-billed subscription",
  "getting-started/connecting-apple-health": "Choose which Apple Health categories xHeal can read; what appears depends on your devices, their permissions and what they write to Apple Health",
  "nutrition/logging-food": "Log a meal from a photo-based estimate you can review and edit, or enter calories and macros manually",
  "vitals-tracking/vitals-overview": "Where to find the health measurements available in xHeal and open their detail",
  "vitals-tracking/viewing-trends": "Read a measurement's trend chart across different time ranges",
  "ai-companion/chatting-with-xheal": "Start a conversation and ask focused questions about the health information you have added",
  "ai-companion/asking-health-questions": "Frame specific, time-bound questions about your health information",
  "mindfulness/mood-check-ins": "Record mood, energy, stress and anxiety, and review entries by date",
  "mindfulness/breathing-exercises": "Start a guided breathing session and save it to activity history or Apple Health Mindful Minutes",
};

// Blog categories listed under "Optional" in the index: an agent with limited
// context can skip them without missing core product information.
export const llmsOptionalBlogCategories = new Set<string>(["newsletter"]);
