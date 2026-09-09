import ScrollReveal from "@/components/ui/ScrollReveal";

const steps = [
  { title: "Client adds information", text: "Records, wearable trends and notes in the xHeal app form the health picture available to share." },
  { title: "Client chooses whether to share", text: "Access to health context follows the appointment sharing choice. Public clinic discovery does not grant access." },
  { title: "Practice reviews the available context", text: "Review the shared information for the visit. Continue using your clinical record system for clinical documentation." },
];

export default function ProCompare() {
  return (
    <section aria-labelledby="pro-compare-heading" className="bg-xbg-2">
      <div className="x-container x-section flex flex-col gap-12 md:gap-14">
        <ScrollReveal>
          <div className="flex flex-col gap-4">
            <p className="t-eyebrow text-xtertiary">From information to shared context</p>
            <h2 id="pro-compare-heading" className="t-display2 text-xprimary max-w-[22ch]">Where the health context comes from.</h2>
            <p className="t-lead text-xsecondary max-w-[52ch]">Start with the information your client chooses to add, then review what they choose to share for the appointment.</p>
          </div>
        </ScrollReveal>
        <ol role="list" className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <ScrollReveal delay={index * 70}>
                <div className="pro-compare-card">
                  <h3 className="t-h4 text-xprimary">{step.title}</h3>
                  <p className="t-body2 text-xsecondary mt-4">{step.text}</p>
                </div>
              </ScrollReveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
