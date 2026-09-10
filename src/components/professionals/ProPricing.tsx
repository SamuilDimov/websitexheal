import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PROFESSIONAL_PATH } from "@/lib/audience";
import Icon from "@/components/ui/Icon";

/** Commercial terms from the HOS London ICP offer, with the payer explicit. */
export default function ProPricing() {
  const t = useTranslations("ProPricing");
  const tNav = useTranslations("ProNavbar");

  return (
    <section id="pricing" aria-labelledby="pro-pricing-heading" className="scroll-mt-[88px] border-b x-hairline">
      <div className="x-container x-section flex flex-col gap-10 md:gap-12">
        <div className="flex flex-col gap-4">
          <p className="t-eyebrow text-xtertiary">{tNav("pricing")}</p>
          <h2 id="pro-pricing-heading" className="t-display2 max-w-[24ch]">{t("heading")}</h2>
          <p className="t-lead text-xsecondary max-w-[60ch]">{t("lead")}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article aria-labelledby="partner-heading" className="x-card flex min-w-0 flex-col gap-6 p-6 md:row-span-5 md:grid md:grid-rows-subgrid lg:p-8">
            <div className="flex flex-col gap-2">
              <p className="t-eyebrow text-xbrand">{t("partner.payer")}</p>
              <h3 id="partner-heading" className="t-h2">{t("partner.name")}</h3>
              <p className="t-body2 text-xsecondary">{t("partner.audience")}</p>
            </div>

            <div className="flex flex-col gap-4 border-y x-hairline py-6">
              <p className="t-body3 text-xsecondary">{t("partner.plansLabel")}</p>
              <dl className="grid grid-cols-2 gap-4">
                {(["premium", "ultra"] as const).map((plan) => (
                  <div key={plan} className="flex flex-col gap-2">
                    <dt className="t-body2">{t(`partner.${plan}.name`)}</dt>
                    <dd className="flex flex-wrap items-baseline gap-x-1">
                      <span className="t-h2 tabular-nums">{t(`partner.${plan}.price`)}</span>
                      <span className="t-body3 text-xsecondary">{t(`partner.${plan}.period`)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="t-body3 text-xsecondary">{t("partner.connection")}</p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="t-h5">{t("partner.shareHeading")}</h4>
              <p className="t-body3 text-xsecondary">{t("partner.shareConditions")}</p>
              <p className="t-body3 text-xsecondary">{t("partner.annualPayout")}</p>
              <p className="t-body2 text-xsecondary">{t("partner.billing")}</p>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="t-h5">{t("marketplace.heading")}</h4>
              <p className="t-body3 text-xsecondary">{t("marketplace.split")}</p>
              <p className="t-body3 text-xsecondary">{t("marketplace.products")}</p>
            </div>
            <Link href={`${PROFESSIONAL_PATH}#book-demo`} className="x-btn x-btn--ghost mt-auto self-start justify-self-start">
              {tNav("cta")} <Icon name="arrow_forward" size={18} />
            </Link>
          </article>

          <article aria-labelledby="enterprise-heading" className="x-card flex min-w-0 flex-col gap-6 p-6 md:row-span-5 md:grid md:grid-rows-subgrid lg:p-8">
            <div className="flex flex-col gap-2">
              <p className="t-eyebrow text-xbrand">{t("enterprise.payer")}</p>
              <h3 id="enterprise-heading" className="t-h2">{t("enterprise.name")}</h3>
              <p className="t-body2 text-xsecondary">{t("enterprise.audience")}</p>
            </div>

            <div className="flex flex-col gap-4 border-y x-hairline py-6">
              <dl className="flex flex-col gap-4">
                <dt className="t-body3 text-xsecondary">{t("enterprise.priceLabel")}</dt>
                <dd className="t-h2">{t("enterprise.price")}</dd>
              </dl>
              <p className="t-body3 text-xsecondary">{t("enterprise.priceDetail")}</p>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="t-h5">{t("enterprise.billingHeading")}</h4>
              <p className="t-body2 text-xsecondary">{t("enterprise.billing")}</p>
              <p className="t-body3 text-xsecondary">{t("enterprise.scope")}</p>
              <p className="t-body2 text-xsecondary">{t("enterprise.subscriptionShare")}</p>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="t-h5">{t("marketplace.heading")}</h4>
              <p className="t-body3 text-xsecondary">{t("marketplace.split")}</p>
              <p className="t-body3 text-xsecondary">{t("marketplace.products")}</p>
            </div>
            <Link href={`${PROFESSIONAL_PATH}#book-demo`} className="x-btn x-btn--ghost mt-auto self-start justify-self-start">
              {tNav("cta")} <Icon name="arrow_forward" size={18} />
            </Link>
          </article>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-12">
          <div className="flex flex-col gap-3">
            <h3 className="t-h5">{t("branding.heading")}</h3>
            <p className="t-body2 text-xsecondary">{t("branding.domain")}</p>
          </div>
          <p className="t-body3 text-xsecondary">{t("branding.setup")}</p>
        </div>
      </div>
    </section>
  );
}
