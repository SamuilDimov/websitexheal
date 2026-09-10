import { ArrowRight, FileText, Activity, NotebookPen } from "lucide-react";
import { Link } from "@/i18n/navigation";

const sources = [
  { id: "record", icon: FileText, title: "A lab report", date: "5 September 2026", summary: "Fasting glucose · 5.1 mmol/L", detail: "Fictional source extract: sample collected 5 September 2026. Fasting glucose: 5.1 mmol/L. Check units, reference ranges and the original document with your care team." },
  { id: "sleep", icon: Activity, title: "A wearable trend", date: "1–7 September 2026", summary: "Sleep · 6 h 20 min average", detail: "Fictional wearable summary: seven recorded nights, averaging 6 hours 20 minutes. This is a device estimate; gaps and measurement differences can affect a trend." },
  { id: "note", icon: NotebookPen, title: "An everyday note", date: "7 September 2026", summary: "Tired on four afternoons this week", detail: "Fictional member note: ‘I felt tired on four afternoons this week. I also changed my work schedule. I want to ask what is worth following up.’" },
];

/** A readable illustration, deliberately independent of private product data. */
export default function HealthSummaryExample() {
  return <section id="example-summary" aria-labelledby="example-summary-heading" className="bg-xbg-2 scroll-mt-24" data-marketing-example="appointment-summary">
    <div className="x-container x-section">
      <p className="t-eyebrow text-xtertiary">Illustrative layout · fictional data</p>
      <h2 id="example-summary-heading" className="t-display2 mt-4 max-w-[24ch]">A report you can read before you share.</h2>
      <p className="t-lead text-xsecondary mt-5 max-w-[62ch]">See how a lab result, a sleep trend and a dated note can sit together in an appointment summary, with their sources and the questions you want to ask. This simplified example uses fictional data; your report depends on the information you add and the report type.</p>
      <div className="grid gap-6 lg:grid-cols-2 mt-10">
        <div>
          <h3 className="t-h4 mb-4">Start with the information</h3>
          <div className="flex flex-col gap-3">{sources.map((source) => <details key={source.id} id={`example-${source.id}`} className="x-card p-5 scroll-mt-24" data-example-source>
            <summary className="cursor-pointer marker:text-xbrand">
              <span className="inline-flex items-center gap-2 t-h5"><source.icon size={18} aria-hidden="true" className="text-xbrand" />{source.title}</span>
              <span className="block t-caption text-xtertiary mt-2">{source.date}</span>
              <span className="block t-body2 text-xsecondary mt-1">{source.summary}</span>
              <span className="block t-caption text-xlink mt-3">Read the example source</span>
            </summary>
            <p className="t-body2 text-xsecondary border-t border-xborder mt-4 pt-4">{source.detail}</p>
          </details>)}</div>
        </div>
        <article className="x-card p-6 md:p-8 flex flex-col gap-5" aria-label="Illustrative appointment summary">
          <div className="border-b border-xborder pb-5"><p className="t-data text-xbrand">Prepared for a care conversation</p><h3 className="t-h3 mt-2">What I want to discuss</h3><p className="t-body2 text-xsecondary mt-3">Afternoon tiredness this week, alongside a change in work schedule.</p></div>
          <div><h4 className="t-h5">Recent information</h4><ul className="list-disc pl-5 t-body2 text-xsecondary mt-3 space-y-2"><li>Lab report from 5 September: fasting glucose 5.1 mmol/L.</li><li>Recorded sleep averaged 6 h 20 min across 1–7 September.</li><li>Member note: tired on four afternoons; work schedule changed.</li></ul></div>
          <div><h4 className="t-h5">Questions to bring</h4><ul className="list-disc pl-5 t-body2 text-xsecondary mt-3 space-y-2"><li>What additional history would help you assess the tiredness?</li><li>How should I interpret this result alongside my symptoms?</li><li>What should I record before our next conversation?</li></ul></div>
          <p className="t-caption text-xsecondary border-t border-xborder pt-4 mt-auto">Sources: the three fictional entries shown here. Their timing does not establish a cause. Check the original information before sharing a report.</p>
        </article>
      </div>
      <div className="flex flex-wrap gap-6 mt-8">
        <Link href="/guides/advanced-features/document-upload" className="x-link" data-marketing-action="import-guide">Add your first record <ArrowRight size={16} /></Link>
        <Link href="/specialist-ready-reports" className="x-link">Explore the four report types <ArrowRight size={16} /></Link>
      </div>
    </div>
  </section>;
}
