import { useTranslations } from "next-intl";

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

/**
 * The practice plans (Free, Starter, Professional, Enterprise), as approved
 * on 1 Dec 2026. A dark chapter in either theme. Four equal cards whose rows
 * line up across the grid (subgrid), so prices, allowances and feature lists
 * sit on the same lines; the two notes underneath carry the terms that apply
 * to every plan.
 */
export default function ProPricing() {
  const t = useTranslations("ProPricing");
  const plans = t.raw("plans") as Plan[];

  return (
    <section id="pricing" data-surface="dark" aria-labelledby="pro-pricing-heading" className="pricing-rings relative scroll-mt-[88px] overflow-hidden bg-xbg text-xprimary">
      <div className="x-container x-section relative flex flex-col gap-12 md:gap-14">
        <div className="flex max-w-[64ch] flex-col gap-4">
          <h2 id="pro-pricing-heading" className="t-display2 text-xprimary">{t("heading")}</h2>
          <p className="t-lead text-xsecondary">{t("lead")}</p>
          <p className="t-body3 text-xtertiary">{t("confirm")}</p>
        </div>

        <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => {
            const custom = !plan.price.startsWith("€");
            return (
              <li key={plan.name} className="pricing-card flex flex-col gap-5 p-6 lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[24px] font-semibold tracking-[-0.02em] text-xprimary">{plan.name}</h3>
                  <span className="t-body3 text-xsecondary">{plan.tagline}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="flex items-baseline gap-1.5">
                    <span className={`${custom ? "text-[28px] leading-[1.15]" : "text-[34px] leading-none"} font-semibold tracking-[-0.03em] text-xprimary tabular-nums`}>{plan.price}</span>
                    {!custom && <span className="t-body3 text-xtertiary">{t("period")}</span>}
                  </span>
                  <span className="mt-1 text-[15px] font-semibold text-xprimary">{plan.included}</span>
                  {plan.details.map((detail) => (
                    <span key={detail} className="t-body3 text-xsecondary">{detail}</span>
                  ))}
                </div>
                <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
                  <span className="text-[15px] font-semibold text-xprimary">{plan.featuresLabel}</span>
                  <ul role="list" className="flex flex-col gap-2.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 t-body3 text-xsecondary">
                        <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-xsecondary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="t-body3 text-xtertiary">{plan.note}</span>
              </li>
            );
          })}
        </ul>

        <div className="grid gap-8 md:grid-cols-2 md:gap-16">
          <div className="flex flex-col gap-2">
            <h3 className="text-[17px] font-semibold text-xprimary">{t("brandingHeading")}</h3>
            <span className="t-body3 text-xsecondary">{t("branding")}</span>
          </div>
          <span className="t-body3 self-end text-xsecondary">{t("allowances")}</span>
        </div>
      </div>
    </section>
  );
}
