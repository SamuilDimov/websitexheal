import { getTranslations, setRequestLocale } from "next-intl/server";
import HeroSection from "@/components/sections/HeroSection";
import HowItWorksSection from "@/components/sections/HowItWorksSection";
import FeatureBentoSection from "@/components/sections/FeatureBentoSection";
import WorksWithSection from "@/components/sections/WorksWithSection";
import ClientMessagesProvider from "@/components/ClientMessagesProvider";
import JsonLd from "@/components/JsonLd";
import { consumerAppIdentity } from "@/lib/structured-data";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const metadata = await getTranslations({ locale, namespace: "Metadata" });
  const features = await getTranslations({ locale, namespace: "WhatYouGet" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "xHeal Digital Health Twin",
    applicationCategory: "HealthApplication",
    operatingSystem: "iOS, Android",
    description: metadata("home.description"),
    inLanguage: locale,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      features("feature1Title"),
      features("feature2Title"),
      features("feature3Title"),
      features("feature4Title"),
      features("feature5Title"),
      features("feature6Title"),
      features("workoutsTitle"),
      features("nutritionTitle"),
      features("mindfulnessTitle"),
    ],
    ...consumerAppIdentity,
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="relative">
        <ClientMessagesProvider
          locale={locale}
          namespaces={["HowItWorks"]}
        >
          <HeroSection />
          <WorksWithSection />
          <div id="features" className="scroll-mt-[88px]">
            <FeatureBentoSection />
          </div>
          <div id="how-it-works" className="scroll-mt-[88px]">
            <HowItWorksSection />
          </div>
        </ClientMessagesProvider>
      </div>
    </>
  );
}
