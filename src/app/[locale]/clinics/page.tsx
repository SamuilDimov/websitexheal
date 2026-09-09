import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import ClinicDirectory from "@/components/clinics/ClinicDirectory";

const title = "Find longevity clinics and biohacking studios.";
const description = "Explore longevity clinics, biohacking studios and recovery providers. Compare sourced profiles, locations and services, with xHeal connection status clearly shown.";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics", title: "Longevity Clinics & Biohacking Map | xHeal", description, translated: true });
}
export default async function ClinicsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  return <ClinicDirectory title={title} lead="Compare locations and published services, then contact a provider directly. Profiles also show whether you can continue to xHeal’s health-sharing flow." />;
}
