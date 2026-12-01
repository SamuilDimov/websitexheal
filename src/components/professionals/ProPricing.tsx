import { useTranslations } from "next-intl";
import { Building2, Check, Mail, Receipt, Rocket, Sparkles, Sprout, Users, Wrench } from "lucide-react";
import { PROFESSIONAL_PATH } from "@/lib/audience";
import { Link } from "@/i18n/navigation";

type Plan = {
  name: string;
  tagline: string;
  price: string;
  included: string;
  details: string[];
  featuresLabel: string;
  features: string[];
  note: string;
};

const ICONS = [Sprout, Rocket, Sparkles, Building2];
/** Icons for the capacity rows, in the order the plan lists them. */
const ROW_ICONS = [Users, Receipt, Wrench];
/** Features shown before the rest fold behind "+N more". */
const SHOWN = 4;
const FEATURED = 1;

/**
 * The practice plans (Free, Starter, Professional, Enterprise), as approved
 * on 1 Dec 2026, in the landing design system's dark chapter: dark2 cards on
 * the dark ground, hairline rings for depth (no glows on marketing), and the
 * one accent, indigo, kept for the featured plan's ring, pill and button.
 * Long feature lists fold after four behind a native disclosure, so the
 * cards stay short and the same height.
 */
export default function ProPricing() {
  const t = useTranslations("ProPricing");
  const plans = t.raw("plans") as Plan[];
  const ctas = t.raw("ctas") as string[];

  return (
    <section id="pricing" data-surface="dark" aria-labelledby="pro-pricing-heading" className="pricing-rings relative scroll-mt-[88px] overflow-hidden bg-[#000E1B] text-[#F0F2FD]">
      <div className="x-container x-section relative flex flex-col gap-14">
        <div className="flex max-w-[64ch] flex-col gap-4">
          <h2 id="pro-pricing-heading" className="t-display2 text-[#F0F2FD]">{t("heading")}</h2>
          <p className="t-lead text-[#B4BAD3]">{t("lead")}</p>
          <p className="t-body3 text-[#8A91B0]">{t("confirm")}</p>
        </div>

        <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, index) => {
            const featured = index === FEATURED;
            const custom = !plan.price.startsWith("€");
            const Icon = ICONS[index];
            const shown = plan.features.slice(0, SHOWN);
            const rest = plan.features.slice(SHOWN);
            return (
              <li key={plan.name} className={`pricing-card relative flex flex-col overflow-hidden ${featured ? "pricing-card--featured" : ""}`}>
                <span aria-hidden="true" className="pricing-card__mark" />
                <div className="relative flex flex-1 flex-col gap-5 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`flex size-10 items-center justify-center rounded-full ${featured ? "bg-[#4764FF] text-white" : "bg-[#141B36] text-[#8C9DFF] shadow-[inset_0_0_0_1px_#232B4D]"}`}>
                      <Icon size={18} strokeWidth={2} aria-hidden="true" />
                    </span>
                    {featured && <span className="rounded-full bg-[#1B2350] px-2.5 py-1 text-[12px] font-semibold text-[#A9B5FF] shadow-[inset_0_0_0_1px_rgba(140,157,255,.3)]">{t("featured")}</span>}
                  </div>

                  <div className="flex flex-col gap-1">
                    <h3 className="text-[22px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#F0F2FD]">{plan.name}</h3>
                    <span className="text-[14px] leading-[1.45] text-[#B4BAD3]">{plan.tagline}</span>
                  </div>

                  <span className="flex min-h-[40px] items-baseline gap-1.5">
                    <span className={`${custom ? "text-[28px]" : "text-[38px]"} font-semibold leading-none tracking-[-0.03em] text-[#F0F2FD] tabular-nums`}>{plan.price}</span>
                    {!custom && <span className="text-[14px] text-[#8A91B0]">{t("period")}</span>}
                  </span>

                  <Link
                    href={`${PROFESSIONAL_PATH}#book-demo`}
                    className={`flex items-center justify-center gap-2 rounded-[12px] py-2.5 text-[14px] font-semibold transition-colors ${featured ? "bg-[#4764FF] text-white hover:bg-[#5873FF]" : "bg-[#141B36] text-[#F0F2FD] shadow-[inset_0_0_0_1px_#232B4D] hover:bg-[#1B2350]"}`}
                  >
                    {index === 3 && <Mail size={15} aria-hidden="true" />} {ctas[index]}
                  </Link>

                  <ul role="list" className="flex flex-col gap-2.5">
                    {[plan.included, ...plan.details].map((row, i) => {
                      const RowIcon = ROW_ICONS[Math.min(i, ROW_ICONS.length - 1)];
                      return (
                        <li key={row} className={`flex gap-2.5 text-[13.5px] leading-[1.45] ${i === 0 ? "font-semibold text-[#F0F2FD]" : "text-[#B4BAD3]"}`}>
                          <RowIcon size={16} className="mt-[1px] shrink-0 text-[#8A91B0]" aria-hidden="true" />
                          {row}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex items-center gap-3 text-[12.5px] text-[#8A91B0]">
                    <span className="h-px flex-1 bg-[#232B4D]" />
                    <span className="shrink-0 whitespace-nowrap">{plan.featuresLabel}</span>
                    <span className="h-px flex-1 bg-[#232B4D]" />
                  </div>

                  <ul role="list" className="flex flex-col gap-2.5">
                    {shown.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-[13.5px] leading-[1.45] text-[#F0F2FD]">
                        <Check size={16} strokeWidth={2.25} className="mt-[1px] shrink-0 text-[#8C9DFF]" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {rest.length > 0 && (
                    <details className="pricing-more -mt-1">
                      <summary className="cursor-pointer list-none text-[13px] font-semibold text-[#A9B5FF] hover:text-white">
                        {t("more", { count: rest.length })}
                      </summary>
                      <ul role="list" className="mt-2.5 flex flex-col gap-2.5">
                        {rest.map((feature) => (
                          <li key={feature} className="flex gap-2.5 text-[13.5px] leading-[1.45] text-[#F0F2FD]">
                            <Check size={16} strokeWidth={2.25} className="mt-[1px] shrink-0 text-[#8C9DFF]" aria-hidden="true" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}

                  <span className="mt-auto border-t border-[#232B4D] pt-4 text-[12.5px] leading-[1.5] text-[#8A91B0]">{plan.note}</span>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="grid gap-8 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col gap-2">
            <h3 className="text-[17px] font-semibold text-[#F0F2FD]">{t("brandingHeading")}</h3>
            <span className="t-body3 text-[#B4BAD3]">{t("branding")}</span>
          </div>
          <span className="t-body3 self-end text-[#B4BAD3]">{t("allowances")}</span>
        </div>
      </div>
    </section>
  );
}
