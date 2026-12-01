import { useTranslations } from "next-intl";
import { Building2, CircleCheck, Mail, Receipt, Rocket, Sparkles, Sprout, Users, Wrench } from "lucide-react";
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

/*
 * Each plan's tone: the glow in the card's top corner and its icon tile.
 * Starter is the featured card (taller, brighter, solid call to action).
 */
const LOOK = [
  { icon: Sprout, glow: "148, 163, 184", tile: "from-slate-300 to-slate-500" },
  { icon: Rocket, glow: "71, 100, 255", tile: "from-[#7A90FF] to-[#3A52E0]", featured: true },
  { icon: Sparkles, glow: "139, 92, 246", tile: "from-[#B79CFF] to-[#7C4DEB]" },
  { icon: Building2, glow: "226, 232, 240", tile: "from-white to-slate-400" },
] as const;

/** Icons for the capacity rows, in the order the plan lists them. */
const ROW_ICONS = [Users, Receipt, Wrench];

/**
 * The practice plans (Free, Starter, Professional, Enterprise), as approved
 * on 1 Dec 2026. A dark chapter in either theme. Each card is a tinted glass
 * panel with a faint xHeal mark in its corner: icon, name, line, price, a
 * call to action, the capacity rows, then a labelled divider and the
 * features. Starter stands forward as the featured plan.
 */
export default function ProPricing() {
  const t = useTranslations("ProPricing");
  const plans = t.raw("plans") as Plan[];
  const ctas = t.raw("ctas") as string[];

  return (
    <section id="pricing" data-surface="dark" aria-labelledby="pro-pricing-heading" className="pricing-rings relative scroll-mt-[88px] overflow-hidden bg-xbg text-xprimary">
      <div className="x-container x-section relative flex flex-col gap-14 md:gap-16">
        <div className="flex max-w-[64ch] flex-col gap-4">
          <h2 id="pro-pricing-heading" className="t-display2 text-xprimary">{t("heading")}</h2>
          <p className="t-lead text-xsecondary">{t("lead")}</p>
          <p className="t-body3 text-xtertiary">{t("confirm")}</p>
        </div>

        <ul role="list" className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 lg:pt-6">
          {plans.map((plan, index) => {
            const look = LOOK[index];
            const featured = "featured" in look && look.featured;
            const custom = !plan.price.startsWith("€");
            const Icon = look.icon;
            return (
              <li
                key={plan.name}
                className={`pricing-card relative flex flex-col overflow-hidden ${featured ? "pricing-card--featured lg:-mt-6" : ""}`}
                style={{ "--glow": look.glow } as React.CSSProperties}
              >
                <span aria-hidden="true" className="pricing-card__mark" />
                <div className="relative flex flex-1 flex-col gap-6 p-6 lg:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`flex size-12 items-center justify-center rounded-full bg-gradient-to-br ${look.tile} shadow-[inset_0_1px_0_rgba(255,255,255,.5),0_8px_20px_-8px_rgba(0,0,0,.7)]`}>
                      <Icon size={21} strokeWidth={2.1} aria-hidden="true" className={index === 0 || index === 3 ? "text-slate-800" : "text-white"} />
                    </span>
                    {featured && <span className="rounded-full bg-white/12 px-3 py-1 text-[13px] font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.18)] backdrop-blur-sm">{t("featured")}</span>}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-xprimary">{plan.name}</h3>
                    <span className="text-[15px] leading-[1.45] text-xsecondary">{plan.tagline}</span>
                  </div>

                  <span className="flex items-baseline gap-1.5">
                    <span className={`${custom ? "text-[30px]" : "text-[40px]"} font-semibold leading-none tracking-[-0.035em] text-xprimary tabular-nums`}>{plan.price}</span>
                    {!custom && <span className="text-[15px] text-xtertiary">{t("period")}</span>}
                  </span>

                  <Link
                    href={`${PROFESSIONAL_PATH}#book-demo`}
                    className={`flex items-center justify-center gap-2 rounded-[12px] py-3 text-[15px] font-semibold transition-colors ${featured ? "bg-[#4764FF] text-white shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_8px_24px_-8px_rgba(71,100,255,.7)] hover:bg-[#5873FF]" : "bg-white/[0.06] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)] hover:bg-white/[0.1]"}`}
                  >
                    {index === 3 && <Mail size={16} aria-hidden="true" />} {ctas[index]}
                  </Link>

                  <ul role="list" className="flex flex-col gap-3">
                    {[plan.included, ...plan.details].map((row, i) => {
                      const RowIcon = ROW_ICONS[Math.min(i, ROW_ICONS.length - 1)];
                      return (
                        <li key={row} className={`flex gap-3 text-[14px] leading-[1.45] ${i === 0 ? "font-semibold text-xprimary" : "text-xsecondary"}`}>
                          <RowIcon size={17} className="mt-[1px] shrink-0 text-xtertiary" aria-hidden="true" />
                          {row}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="flex items-center gap-3 text-[13px] text-xtertiary">
                    <span className="h-px flex-1 bg-white/10" />
                    <span className="shrink-0 whitespace-nowrap">{plan.featuresLabel}</span>
                    <span className="h-px flex-1 bg-white/10" />
                  </div>

                  <ul role="list" className="flex flex-col gap-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-3 text-[14px] leading-[1.45] text-xprimary/90">
                        <CircleCheck size={17} className="mt-[1px] shrink-0 text-xtertiary" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <span className="mt-auto pt-2 text-[13px] leading-[1.5] text-xtertiary">{plan.note}</span>
                </div>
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
