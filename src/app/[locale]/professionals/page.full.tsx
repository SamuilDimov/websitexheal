import { getTranslations, setRequestLocale } from "next-intl/server";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { organizationId } from "@/lib/structured-data";
import ClientMessagesProvider from "@/components/ClientMessagesProvider";
import ProHero from "@/components/professionals/ProHero";
import ProContextWalkthrough from "@/components/professionals/ProContextWalkthrough";
import ProAssist from "@/components/professionals/ProAssist";
import ProStack from "@/components/professionals/ProStack";
import ProPricing from "@/components/professionals/ProPricing";
import ProClosing from "@/components/professionals/ProClosing";
import ProNotes from "@/components/professionals/ProNotes";
import ProAsk from "@/components/professionals/ProAsk";
import ProProof from "@/components/professionals/ProProof";
import WorksWithSection from "@/components/sections/WorksWithSection";

/**
 * The professional view.
 *
 * The same company from the buying side: the consumer site sells the app a
 * person keeps, this page sells the workspace a practice works in. It is one
 * page, not a section, and the switch in the nav is the seam between the two.
 *
 * AudienceProvider supplies the shared scroll-driven dome; colours follow
 * the visitor's theme. Both landing pages follow hero, product, walkthrough and closing.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Pro" });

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
  const t = await getTranslations({ locale, namespace: "Pro" });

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
    image: absoluteUrl("/images/professionals/screen-analytics.webp"),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="pro-view relative">
        <ProHero />
        <WorksWithSection heading={t("sourcesHeading")} description={t("sourcesLead")} plainLabels />
        <ProStack />
        <div id="how-it-works" className="scroll-mt-[88px]">
          <ProContextWalkthrough />
        </div>
        <ProNotes />
        <ProAsk />
        <ProAssist />
        <ProProof />
        <ProPricing />
        <ClientMessagesProvider locale={locale} namespaces={["Pro"]}>
          <ProClosing />
        </ClientMessagesProvider>
      </div>
    </>
  );
}
