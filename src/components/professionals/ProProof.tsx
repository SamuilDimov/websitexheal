import { useTranslations } from "next-intl";
import { Check, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Icon from "@/components/ui/Icon";

/**
 * Proof the company can stand behind, and the difference for a practice.
 * The three figures are ours to state: the Summit demo count (from the blog
 * post the link opens), the number of sources on the consumer integrations
 * strip, and the Partner revenue share. No borrowed logos or quotes until a
 * practice has agreed to be named.
 */
export default function ProProof() {
  const t = useTranslations("Pro");
  const rows = [1, 2, 3, 4];

  return (
    <section id="proof" aria-labelledby="pro-proof-heading" className="scroll-mt-[88px] border-t x-hairline bg-xbg-2">
      <div className="x-container x-section flex flex-col gap-12 md:gap-16">
        <ScrollReveal className="flex flex-col gap-4">
          <h2 id="pro-proof-heading" className="t-display2 text-xprimary max-w-[20ch]">{t("proofHeading")}</h2>
          <p className="t-lead text-xsecondary max-w-[60ch]">{t("proofLead")}</p>
          <Link href="/blog/xheal-at-health-optimisation-summit" className="x-link t-button-sm mt-1 self-start">
            {t("proofLink")} <Icon name="arrow_forward" size={16} />
          </Link>
        </ScrollReveal>

        <dl className="grid gap-8 border-y x-hairline py-10 md:grid-cols-3 md:gap-10">
          {[1, 2, 3].map((n) => (
            <ScrollReveal key={n} delay={n * 60} className="flex flex-col gap-2">
              <dt className="sr-only">{t(`proof${n}Label`)}</dt>
              <dd className="t-display2 text-xprimary tabular-nums" aria-hidden="true">{t(`proof${n}Value`)}</dd>
              <dd className="t-body2 text-xsecondary max-w-[30ch]">
                <span className="sr-only">{t(`proof${n}Value`)} </span>
                {t(`proof${n}Label`)}
              </dd>
            </ScrollReveal>
          ))}
        </dl>

        <ScrollReveal className="flex flex-col gap-6">
          <h3 className="t-h3 text-xprimary">{t("compareHeading2")}</h3>
          <div className="x-card overflow-hidden">
            <div className="hidden grid-cols-2 border-b x-hairline md:grid">
              <p className="t-body3 px-6 py-4 font-medium text-xtertiary">{t("beforeLabel")}</p>
              <p className="t-body3 border-l x-hairline px-6 py-4 font-medium text-xbrand">{t("afterLabel")}</p>
            </div>
            <ul role="list" className="divide-y divide-xborder-subtle">
              {rows.map((n) => (
                <li key={n} className="grid md:grid-cols-2">
                  <p className="flex items-start gap-3 px-6 py-4 t-body2 text-xsecondary">
                    <X size={18} className="mt-0.5 shrink-0 text-xtertiary" aria-hidden="true" />
                    <span><span className="sr-only">{t("beforeLabel")}: </span>{t(`before${n}`)}</span>
                  </p>
                  <p className="flex items-start gap-3 px-6 pb-4 md:border-l md:x-hairline md:py-4 t-body2 text-xprimary">
                    <Check size={18} className="mt-0.5 shrink-0 text-xbrand" aria-hidden="true" />
                    <span><span className="sr-only">{t("afterLabel")}: </span>{t(`after${n}`)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
