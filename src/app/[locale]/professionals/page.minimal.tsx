import { getTranslations, setRequestLocale } from "next-intl/server";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import JsonLd from "@/components/JsonLd";
import LeadForm from "@/components/LeadForm";
import ComplianceStrip from "@/components/sections/ComplianceStrip";
import DeviceCanvas from "@/components/ui/DeviceCanvas";
import { organizationId } from "@/lib/structured-data";

/** Where DeviceCanvas mounts the live model; the preloads use the same query. */
const LIVE_MEDIA = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
/** The only workspace screen the minimal site shows. */
const HERO_SCREEN = "/images/professionals/screen-analytics.webp";
const HERO_SCREEN_DARK = "/images/professionals/screen-analytics-dark.webp";

/**
 * The minimal professional view (PROVIDER_SITE_MODE=minimal).
 *
 * A short introduction, the hero laptop on the Analytics screen and the demo
 * request, with no other product screens, walkthroughs or pricing.
 * page.full.tsx is the complete page. The anchors
 * that articles and the About page link to (#how-it-works, #pricing,
 * #early-access) still land on the nearest equivalent section.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProMinimal" });

  return buildMetadata({
    locale,
    path: "/professionals",
    title: t("metaTitle"),
    description: t("metaDescription"),
    translated: true,
  });
}

export default async function ProfessionalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "ProMinimal" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "xHeal Provider Workspace",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: t("metaDescription"),
    inLanguage: locale,
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Clinics, practitioners and wellness studios",
    },
    "@id": absoluteUrl("/professionals#workspace-app"),
    url: absoluteUrl("/professionals"),
    publisher: { "@id": organizationId },
  };

  const benefits = [1, 2, 3].map((n) => ({
    title: t(`benefit${n}Title`),
    body: t(`benefit${n}Body`),
  }));

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="pro-view relative">
        <section id="pro-hero" className="pro-hero relative overflow-hidden border-b x-hairline pt-[72px]">
          {/* The full hero's layout: heading, laptop, then the ask when stacked;
              copy left and the laptop spanning both rows from md. As with the
              consumer phone, the laptop rests on the hero's bottom hairline
              and rises out of it. */}
          <div className="x-container relative">
            <div className="grid gap-10 pt-14 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-6 md:pt-24">
              <div className="flex flex-col items-start gap-5 md:col-span-6 md:col-start-1 md:row-start-1">
                <h1 className="t-display1 text-xprimary max-w-[15ch]">{t("heroHeading")}</h1>
                <p className="t-lead text-xsecondary max-w-[46ch]">{t("heroLead")}</p>
              </div>

              <link rel="preload" href="/models/laptop.glb" as="fetch" crossOrigin="anonymous" fetchPriority="high" media={LIVE_MEDIA} />
              <link rel="preload" href={HERO_SCREEN} as="image" crossOrigin="anonymous" media={LIVE_MEDIA} />
              <div className="relative flex items-end md:col-span-6 md:col-start-7 md:row-span-2 md:row-start-1">
                {/* One screen and no cursor walk or screen switcher. */}
                {/* The model's canvas leaves room below the base; pull it down
                    so the laptop sits as close to the line as the phone does. */}
                <div className="pro-laptop md:-mb-[6%]">
                  <DeviceCanvas
                    device="laptop"
                    entrance="open"
                    screen={HERO_SCREEN}
                    screenDark={HERO_SCREEN_DARK}
                    poster="/images/professionals/laptop-poster.webp"
                    posterDark="/images/professionals/laptop-poster-dark.webp"
                    alt={t("heroScreenAlt")}
                    priority
                    aspect="1.3 / 1"
                    fill={0.8}
                    overscan={0.2}
                    envIntensity={0.45}
                    parallax={0.03}
                    tilt={7}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex flex-col items-start gap-6 pb-12 md:col-span-6 md:col-start-1 md:row-start-2 md:self-start md:pb-24">
                <Link href="#book-demo" className="x-btn x-btn--primary" data-magnetic>
                  <span data-magnetic-inner>{t("heroCta")}</span>
                </Link>
                <p className="t-caption text-xtertiary max-w-[46ch]">{t("heroNote")}</p>
                <ComplianceStrip compact />
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="pro-benefits-heading" className="scroll-mt-[88px]">
          <div className="x-container pt-16 md:pt-24">
            <h2 id="pro-benefits-heading" className="t-display2 text-xprimary max-w-[20ch]">{t("benefitsHeading")}</h2>
            <ul role="list" className="mt-10 grid gap-5 md:grid-cols-3">
              {benefits.map((benefit) => (
                <li key={benefit.title} className="x-card flex flex-col gap-3 p-7">
                  <h3 className="t-h4 text-xprimary">{benefit.title}</h3>
                  <p className="t-body2 text-xsecondary">{benefit.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="book-demo" data-dome-section="closing" aria-labelledby="pro-closing-heading" className="relative scroll-mt-[88px]">
          <span id="early-access" aria-hidden="true" className="absolute top-0 scroll-mt-[88px]" />
          <div className="x-container x-section">
            <div className="grid gap-10 md:grid-cols-12 md:gap-x-10">
              <div className="flex flex-col gap-4 md:col-span-6">
                <h2 id="pro-closing-heading" className="t-display2 text-xprimary max-w-[16ch]">{t("closingHeading")}</h2>
                <p className="t-lead text-xsecondary max-w-[40ch] text-balance">{t("closingBody")}</p>
                <p id="pricing" className="t-body2 text-xsecondary scroll-mt-[88px]">{t("closingPricing")}</p>
                <p className="t-body2 text-xtertiary">
                  {t("closingEmailHint")}{" "}
                  <a href="mailto:support@xheal.ai" className="text-xlink underline underline-offset-4">{t("closingEmail")}</a>
                </p>
              </div>
              <div className="min-w-0 md:col-span-6 md:pl-6">
                <LeadForm kind="professional" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
