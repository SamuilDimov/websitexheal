import { getTranslations } from "next-intl/server";
import { getLegalContent } from "@/data/legal-content";
import { buildMetadata } from "@/lib/site";

import PageHeader from "@/components/ui/PageHeader";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const legal = getLegalContent(locale);
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return buildMetadata({
    locale,
    path: "/terms-conditions",
    title: legal.termsConditions.metaTitle,
    description: t("termsConditions.description"),
    // The Bulgarian page is a summary pointing to the English legal text.
    translated: false,
  });
}

export default async function TermsConditionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const legal = getLegalContent(locale);

  return (
    <>
      <PageHeader title={legal.termsConditions.title} />

      {/* Content */}
      <section className="bg-xbg">
        <div className="x-container pb-24 pt-2">
          <div
            className="rich-text w-full max-w-[72ch]"
            dangerouslySetInnerHTML={{ __html: legal.termsConditions.content }}
          />
          <div className="rich-text mt-12 w-full max-w-[72ch]">
            <h2>Website asset credits</h2>
            <p>The laptop model is adapted from <a href="https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4" target="_blank" rel="noopener noreferrer">MacBook Pro M3 16-inch 2024 by jackbaeten</a>, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Materials, proportions and screen content have been modified for this website.</p>
          </div>
        </div>
      </section>
    </>
  );
}
