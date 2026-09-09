import { getTranslations } from "next-intl/server";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ExperienceStories from "@/components/ExperienceStories";
import { Link } from "@/i18n/navigation";

export default async function ProofSection() {
  const t = await getTranslations("Proof");
  return <section aria-labelledby="proof-heading" className="bg-xbg">
    <div className="x-container x-section flex flex-col gap-12">
      <ScrollReveal><h2 id="proof-heading" className="t-display2 max-w-[22ch]">{t("heading")}</h2></ScrollReveal>
      <ul className="grid gap-10 border-y x-hairline py-10 md:grid-cols-3">
        {[1, 2, 3].map((n) => <li key={n} className="md:border-l md:border-xborder md:pl-8 md:first:border-l-0 md:first:pl-0">
          <p className="t-numeral">{t(`numeral${n}`)}</p><h3 className="t-h5 mt-3">{t(`numeral${n}Label`)}</h3><p className="t-body3 text-xsecondary mt-2">{t(`numeral${n}Note`)}</p>
        </li>)}
      </ul>
      <ExperienceStories />
      <div className="flex flex-wrap gap-6"><Link href="/guides" className="x-link">Explore the product guides →</Link><Link href="/how-we-handle-data" className="x-link">How data and sharing work →</Link><Link href="/about" className="x-link">Meet the team →</Link></div>
    </div>
  </section>;
}
