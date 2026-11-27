import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import ClientMessagesProvider from "@/components/ClientMessagesProvider";
import ProHero from "@/components/professionals/ProHero";
import ProAsk from "@/components/professionals/ProAsk";
import ProProof from "@/components/professionals/ProProof";
import ProPricing from "@/components/professionals/ProPricing";
import ProClosing from "@/components/professionals/ProClosing";
import WorksWithSection from "@/components/sections/WorksWithSection";
import { NoteScene, RecordScene, ReplyScene, ShareScene } from "@/components/professionals/scenes/Scenes";

/**
 * Test variant of the professional page: the recorded walkthrough videos are
 * replaced by scroll-told chapters (record, sharing, note, xHeal AI, reply),
 * so the product is something you move through rather than watch. Kept
 * beside /professionals for comparison; not indexed and not in the sitemap.
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProScenes" });
  return buildMetadata({
    locale,
    path: "/professionals/interactive",
    title: t("metaTitle"),
    description: t("metaDescription"),
    translated: true,
    robots: { index: false, follow: true },
  });
}

export default async function ProfessionalsInteractivePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Pro" });

  return (
    <div className="pro-view relative">
      <ProHero />
      <WorksWithSection heading={t("sourcesHeading")} description={t("sourcesLead")} plainLabels />
      <ClientMessagesProvider locale={locale} namespaces={["ProScenes"]}>
        <RecordScene />
        <ShareScene />
        <NoteScene />
      </ClientMessagesProvider>
      <ProAsk />
      <ClientMessagesProvider locale={locale} namespaces={["ProScenes"]}>
        <ReplyScene />
      </ClientMessagesProvider>
      <ProProof />
      <ProPricing />
      <ClientMessagesProvider locale={locale} namespaces={["Pro"]}>
        <ProClosing />
      </ClientMessagesProvider>
    </div>
  );
}
