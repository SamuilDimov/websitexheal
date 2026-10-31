import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import { routing } from "@/i18n/routing";
import ProFeaturePage from "@/components/professionals/ProFeaturePage";
import { getProFeature, proFeatureHref, proFeatures } from "@/data/pro-features";

type Params = Promise<{ locale: string; feature: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => proFeatures.map(({ slug }) => ({ locale, feature: slug })));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, feature: slug } = await params;
  const feature = getProFeature(slug);
  if (!feature) return {};
  return buildMetadata({
    locale,
    path: proFeatureHref(feature.slug),
    title: feature.metaTitle,
    description: feature.metaDescription,
    image: feature.hero.kind === "video" ? feature.hero.poster : feature.hero.src,
  });
}

export default async function ProFeatureRoute({ params }: { params: Params }) {
  const { locale, feature: slug } = await params;
  setRequestLocale(locale);
  const feature = getProFeature(slug);
  if (!feature) notFound();
  return <ProFeaturePage feature={feature} locale={locale} />;
}
