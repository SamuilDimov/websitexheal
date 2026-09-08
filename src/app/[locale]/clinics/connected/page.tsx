import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import ClinicDirectory from "@/components/clinics/ClinicDirectory";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics/connected", title: "xHeal-Connected Providers & Health Sharing", description: "Find providers with a confirmed xHeal connection and learn how to carry your health context into the existing app sharing flow.", translated: true, robots: { index: false, follow: true } });
}
export default async function ConnectedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  return <ClinicDirectory title="Your health picture. A connected provider." lead="A connected profile has a confirmed mapping to a provider in xHeal. Choose the provider, open the app and review the sharing choice. The list below shows currently mapped connections, not every provider using xHeal." path="/clinics/connected" connectedOnly />;
}
