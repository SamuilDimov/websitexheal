import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/site";
import { getCities } from "@/data/clinic-catalog";
import ClinicDirectory from "@/components/clinics/ClinicDirectory";

export const dynamicParams = false;
export const generateStaticParams = () => getCities().map((c) => ({ country: c.country, city: c.slug }));
type Props = { params: Promise<{ locale: string; country: string; city: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale, country, city } = await params;
  const place = getCities().find((c) => c.country === country && c.slug === city); if (!place) notFound();
  return buildMetadata({ locale, path: `/clinics/${country}/${city}`, title: `Longevity Clinics & Biohacking in ${place.name} | xHeal`, description: `Browse ${place.clinics.length} sourced longevity and biohacking listings in ${place.name}. Compare locations and services, and see which providers are xHeal-connected.`, translated: true, robots: place.indexable ? undefined : { index: false, follow: true } });
}
export default async function CityPage({ params }: Props) {
  const { locale, country, city } = await params; setRequestLocale(locale);
  const place = getCities().find((c) => c.country === country && c.slug === city); if (!place) notFound();
  return <ClinicDirectory title={`Longevity clinics & biohacking in ${place.name}`} lead={`${place.clinics.length} researched ${place.clinics.length === 1 ? "location" : "locations"} in ${place.name}. Explore official services and contact details, then choose your next step. Coverage is growing and does not include every provider.`} path={`/clinics/${country}/${city}`} clinics={place.clinics} country={country} city={place.name} />;
}
