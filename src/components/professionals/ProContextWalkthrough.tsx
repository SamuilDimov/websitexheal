import { FileCheck2, UserRoundCheck, ClipboardList } from "lucide-react";

export default function ProContextWalkthrough() {
  const steps = [
    {
      icon: ClipboardList,
      title: "Give clients a way to book.",
      text: "Publish your services so clients can choose their next appointment in xHeal.",
    },
    {
      icon: UserRoundCheck,
      title: "Let them choose whether to share.",
      text: "Clients choose whether to share health information when they book. Your team can review the information they make available for that appointment.",
    },
    {
      icon: FileCheck2,
      title: "Prepare with the records in view.",
      text: "Review the shared history before you meet. Keep relevant reports with the client's profile for future reference.",
    },
  ];
  return <section id="shared-context" className="scroll-mt-24 border-y border-xborder" aria-labelledby="shared-context-heading">
    <div className="x-container x-section">
      <div className="flex flex-col gap-4">
        <h2 id="shared-context-heading" className="t-display2 max-w-[24ch]">From booking to a better-prepared visit.</h2>
        <p className="t-lead text-xsecondary max-w-[60ch]">Clients bring their everyday health information into xHeal. Your practice reviews the context they choose to share.</p>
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
