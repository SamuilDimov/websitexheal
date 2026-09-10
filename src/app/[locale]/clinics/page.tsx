import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import ClinicDirectory from "@/components/clinics/ClinicDirectory";

const title = "Find providers.";
const description = "Find longevity clinics, biohacking studios and recovery providers. Search by location or service. View profiles and contact details.";
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics", title: "Find Longevity Clinics & Biohacking Studios | xHeal", description, translated: true });
}
export default async function ClinicsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  return <ClinicDirectory title={title} lead="Search clinics and studios by location or service." />;
}
