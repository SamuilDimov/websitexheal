import { Link } from "@/i18n/navigation";
import type { FeatureVisualSlug } from "@/data/feature-visuals";

const tasks: Record<FeatureVisualSlug, { title: string; lead: string; steps: { title: string; text: string }[]; guide: string; action: string }> = {
  "health-timeline": { title: "One report. A history you can build on.", lead: "Start with a document you already have, then check how it appears in your timeline.", steps: [
    { title: "Add a PDF or photo", text: "Choose a readable report and upload it from the document flow in your app." },
    { title: "Check the extraction", text: "Compare the date, values and units with the original document. Keep the source available for review." },
    { title: "Find it again", text: "Locate the record in your timeline and use its context when preparing your next question or report." },
  ], guide: "advanced-features/document-upload", action: "Follow the record-upload guide" },
  "specialist-ready-reports": { title: "Choose the summary for your conversation.", lead: "Start with the information you want to discuss, then review the report before it leaves your hands.", steps: [
    { title: "Review your sources", text: "Check which records and notes are current, and add information relevant to your visit." },
    { title: "Choose a report type", text: "My Snapshot, Why Finder, Clinical Report and Health Gaps offer different starting points." },
    { title: "Check and prepare", text: "Read the report, inspect source details and ask your care team how they prefer to receive it." },
  ], guide: "advanced-features/document-upload", action: "Prepare your source records" },
  "chat-with-your-health": { title: "Ask a question you can trace back to a source.", lead: "Try a focused question about information you've already added.", steps: [
    { title: "Choose your question", text: "For example: ‘Which lab results do I have from last month?’" },
    { title: "Read with context", text: "Review the answer and the records or dates it refers to." },
    { title: "Follow up", text: "Ask for an explanation or save a question you want to bring to a professional." },
  ], guide: "ai-companion/chatting-with-xheal", action: "Read the chat guide" },
  "flare-up-trigger-patterns": { title: "Build a symptom history you can discuss.", lead: "A consistent log helps you describe what happened without relying on memory.", steps: [
    { title: "Record the episode", text: "Add what you experienced and when it happened using the symptom fields in your app." },
    { title: "Look at the surrounding days", text: "Review the notes and wearable trends available around the same dates." },
    { title: "Bring focused questions", text: "Describe recurring timing or changes to your care team. An association does not establish a trigger." },
  ], guide: "advanced-features/flare-up-tracking", action: "Follow the symptom-tracking guide" },
  "health-awareness": { title: "Look beyond the number.", lead: "Understand the information behind an indicator before deciding what it means for you.", steps: [
    { title: "Read its explanation", text: "Check what the indicator represents in your version of the app." },
    { title: "Review the inputs", text: "Look at the sources, dates and information that may be missing." },
    { title: "Choose a question", text: "Use what you've learned to prepare a topic for your next care conversation." },
  ], guide: "understanding-your-health/xheal-score", action: "Understand your health indicators" },
  "log-life-events": { title: "A dated note is a useful starting point.", lead: "Keep track of a change while it's fresh in your memory.", steps: [
    { title: "Describe the change", text: "Record a medication, supplement, routine or life event in the relevant log." },
    { title: "Keep the timing", text: "Check the date and details so you can find the entry alongside later notes." },
    { title: "Review it in context", text: "Compare the timeline with your symptoms and available trends when preparing for a visit." },
  ], guide: "vitals-tracking/viewing-trends", action: "Learn to review your trends" },
  workouts: { title: "From today's context to a logged session.", lead: "Use the guidance alongside how you feel and any advice from your care team.", steps: [
    { title: "Review Body Today", text: "Read the readiness explanation and the recent information available to it." },
    { title: "Choose a workout", text: "Review the suggested session and adapt exercises to your equipment and circumstances." },
    { title: "Record your session", text: "Log supported sets, repetitions, weight or duration, then review your history." },
  ], guide: "workouts/following-workouts", action: "Follow the workout guide" },
  nutrition: { title: "Make the week easier to follow.", lead: "Turn the nutrition profile you supply into a plan you can review and adjust.", steps: [
    { title: "Set your preferences", text: "Add your targets, allergies, restrictions and ingredient preferences." },
    { title: "Review the meals", text: "Look through the seven-day plan and swap an unsuitable meal for an available alternative." },
    { title: "Open the shopping list", text: "Activate the plan to bring its ingredients together in one list." },
  ], guide: "nutrition/creating-meal-plans", action: "Follow the meal-planning guide" },
  mindfulness: { title: "Check in. Choose a practice. Keep the record.", lead: "A small action starts with how you're doing today.", steps: [
    { title: "Check in with yourself", text: "Record the mood, energy and stress fields available in the check-in." },
    { title: "Choose guided breathing", text: "Select an available pattern and follow its on-screen phases at a comfortable pace." },
    { title: "Review your activity", text: "Find completed sessions and check-ins by date. Apple Health saving follows your permissions." },
  ], guide: "mindfulness/breathing-exercises", action: "Read the breathing guide" },
};

export default function FeatureTaskWalkthrough({ pageSlug }: { pageSlug: FeatureVisualSlug }) {
  const task = tasks[pageSlug];
  return <section className="bg-xbg-2" aria-labelledby="task-walkthrough-heading"><div className="x-container x-section">
    <h2 id="task-walkthrough-heading" className="t-display2 max-w-[28ch]">{task.title}</h2>
    <p className="t-lead text-xsecondary mt-5 max-w-[60ch]">{task.lead}</p>
    <ol className="grid gap-5 md:grid-cols-3 mt-10">{task.steps.map((step, i) => <li key={step.title} className="x-card p-7"><p className="t-data text-xbrand">0{i + 1}</p><h3 className="t-h4 mt-3">{step.title}</h3><p className="t-body2 text-xsecondary mt-4">{step.text}</p></li>)}</ol>
    <Link href={`/guides/${task.guide}`} className="x-link mt-7" data-marketing-action="feature-guide">{task.action} →</Link>
  </div></section>;
}
