import { FileCheck2, UserRoundCheck, ClipboardList } from "lucide-react";

export default function ProContextWalkthrough() {
  const steps = [
    {
      icon: ClipboardList,
      title: "Set up your services.",
      text: "Publish the services your practice offers so clients can find and book them in xHeal.",
    },
    {
      icon: UserRoundCheck,
      title: "Receive bookings and shared records.",
      text: "Clients choose an appointment and whether to share their health information. Review their booking and available records in the workspace.",
    },
    {
      icon: FileCheck2,
      title: "Prepare for the visit.",
      text: "Review reports and notes with the client. Keep relevant documents with their profile.",
    },
  ];
  return <section id="shared-context" className="scroll-mt-24 border-y border-xborder" aria-labelledby="shared-context-heading">
    <div className="x-container x-section">
      <div className="flex flex-col gap-4">
        <h2 id="shared-context-heading" className="t-display2 max-w-[24ch]">How Provider Workspace works</h2>
        <p className="t-lead text-xsecondary max-w-[60ch]">Clients use the xHeal app. Your practice uses Provider Workspace.</p>
      </div>
      <ol role="list" className="mt-12 grid gap-8 md:mt-16 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.title} className="flex flex-col gap-5 border-t x-hairline pt-8">
            <step.icon size={24} className="text-xbrand" aria-hidden="true" />
            <h3 className="t-h3">{step.title}</h3>
            <p className="t-body1 text-xsecondary">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>;
}
