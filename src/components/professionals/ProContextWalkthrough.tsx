import { FileCheck2, UserRoundCheck, ClipboardList, ArrowRight, Check } from "lucide-react";
import { Link } from "@/i18n/navigation";
import WorkflowStepHeading from "@/components/ui/WorkflowStepHeading";

export default function ProContextWalkthrough() {
  const steps = [
    {
      icon: UserRoundCheck, label: "Client choice", title: "The client makes the choice.",
      text: "The client selects a provider and service in xHeal, then reviews appointment details and whether to share health context.",
      visualTitle: "The sharing choice", note: "Access follows the client's appointment sharing choice.",
      rows: [
        { title: "Provider & service", detail: "Selected by the client" },
        { title: "Appointment details", detail: "Reviewed before booking" },
        { title: "Share health context", detail: "Chosen by the client" },
      ],
    },
    {
      icon: FileCheck2, label: "Context review", title: "Review the relevant history.",
      text: "When access is available, review the records, wearable trends and notes the client has brought together. Inspect sources and dates before interpreting the picture.",
      visualTitle: "Sources for the visit", note: "Illustrative source list · fictional information",
      rows: [
        { title: "Lab report", detail: "Original document · 02 Sep" },
        { title: "Sleep trend", detail: "Wearable record · 01–07 Sep" },
        { title: "Symptom note", detail: "Client entry · 07 Sep" },
      ],
    },
    {
      icon: ClipboardList, label: "Focused conversation", title: "Start with better questions.",
      text: "Use the context to prepare questions, confirm missing details and discuss the next step. The client's account continues to hold the information they add between visits.",
      visualTitle: "Questions to bring into the visit", note: "The shared history is a starting point for your conversation.",
      rows: [
        { title: "What changed?", detail: "Confirm timing with the client" },
        { title: "What is missing?", detail: "Check the available sources" },
        { title: "What comes next?", detail: "Agree what to review together" },
      ],
    },
  ];
  return <section id="shared-context" className="scroll-mt-24 border-y border-xborder" aria-labelledby="shared-context-heading">
    <div className="x-container x-section">
      <div className="flex flex-col gap-4">
        <p className="t-eyebrow text-xtertiary">How it works · For practices</p>
        <h2 id="shared-context-heading" className="t-display2 max-w-[24ch]">From a sharing choice to a better-prepared visit.</h2>
        <p className="t-lead text-xsecondary max-w-[60ch]">One client, one appointment, a clearer history to review. Here’s where Provider Workspace fits.</p>
        <p className="t-caption text-xtertiary">Illustrative workflow. The examples below use fictional information.</p>
      </div>
      <ol role="list" className="mt-12 md:mt-16">
        {steps.map((step, i) => (
          <li key={step.label} className="grid items-center gap-8 border-t x-hairline py-10 md:grid-cols-12 md:gap-8 md:py-14">
            <div className="flex flex-col gap-5 md:col-span-6">
              <WorkflowStepHeading number={i + 1} label={step.label} title={step.title} text={step.text} />
            </div>
            <div className="x-card p-6 md:p-7 md:col-span-6 lg:col-span-5 lg:col-start-8">
              <div className="flex items-center gap-3 pb-5 border-b x-hairline">
                <step.icon size={22} className="text-xbrand shrink-0" aria-hidden="true" />
                <p className="t-h5">{step.visualTitle}</p>
              </div>
              <ul role="list" className="divide-y divide-xborder">
                {step.rows.map((row) => (
                  <li key={row.title} className="flex gap-3 py-4">
                    <Check size={16} className="text-xbrand shrink-0 mt-1" aria-hidden="true" />
                    <div className="flex flex-col gap-1"><p className="t-body2">{row.title}</p><p className="t-caption text-xsecondary">{row.detail}</p></div>
                  </li>
                ))}
              </ul>
              <p className="t-caption text-xtertiary border-t x-hairline pt-4">{step.note}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-6 mt-8"><Link href="/specialist-ready-reports#example-summary" prefetch={false} className="x-link" data-marketing-action="summary-example">Read the example health summary <ArrowRight size={16} /></Link><Link href="/how-we-handle-data" className="x-link">How access and sharing work <ArrowRight size={16} /></Link></div>
    </div>
  </section>;
}
