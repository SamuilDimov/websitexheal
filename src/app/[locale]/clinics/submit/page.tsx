import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import { getClinics } from "@/data/clinic-catalog";
import ClinicRequest from "@/components/clinics/ClinicRequest";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics/submit", title: "Add a Provider | xHeal", description: "List your practice or suggest a provider you know. Share a name, website and your email so we can review the details for the xHeal map.", translated: true, robots: { index: false, follow: true } });
}
export default async function SubmitPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const providers = getClinics().map(({ slug, name, website }) => ({ slug, name, website }));

  return <section className="x-container pb-16 pt-28 md:pb-24 md:pt-36">
    <div className="mx-auto grid max-w-[1040px] items-start gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-12 lg:gap-16">
      <header className="flex flex-col items-start gap-5">
        <Link href="/clinics" className="x-link">← Find providers</Link>
        <h1 className="t-display2">Add a provider.</h1>
        <p className="t-body1 text-xsecondary max-w-[32ch]">List your practice or suggest one you know. We&apos;ll review it for the map.</p>
      </header>
      <div className="x-card p-5 sm:p-8">
        <ClinicRequest providers={providers} />
      </div>
    </div>
  </section>;
}
