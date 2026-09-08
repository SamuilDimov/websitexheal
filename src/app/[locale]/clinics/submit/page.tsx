import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import ClinicRequest from "@/components/clinics/ClinicRequest";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics/submit", title: "List, Claim or Connect Your Clinic | xHeal", description: "Request a clinic listing, claim a public provider profile, suggest a correction or ask about connecting your practice to xHeal.", translated: true, robots: { index: false, follow: true } });
}
export default async function SubmitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  return <><PageHeader title="Help put a provider on the map." lead="Suggest a listing, correct a detail or ask about connecting a practice to xHeal." /><div className="x-container pb-24"><div className="max-w-[640px] x-card p-6 md:p-8"><p className="t-body2 text-xsecondary mb-6">Members, visitors and practice teams can all send a request. Tell us how you’re involved and which provider you have in mind.</p><ClinicRequest /></div></div></>;
}
