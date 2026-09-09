import { getTranslations, setRequestLocale } from "next-intl/server";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { organizationId } from "@/lib/structured-data";
import ClientMessagesProvider from "@/components/ClientMessagesProvider";
import ProHero from "@/components/professionals/ProHero";
import ProBuiltFor from "@/components/professionals/ProBuiltFor";
import ProBridge from "@/components/professionals/ProBridge";
import ProContextWalkthrough from "@/components/professionals/ProContextWalkthrough";
import ProStack from "@/components/professionals/ProStack";
import ProAnalytics from "@/components/professionals/ProAnalytics";
import ProConsent from "@/components/professionals/ProConsent";
import ProCompare from "@/components/professionals/ProCompare";
import ProFaq from "@/components/professionals/ProFaq";
import ProClosing from "@/components/professionals/ProClosing";

/**
 * The professional view.
 *
 * The same company from the buying side: the consumer site sells the app a
 * person keeps, this page sells the workspace a practice works in. It is one
 * page, not a section, and the switch in the nav is the seam between the two.
 *
 * `data-surface="dark"` flips the whole page onto the v2 dark token set. The
 * consumer redesign is a light site with one dark chapter; this is its
 * mirror, and it also means the Provider Workspace screenshots sit on their
 * own ground instead of floating on lavender.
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
    image: absoluteUrl("/images/provider-workspace.webp"),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div data-surface="dark" data-nav-surface="dark" className="pro-view relative isolate bg-xbg">
        <ProHero />
        <ProBuiltFor />
        <ProBridge />
        <div id="how-it-works" className="scroll-mt-[88px]">
          <ProContextWalkthrough />
        </div>
        <ProStack />
        <ProAnalytics />
        <ProConsent />
        <ProCompare />
        <ProFaq />
        <ClientMessagesProvider locale={locale} namespaces={["Pro"]}>
          <ProClosing />
        </ClientMessagesProvider>
      </div>
    </>
  );
}
