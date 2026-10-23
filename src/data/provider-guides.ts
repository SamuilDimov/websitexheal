import type { GuideNavigationCategory } from "../types/content";

export const providerGuideRoot = "/professionals/guides";
export const providerGuidesUpdated = "2026-10-23";

export const providerCategories = [
  { slug: "getting-started", label: "Get started", icon: "rocket_launch", description: "Find your workspace and take your first useful steps." },
  { slug: "practice-setup", label: "Set up your practice", icon: "storefront", description: "Prepare your services, team and booking link." },
  { slug: "patients", label: "Add and connect patients", icon: "groups", description: "Create clinic records and understand patient sharing." },
  { slug: "patient-review", label: "Prepare for a visit", icon: "monitoring", description: "Read the history and health information available to you." },
  { slug: "sessions", label: "Document a consultation", icon: "description", description: "Keep sessions, templates and files organised." },
  { slug: "follow-up", label: "Continue care", icon: "event_note", description: "Use programmes, forms and monitoring between visits." },
  { slug: "ai-knowledge", label: "AI and practice knowledge", icon: "smart_toy", description: "Ask focused questions and check the original sources." },
  { slug: "practice-management", label: "Manage your workspace", icon: "tune", description: "Review appointments, analytics and preferences." },
] as const;

export interface ProviderGuide {
  category: typeof providerCategories[number]["slug"];
  slug: string;
  title: string;
  description: string;
  audience: string;
  patientContext: string;
  before: string;
  steps: string[];
  outcome: string;
  troubleshooting: string;
  prerequisites?: string[];
  screenshots?: {
    afterStep: number;
    src: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
  }[];
}

// Ordered as a learning journey. Prerequisites use category/slug identities.
// Source and release boundaries are recorded in docs/provider-guides.md.
export const providerGuides: ProviderGuide[] = [
  {
    category: "getting-started", slug: "welcome", title: "Welcome to your provider workspace",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/workspace.webp", width: 1440, height: 850, alt: "Provider workspace showing Analytics and the main navigation rail", caption: "Once you enter your workspace, use Clients for patient records and Sessions for consultation work. This example shows the fictional practice's Analytics dashboard." }],
    description: "Go from a practice workspace to your first patient and documented visit.",
    audience: "All team members", patientContext: "Clinic-managed and connected patients",
    before: "Have your provider sign-in details or a team invitation ready.",
    steps: ["Create a practice workspace if you are setting up a new practice, or accept your team's invitation if you are joining one. Use the account associated with that invitation.", "Open Clients to find an existing patient or create a clinic-managed patient. A clinic patient does not need an xHeal account or an email address.", "Open the patient's record and review the information your practice has recorded. If they connect xHeal, check which health categories and dates they share before reviewing their health information.", "Start a session for the correct patient, choose a note template if useful, and save your consultation record. Add follow-up activities when they fit the patient's connection and sharing state."],
    outcome: "You know the shortest route to a useful record: workspace, patient, review, session and follow-up.",
    troubleshooting: "A clinic record and shared xHeal health information are different views. Connecting an account does not automatically grant access to every health category.",
  },
  {
    category: "getting-started", slug: "create-workspace", title: "Create your practice workspace",
    description: "Register as a provider and work through practice setup.", audience: "Practice owners", patientContext: "No patient required",
    before: "Use the email you want associated with your provider account and have your practice details ready.",
    steps: ["Open provider registration and follow the account and verification prompts. Sign in with that account when registration is complete.", "Create your practice and enter the business details requested. Check the practice name before continuing; it identifies the workspace your team will use.", "Complete your practitioner profile, then work through locations, services and team setup. Use the available skip controls for steps you will complete later.", "Review the remaining setup screens and open the workspace. Check the practice switcher before adding patients or changing settings."],
    outcome: "Your account has a practice workspace that you can continue configuring.",
    troubleshooting: "If you were invited to an existing practice, use the join flow instead of creating a duplicate practice. Setup plan screens are not evidence of a completed charge; confirm billing arrangements with xHeal support.",
    prerequisites: ["getting-started/welcome"],
  },
  {
    category: "getting-started", slug: "join-practice", title: "Join an existing practice",
    description: "Accept a team invitation and complete your practitioner profile.", audience: "Invited team members", patientContext: "No patient required",
    before: "Ask the practice owner or administrator for your invitation.",
    steps: ["Open the invitation link and check the practice name. Follow the sign-in or registration prompts for the intended provider account.", "Accept the invitation shown to you. If you have multiple invitations, select the correct practice.", "Complete the profile prompts, including your name and relevant practitioner details, then open the workspace.", "Check the selected practice and the sections available to your role. Ask an owner or administrator to review access if you need additional responsibilities."],
    outcome: "You can work in the invited practice with your assigned access.",
    troubleshooting: "An expired or unusable invitation needs a replacement from the practice. If you signed in with another account, return to the invitation with the intended account rather than creating another workspace.",
  },
  {
    category: "getting-started", slug: "workspace-navigation", title: "Find your way around the workspace",
    screenshots: [{ afterStep: 3, src: "/images/guides/provider/workspace.webp", width: 1440, height: 850, alt: "Staging provider workspace with the left navigation rail beside the Analytics dashboard", caption: "The left rail keeps Clients, Sessions, Chats, Practice, Templates and Library in reach. Analytics is selected in this example." }],
    description: "Know where patients, visits, notes and practice settings live.", audience: "All team members", patientContext: "Clinic-managed and connected patients",
    before: "Sign in and select your practice.",
    steps: ["Use Clients to open patient records and Appointments to review visits. Sessions holds consultation work; check the linked patient before editing a session.", "Use Chats for AI conversations and the patient messaging view available to your practice. Keep the recipient and conversation context in view.", "Open Practice for locations and services, Templates for reusable notes and forms, and Library for your practice's knowledge documents.", "Use the account menu for Settings and appearance preferences. Use the practice switcher when working across practices, then check the workspace name again."],
    outcome: "You can find the right part of the workspace without starting a duplicate record or session.",
    troubleshooting: "Navigation and editing controls depend on your role. A missing administrative control does not mean the practice has no configuration.",
  },
  {
    category: "practice-setup", slug: "locations-and-services", title: "Set up locations and services",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/locations.webp", width: 1440, height: 600, alt: "Practice Locations view with location cards, opening hours and Add location controls", caption: "Practice opens the locations view. Each card summarises opening hours and assignments; use Services in the same section to review bookable services." }],
    description: "Describe where you work and what patients can book.", audience: "Owners and administrators with editing access", patientContext: "No patient required",
    before: "Have location details, service descriptions and practitioner assignments ready.",
    steps: ["Open Practice and add or review your locations. Check the name, address and contact details before saving.", "Open Services and create or edit a service. Complete the duration, pricing and other fields shown in the editor.", "Choose the available location and practitioner options for that service. Review the requested health-sharing categories and history window when configuring a service that asks for health context.", "Save the service and review its availability and published state. Open the booking experience to check the service and location a patient will see."],
    outcome: "Your service configuration describes the visit and, where relevant, the health context you request.",
    troubleshooting: "A service's requested sharing is not the patient's final consent. Patients can choose a narrower set of categories or dates. Check assignments and publication settings if a service is missing from booking.",
    prerequisites: ["getting-started/create-workspace"],
  },
  {
    category: "practice-setup", slug: "invite-team", title: "Invite your team and review access",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/team.webp", width: 1340, height: 650, alt: "Team settings with the fictional Avelune roster, access roles and Invite member button", caption: "Review the active roster and access column before choosing Invite member. Pending invitations appear separately from colleagues who already have workspace access." }],
    description: "Add colleagues to the right practice with the appropriate role.", audience: "Owners and administrators with team access", patientContext: "No patient required",
    before: "Confirm the colleague's email and the responsibilities they need.",
    steps: ["Open your practice's team management view and review the existing roster before creating an invitation.", "Choose the invitation action, enter the colleague's details and select the role offered by the interface. Review the access guidance alongside the role.", "Send or share the invitation using the available controls. Review pending invitations rather than adding the same colleague repeatedly.", "After acceptance, check the member's profile, role and any service assignments. Keep practitioner details and photos current where they appear in booking."],
    outcome: "Your colleague can join the intended practice with an identifiable profile and assigned role.",
    troubleshooting: "An invitation being created is different from being accepted. Use the pending invitation controls when a colleague cannot join, and check the destination email before replacing an invitation.",
  },
  {
    category: "practice-setup", slug: "booking-link", title: "Share your practice booking link",
    description: "Help patients find the right service, location and practitioner.", audience: "Owners and administrators", patientContext: "New and existing patients",
    before: "Configure and publish the services and locations you want patients to find.",
    steps: ["Open the booking-link section in Settings and review the practice link and options available.", "Copy the link and open it in a separate browser tab. Check the practice identity and the services, locations and practitioners displayed.", "Review the booking steps from the patient's perspective, including the health-sharing request where applicable. Guest checkout depends on your configuration.", "Share the checked link on your practice website or in patient communications. Review resulting visits in Appointments."],
    outcome: "Patients have a direct route to the practice's available booking experience.",
    troubleshooting: "If the booking page has no suitable service, check service publication and location or practitioner assignments. A booking link and a patient account-connection invitation serve different purposes.",
    prerequisites: ["practice-setup/locations-and-services"],
  },
  {
    category: "patients", slug: "clinic-managed-patient", title: "Create a patient without an xHeal account",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/new-patient.webp", width: 564, height: 414, alt: "Create new patient dialog with patient identifier, name, date of birth, gender, email and phone fields", caption: "Choose New patient in Clients to open this form. An identifier can be assigned automatically; an email address is not required. The clinical-information and attachment fields continue below this crop." }],
    description: "Keep patient details, session history and PDFs in a clinic-managed record.", audience: "Team members with patient editing access", patientContext: "Clinic-managed patients",
    before: "Check Clients for an existing record and confirm the patient's identity.",
    steps: ["Open Clients and choose the action to create a new patient. Enter a first or last name and the other details you have. Email and an xHeal account are not required.", "Add a patient identifier if your practice uses one, or leave it blank for automatic assignment. Review date of birth and contact details before saving.", "Record relevant medical history, medications, allergies and notes in the fields shown. Attach readable PDFs if useful; each file must be 10 MB or smaller.", "Choose Add patient. Open the saved record and use Details, Sessions and Files to maintain the clinic's information. You can invite the patient to connect xHeal later."],
    outcome: "Your practice has a patient record that can hold details, sessions and files independently of xHeal health sharing.",
    troubleshooting: "If the patient was created but an attachment failed, use Retry attachments or open the patient record. Do not create the patient again. If an edit conflicts with another update, preserve your draft and reload the latest record.",
  },
  {
    category: "patients", slug: "connect-patient", title: "Connect a patient to xHeal",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/connection.webp", width: 1290, height: 235, alt: "Clinic record header for Olivia Bennett with the xHeal app menu showing Linked", caption: "The xHeal app menu is at the top right of the clinic record. This example is already Linked; that account state is separate from the patient's health-sharing choices." }],
    description: "Invite a patient by email or staff-assisted link and check their connection state.", audience: "Owners and administrators", patientContext: "Clinic-managed patients connecting an xHeal account",
    before: "Open the correct clinic patient record and verify their contact details.",
    steps: ["Open the xHeal app connection menu on the patient record. Review whether the account is Not linked, Pending, Linked or Disconnected.", "Choose Invite patient. Select Email when the saved address belongs to the intended patient, or Staff-assisted QR / link when you will help them connect.", "For email, confirm the intended recipient and whether to send the invitation email. For staff assistance, let the patient open the link or scan the QR code and request connection.", "Review any patient-requested connection, confirm identity and approve it using the available controls. Check the connection state after completion.", "Open Shared health when available and review the categories and dates the patient has chosen. Linking the account does not itself grant health-data access."],
    outcome: "The clinic record is connected to the intended patient account, with health sharing shown separately.",
    troubleshooting: "Invitation created does not always mean email sent; read the confirmation. Check expiry and pending state before replacing an invitation. Use the account-link controls carefully if an existing account needs linking or an incorrect link needs correction.",
    prerequisites: ["patients/clinic-managed-patient"],
  },
  {
    category: "patients", slug: "sharing-and-access", title: "Understand patient sharing and access",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/sharing.webp", width: 750, height: 175, alt: "Health context sharing tooltip beside fictional patient Olivia Bennett, showing All xHeal data, any time", caption: "Open the shield beside the patient's name to read the health-sharing scope. This demo shares all categories with no date limit; a patient's own scope may be narrower." }],
    description: "Distinguish the clinic record from Shared, Partial and Private health information.", audience: "All team members", patientContext: "Connected patients",
    before: "Open the patient's record and read the current sharing summary.",
    steps: ["Check whether health sharing is Shared, Partial or Private. Partial access can exclude categories, older records, or both.", "Review the available categories: Vitals & scores, Lab results, Health timeline, Documents, Journal & daily logs, and Routine & tasks.", "Check the earliest shared date before interpreting a trend or searching for an older document. A record outside the sharing window may not be visible.", "Treat Not shared by the patient as an access state. Ask the patient to review their sharing choices in xHeal if more context is needed.", "Use the clinic record for the details, history, sessions and files maintained by your practice. Those remain distinct from the patient's shared xHeal information."],
    outcome: "You can explain which information is available and avoid confusing withheld data with missing health history.",
    troubleshooting: "Clinic membership and account linking do not override patient sharing choices. Revoking health sharing does not erase the clinic's own record or recall a copy already exported or received.",
    prerequisites: ["patients/connect-patient"],
  },
  {
    category: "patient-review", slug: "pre-visit-review", title: "Prepare for a patient visit",
    screenshots: [{ afterStep: 3, src: "/images/guides/provider/patient-overview.webp", width: 1340, height: 810, alt: "Classic patient overview for fictional Olivia Bennett with record tabs, visit figures, key measures, routine progress and the last note", caption: "The Classic overview places visit figures above Since the last visit. Use the tabs for Timeline, Vitals, Lifestyle and other details. Clinic record opens the practice-maintained record." }],
    description: "Review the right record, recent changes and source dates before a consultation.", audience: "Practitioners and care team members", patientContext: "Clinic-managed and connected patients",
    before: "Confirm the patient and the information your role and their sharing choices allow you to see.",
    steps: ["Open the patient from Clients or the relevant appointment. Check their identity before reviewing the record.", "For a clinic-managed patient, review Details, Sessions and Files. For a connected patient, check the sharing summary before opening health sections.", "Review the Overview and available pre-visit information. Classic and Health-first layouts place information differently; the selected layout can be changed in Settings.", "Open the underlying labs, vitals, timeline items or documents for anything you want to discuss. Check dates, units and original sources rather than relying only on a summary.", "Start a session for the patient and carry forward the questions or observations relevant to this visit."],
    outcome: "You have a focused view of the available history and a session linked to the right patient.",
    troubleshooting: "A different overview layout does not imply lost data. If a section is unavailable, check sharing categories, date coverage and your role before assuming the information has been deleted.",
    prerequisites: ["patients/sharing-and-access"],
  },
  {
    category: "patient-review", slug: "labs-vitals-and-history", title: "Review labs, vitals and patient history",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/vitals.webp", width: 1340, height: 800, alt: "Olivia Bennett's Vitals tab with searchable measurements, lab results and units", caption: "Vitals groups the available measurements and lab results. Search for a measure or select its card to inspect the detail; compare units and dates before interpreting a value." }],
    description: "Move from a result or trend to its dates, ranges and supporting record.", audience: "Practitioners and care team members", patientContext: "Patients sharing the relevant health categories",
    before: "Check whether labs, vitals, timeline and documents are included in the patient's shared scope.",
    steps: ["Open the relevant health section from the patient record. Select the measurement or result you want to review.", "Use the available period controls to compare dates. Check the unit, reference range, source and coverage of the displayed values.", "Open the timeline or document detail to inspect the original information. Keep a reported value distinct from an AI-generated interpretation.", "Review Journal and Lifestyle for the meals, workouts, mindfulness and daily logs available around the same dates. Patient-entered activity and wearable measurements provide different kinds of context."],
    outcome: "You can trace a summary back to the available measurements and dated patient history.",
    troubleshooting: "A blank period may reflect no recorded data or a sharing-date boundary. Extracted results can contain errors; compare values and units with the original document and report display problems to support.",
    prerequisites: ["patient-review/pre-visit-review"],
  },
  {
    category: "sessions", slug: "first-session", title: "Start and document a patient session",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/patient-sessions.webp", width: 1340, height: 540, alt: "Olivia Bennett's clinic Sessions tab with New session, search, scope and an existing metabolic review", caption: "Start from the patient's Sessions tab to keep their identity in view. Review existing sessions first, then use New session for the next consultation." }],
    description: "Open a consultation workspace and keep the note attached to the right patient.", audience: "Team members with session access", patientContext: "Clinic-managed and connected patients",
    before: "Open or create the patient's clinic record and review any existing sessions.",
    steps: ["Start a session from the patient's record or from Sessions. Select and confirm the patient before entering consultation information.", "Choose an available note template or begin with the editor. Review any patient context and documents shown alongside the session.", "Write the consultation note and review the save state. Confirm names, dates and any copied information before leaving the session.", "Return to the patient's session history and reopen the session to check the saved record. Add documents through the session's available controls when they belong to that consultation."],
    outcome: "A saved session is associated with the correct patient and can be reopened for review.",
    troubleshooting: "Do not treat a recording-style interface as proof of live transcription. The source reviewed for this guide includes a demonstration scribe; browser-local transcription is a separate upcoming release. Use the working note editor for your session record.",
    prerequisites: ["patients/clinic-managed-patient"],
  },
  {
    category: "sessions", slug: "note-templates", title: "Use reusable note templates",
    screenshots: [{ afterStep: 2, src: "/images/guides/provider/note-template.webp", width: 1340, height: 730, alt: "Empty note-template editor with title, description, availability, category and template content fields", caption: "New template opens this editor. Name the template, choose who can use it, and add reusable headings or placeholders in Template content. This example has not been saved." }],
    description: "Create a consistent consultation structure and review each patient-specific note.", audience: "Team members with template and note editing access", patientContext: "Clinic-managed and connected patients",
    before: "Decide which headings your practice needs and check the existing Templates library.",
    steps: ["Open Templates and select the note-template collection. Review an existing template or create one using the available editor.", "Name the template clearly and add reusable headings and prompts. Keep patient-specific facts out of the reusable template.", "Save the template, then choose it when preparing a patient session or note. Replace prompts with the facts and observations for this visit.", "Review the saved note and its available revision controls. If sharing a note with a connected patient, review the sharing action and the exact content first; saving and sharing are separate actions."],
    outcome: "Your practice has a reusable note structure while each patient's note remains specific to their visit.",
    troubleshooting: "Forms and note templates share the Templates library but have different purposes. A form collects structured answers; a note template structures your own documentation.",
    prerequisites: ["sessions/first-session"],
  },
  {
    category: "sessions", slug: "patient-files", title: "Manage patient PDFs and session documents",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/files.webp", width: 1340, height: 430, alt: "Clinic patient Files tab with Search files, Upload PDF and the 10 MB size limit", caption: "Use Files on the clinic record for patient-level PDFs. Upload PDF accepts files up to 10 MB; this demo record has no uploaded files yet." }],
    description: "Keep clinic files organised and distinguish them from shared xHeal documents.", audience: "Team members with file access", patientContext: "Clinic-managed and connected patients",
    before: "Identify whether the document belongs to the clinic patient record, a specific session or the patient's shared health information.",
    steps: ["For a clinic-managed record, open Files and choose Upload PDF. Select a non-empty PDF no larger than 10 MB.", "Wait for the upload to finish, then search for the file by name and open its preview to check the contents.", "For consultation-specific material, open the relevant session and use its document controls. Check the patient and session before attaching anything.", "For a patient's shared xHeal documents, use the available document or timeline view and check sharing access. Uploading a clinic PDF is not the same as adding a record to the patient's own xHeal timeline."],
    outcome: "The document is stored in the appropriate record and can be found again.",
    troubleshooting: "The clinic patient Files flow accepts PDFs, not arbitrary photos. If a preview fails, check the file itself and retry the preview before uploading duplicate copies.",
  },
  {
    category: "follow-up", slug: "care-programmes", title: "Create and review a dated care programme",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/routine.webp", width: 1340, height: 800, alt: "Olivia Bennett's Routine view with Create program, Day and Programs controls, dates and daily progress", caption: "Review the selected date and existing routine before choosing Create program. Day shows daily tasks and progress; Programs opens the programme view." }],
    description: "Plan supported routine tasks, review their status and extend a programme when appropriate.", audience: "Practitioners with programme editing access", patientContext: "Connected patients with relevant routine access",
    before: "Review the patient's existing routine and confirm that the programme fits the intended dates.",
    steps: ["Open the patient's Routine and programme controls. Review existing tasks and active programmes before adding another.", "Create a programme using the supported task types and schedule controls. Check start and end dates and the instructions the patient will receive.", "Review and save the programme using the confirmation shown. Open the relevant routine dates to check the resulting tasks.", "At follow-up, review Completed, Skipped and Pending tasks. Use programme extension controls when you want to continue a dated programme, and check the new dates before confirming."],
    outcome: "The patient has a dated set of supported tasks that you can review over time.",
    troubleshooting: "Task completion records app activity, not a clinical outcome. Check the selected routine date and programme period when expected tasks are not visible.",
    prerequisites: ["patients/sharing-and-access"],
  },
  {
    category: "follow-up", slug: "forms-and-messaging", title: "Use forms and patient messaging",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/forms.webp", width: 1440, height: 565, alt: "Templates library with Forms selected, a New form button, search, and draft and published form statuses", caption: "Select Forms in Templates, then search or open an existing form. The status column distinguishes published forms from drafts; New form starts a new questionnaire." }],
    description: "Collect structured responses and find the right patient conversation.", audience: "Team members with form and messaging access", patientContext: "Connected patients with the required feature access",
    before: "Decide whether you need a structured answer or a conversation, and check the patient's connection.",
    steps: ["For structured answers, open Templates and choose the form collection. Preview a form and check its questions before assigning it.", "Assign the form to the intended patient using the available controls. Review assignment and response status in the patient's forms view.", "For a conversation, open the patient messaging view in Chats. Complete any messaging activation prompts shown for your practice.", "Check the recipient before sending a message. Review responses in the same thread and keep relevant consultation documentation in the patient's record."],
    outcome: "You have a suitable follow-up channel and know where to review responses.",
    troubleshooting: "AI chats and patient messages are different conversations. If you cannot message or assign a form, check the patient's connection and the controls enabled for your practice.",
  },
  {
    category: "follow-up", slug: "monitoring-and-ranges", title: "Configure monitoring rules and reference ranges",
    description: "Review the rules and ranges your practice uses for shared health information.", audience: "Owners and administrators with monitoring access", patientContext: "Patients sharing the relevant measurements",
    before: "Agree within your practice which measures to review, the applicable ranges and who will follow up.",
    steps: ["Open Settings, then Monitoring, and review existing rules before adding or editing them.", "Choose the measure and complete the rule fields shown, including the threshold and duration where applicable. Review the rule before saving.", "Review reference ranges separately. Enter a practice-specific range only where appropriate, and check any patient-facing description.", "Save and reopen the configuration to confirm the intended values. Review patient-specific rules from the relevant measurement when those controls are available."],
    outcome: "Your practice's configured rules and ranges reflect the review process you intend to use.",
    troubleshooting: "A rule needs relevant shared data to evaluate. Do not infer continuous observation or guaranteed notification delivery from the presence of a rule; confirm the operational review process with your team.",
  },
  {
    category: "ai-knowledge", slug: "patient-ai-chat", title: "Ask questions and check AI sources",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/ai-chat.webp", width: 1028, height: 900, alt: "Provider AI chat with a Context selector and empty Message xHeal AI composer", caption: "Check Context before writing a question. This empty chat starts with Whole patient panel selected; choose the intended patient context when asking about an individual." }],
    description: "Use focused questions, inspect citations and confirm proposed routine tasks.", audience: "Team members with AI chat access", patientContext: "Patients sharing the relevant context",
    before: "Check the selected patient and sharing scope before asking about their health information.",
    steps: ["Open Chats and select the intended context. Ask a focused question with a date or measurement, such as which lab results are available from a particular month.", "Read the answer and open its cited sources. Compare dates, values and units against the supporting records.", "If the answer proposes a routine task, review the task details and target patient before using the explicit confirmation control.", "Keep your clinical interpretation and consultation record separate from the generated answer. Return to the source record when the answer lacks enough evidence."],
    outcome: "You can use an AI answer as a route into the available evidence and review any proposed action before applying it.",
    troubleshooting: "AI cannot retrieve categories or dates that are not shared. A confident answer is not proof that a source is complete or correct; ask a narrower question and inspect the original record.",
    prerequisites: ["patients/sharing-and-access"],
  },
  {
    category: "ai-knowledge", slug: "knowledge-library", title: "Build your practice knowledge library",
    screenshots: [{ afterStep: 1, src: "/images/guides/provider/library.webp", width: 1440, height: 470, alt: "Library showing reference PDFs, Searchable processing statuses, search and Upload", caption: "Check a document's processing status before expecting it in an answer. This Library view says Only you can see these: confirm the displayed visibility rather than assuming every upload is shared across the practice." }],
    description: "Add practice reference documents and inspect cited passages in AI answers.", audience: "Team members with Library access", patientContext: "No patient required",
    before: "Choose reference documents your practice is entitled to use and keep their versions identifiable.",
    steps: ["Open Library and review existing documents before adding another version.", "Use the upload controls and follow the supported file requirements shown. Wait for the document's processing status before expecting it in an answer.", "Open the reader to check the document. Ask a relevant question in the supported AI context and inspect any library citation returned.", "Check the cited passage and document version before using it in your work. Keep practice knowledge documents distinct from patient record attachments."],
    outcome: "Your practice can find reference material and trace supported AI answers back to it.",
    troubleshooting: "A failed or processing document may not be available for retrieval. Review its status and the original file rather than assuming an uncited answer used the upload.",
  },
  {
    category: "practice-management", slug: "appointments-and-analytics", title: "Review appointments and practice analytics",
    screenshots: [{ afterStep: 2, src: "/images/guides/provider/workspace.webp", width: 1440, height: 850, alt: "Analytics dashboard with reporting period, practitioner scope, headline figures and appointment charts", caption: "Check the date range and practitioner scope above the figures. Appointment value represents listed completed-visit prices, not settled payments; read the chart definitions alongside the totals." }],
    description: "Move from a practice-level summary to the underlying visit information.", audience: "Team members with appointment or analytics access", patientContext: "Practice-wide information subject to role access",
    before: "Select the intended practice and reporting period.",
    steps: ["Open Appointments to review scheduled visits and their current status. Open a visit to inspect its patient, service and date.", "Open Analytics and select the available reporting period. Read the labels and definitions alongside the displayed figures.", "Compare summary figures with the relevant visits and services before drawing conclusions. Imported visit history, where present, is not a new native booking.", "Use referral controls to review the practice's referral link or code and the associated activity where available. Keep referral links distinct from booking and account-connection links."],
    outcome: "You can connect a practice summary to the visits and activity behind it.",
    troubleshooting: "Check the period, practice and access role when figures differ from expectations. Historical imported records do not establish current availability or upcoming appointments.",
  },
  {
    category: "practice-management", slug: "settings-and-help", title: "Adjust your workspace and get help",
    screenshots: [{ afterStep: 2, src: "/images/guides/provider/settings.webp", width: 1340, height: 530, alt: "General settings showing Light, Dark and System appearance and Classic or Health first client-record layout", caption: "General settings contains appearance and client-record layout controls. Classic and Health first change what the overview leads with; they do not change the underlying patient data." }],
    description: "Change appearance, choose a patient-record layout and troubleshoot missing information.", audience: "All team members; some settings require administrative access", patientContext: "Clinic-managed and connected patients",
    before: "Note the practice, page and action involved if you are investigating a problem.",
    steps: ["Open Settings from the account menu. Review your profile and the appearance options available to your account.", "Choose the patient-record layout you prefer. Classic and Health-first organise the overview differently; the record-layout choice is remembered in this browser.", "For missing patient information, check the selected patient, connection state, shared categories and date window. For a missing editing control, check your role with an administrator.", "If the issue remains, contact support with the page, approximate time, browser and steps that led to it. Describe the problem without including passwords or verification codes."],
    outcome: "Your workspace preferences fit your workflow and you can provide useful context when requesting help.",
    troubleshooting: "A preference stored in this browser may not follow you to another device. Avoid repeatedly creating records, sessions or uploads while investigating a failed save.",
  },
];

export const providerJourney = [
  { title: "Open your workspace", guide: "getting-started/welcome", detail: "Create a practice or join your team." },
  { title: "Add your first patient", guide: "patients/clinic-managed-patient", detail: "Start with a clinic record. No app account needed." },
  { title: "Connect their health picture", guide: "patients/connect-patient", detail: "Invite them when useful; sharing is their choice." },
  { title: "Prepare for the visit", guide: "patient-review/pre-visit-review", detail: "Check history, source dates and available context." },
  { title: "Document the consultation", guide: "sessions/first-session", detail: "Keep a session linked to the right patient." },
  { title: "Choose the next action", guide: "follow-up/care-programmes", detail: "Plan supported follow-up for connected patients." },
];

export function getProviderGuide(key: string) {
  return providerGuides.find((guide) => `${guide.category}/${guide.slug}` === key);
}

export function getProviderNavigation(): GuideNavigationCategory[] {
  return providerCategories.map((category) => ({ ...category, guides: providerGuides.filter((guide) => guide.category === category.slug).map(({ slug, title }) => ({ slug, title })) }));
}

export function providerReadingTime(guide: ProviderGuide) {
  return Math.max(1, Math.ceil([guide.before, ...guide.steps, guide.outcome, guide.troubleshooting].join(" ").split(/\s+/).length / 180));
}
