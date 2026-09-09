import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/site";
import { getCountries } from "@/data/clinic-catalog";
import ClinicDirectory from "@/components/clinics/ClinicDirectory";

export const dynamicParams = false;
export const generateStaticParams = () => getCountries().map((c) => ({ country: c.slug }));
type Props = { params: Promise<{ locale: string; country: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale, country } = await params;
  const place = getCountries().find((c) => c.slug === country); if (!place) notFound();
  return buildMetadata({ locale, path: `/clinics/${country}`, title: `Longevity Clinics & Biohacking in ${place.name} | xHeal`, description: `Explore ${place.clinics.length} researched longevity and biohacking locations in ${place.name}. Check service information, official contacts and xHeal connection status.`, translated: true, robots: place.indexable ? undefined : { index: false, follow: true } });
}
export default async function CountryPage({ params }: Props) {
  const { locale, country } = await params; setRequestLocale(locale);
  const place = getCountries().find((c) => c.slug === country); if (!place) notFound();
  return <ClinicDirectory title={`Longevity clinics & biohacking in ${place.name}`} lead={`Browse ${place.clinics.length} researched locations in ${place.name}, from clinic appointments to wellness sessions. Check the official source before arranging your visit.`} path={`/clinics/${country}`} clinics={place.clinics} country={country} />;
}
