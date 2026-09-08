import { Link } from "@/i18n/navigation";
import { FileText, MapPin, Share2, ArrowRight } from "lucide-react";

export default function SharingSection() {
  return <section className="bg-xbg-2" aria-labelledby="sharing-heading">
    <div className="x-container x-section">
      <p className="t-eyebrow text-xtertiary">From your picture to your next appointment</p>
      <h2 id="sharing-heading" className="t-display2 mt-4 max-w-[22ch]">Bring your health story into the room.</h2>
      <p className="t-lead text-xsecondary mt-5 max-w-[60ch]">xHeal brings together the records, wearable trends and notes you choose to add. Use that picture to prepare for a visit and share context with a connected clinic.</p>
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {[
          { icon: FileText, title: "Start with what you have", text: "Add a report or connect Apple Health. Build your timeline as more information becomes available." },
          { icon: MapPin, title: "Find a relevant provider", text: "Explore locations and services on the map. Each profile tells you whether the provider is connected to xHeal." },
          { icon: Share2, title: "Decide whether to share", text: "Review the recipient and sharing choice in xHeal before confirming. Discovering a clinic does not give it access to your health data." },
        ].map((step, i) => <li key={step.title} className="x-card p-7">
          <step.icon className="text-xbrand mb-5" size={24} aria-hidden="true" />
          <span className="t-data text-xtertiary">0{i + 1}</span>
          <h3 className="t-h4 mt-2">{step.title}</h3><p className="t-body2 text-xsecondary mt-3">{step.text}</p>
        </li>)}
      </ol>
      <div className="mt-8 flex flex-wrap gap-6">
        <Link href="/clinics" prefetch={false} className="x-btn x-btn--primary">Explore the clinic map <ArrowRight size={18} /></Link>
        <Link href="/specialist-ready-reports" className="x-link">See appointment reports <ArrowRight size={16} /></Link>
        <Link href="/professionals" prefetch={false} className="x-link">For your practice <ArrowRight size={16} /></Link>
      </div>
    </div>
  </section>;
}
