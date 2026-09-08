import { FileCheck2, UserRoundCheck, ClipboardList, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default function ProContextWalkthrough() {
  const steps = [
    { icon: UserRoundCheck, title: "The client makes the choice", text: "The client selects a provider and service in xHeal, then reviews appointment details and whether to share health context.", label: "Appointment consent", example: "Share health context: chosen by the client" },
    { icon: FileCheck2, title: "Review the relevant history", text: "When access is available, review the records, wearable trends and notes the client has brought together. Inspect sources and dates before interpreting the picture.", label: "Pre-visit preparation", example: "Recent report · recorded sleep · dated symptom note" },
    { icon: ClipboardList, title: "Start with a focused conversation", text: "Use the context to prepare questions, confirm missing details and discuss the next step. The client's account continues to hold the information they add between visits.", label: "Questions for the visit", example: "What changed? What is missing? What should we review together?" },
  ];
  return <section id="shared-context" className="scroll-mt-24 border-y border-xborder" aria-labelledby="shared-context-heading">
    <div className="x-container x-section">
      <h2 id="shared-context-heading" className="t-display2 max-w-[24ch]">From a sharing choice to a better-prepared visit.</h2>
      <p className="t-lead text-xsecondary mt-5 max-w-[60ch]">One client, one appointment, a clearer history to review. Here’s where Provider Workspace fits.</p>
      <p className="t-caption text-xtertiary mt-4">Illustrative workflow. The examples below use fictional information.</p>
      <ol className="grid gap-5 lg:grid-cols-3 mt-10">{steps.map((step, i) => <li key={step.title} className="x-card p-6 md:p-7 flex flex-col gap-4">
        <div className="flex justify-between items-center"><step.icon size={24} className="text-xbrand" aria-hidden="true" /><span className="t-data text-xtertiary">0{i + 1}</span></div>
        <h3 className="t-h3">{step.title}</h3><p className="t-body2 text-xsecondary">{step.text}</p>
        <div className="border-t border-xborder pt-5 mt-auto"><p className="t-caption text-xtertiary">{step.label}</p><p className="t-body3 mt-2">{step.example}</p></div>
      </li>)}</ol>
      <div className="flex flex-wrap gap-6 mt-8"><Link href="/specialist-ready-reports#example-summary" prefetch={false} className="x-link" data-marketing-action="summary-example">Read the example health summary <ArrowRight size={16} /></Link><Link href="/how-we-handle-data" className="x-link">How access and sharing work <ArrowRight size={16} /></Link></div>
    </div>
  </section>;
}
