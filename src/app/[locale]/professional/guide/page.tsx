import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/site";
import GuidesSidebar from "@/components/guides/GuidesSidebar";
import { GuideListCard } from "@/components/guides/GuideCard";
import Icon from "@/components/ui/Icon";
import { getProviderNavigation, providerCategories, providerGuideRoot, providerGuides, providerJourney, providerReadingTime } from "@/data/provider-guides";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: providerGuideRoot, title: "Provider Web Guides | xHeal", description: "Set up your practice, add patients, prepare for visits and document care. A practical guide journey for the xHeal provider web workspace.", robots: { index: false, follow: false } });
}

export default async function ProviderGuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <div className="bg-xbg min-h-screen">
    <header className="x-container pt-32 pb-12">
      <p className="t-caption font-semibold uppercase tracking-widest text-xbrand mb-4">The provider web workspace</p>
      <h1 className="t-display2 text-xprimary max-w-[900px]">From your first patient<br className="hidden sm:block" /> to ongoing care.</h1>
      <p className="t-body1 text-xsecondary max-w-[680px] mt-6">Practical guides for your practice, one useful step at a time. Set up your workspace, prepare for visits and keep care connected.</p>
      <div className="grid md:grid-cols-3 gap-4 mt-10" aria-label="Choose your starting point">
        {[
          { title: "I’m setting up a practice", detail: "Create your workspace and prepare your team.", guide: "getting-started/create-workspace", icon: "storefront" },
          { title: "I’m joining a practice", detail: "Accept an invitation and find your way around.", guide: "getting-started/join-practice", icon: "groups" },
          { title: "I’m ready to see a patient", detail: "Start with a record and document your visit.", guide: "patients/clinic-managed-patient", icon: "description" },
        ].map((item) => <Link key={item.guide} href={`${providerGuideRoot}/${item.guide}`} className="group rounded-2xl border border-xborder bg-xcard p-6 hover:border-xbrand/50 transition-colors">
          <Icon name={item.icon} size={24} className="text-xbrand mb-4" />
          <h2 className="t-h6 text-xprimary group-hover:text-xbrand">{item.title}</h2>
          <p className="t-body3 text-xsecondary mt-2">{item.detail}</p>
        </Link>)}
      </div>
    </header>
    <section className="x-container pb-20">
      <div className="flex gap-8 lg:gap-12">
        <GuidesSidebar basePath={providerGuideRoot} navigation={getProviderNavigation()} allGuidesLabel="All provider guides" toggleNavigationLabel="Toggle guide navigation" />
        <div className="flex-1 min-w-0">
          <section aria-labelledby="first-patient-heading" className="mb-12 rounded-2xl border border-xbrand/20 bg-gradient-to-br from-xbrand/10 to-transparent p-6 sm:p-8">
            <p className="t-caption text-xbrand font-semibold mb-2">Start here</p>
            <h2 id="first-patient-heading" className="t-h3 text-xprimary">Your first patient, from setup to follow-up</h2>
            <p className="t-body3 text-xsecondary mt-3">Follow the journey, or jump to the step you need. Connecting xHeal is optional for keeping a clinic record.</p>
            <ol className="grid sm:grid-cols-2 gap-5 mt-8">
              {providerJourney.map((step, index) => <li key={step.guide}>
                <Link href={`${providerGuideRoot}/${step.guide}`} className="group flex gap-3 rounded-xl p-2 hover:bg-xcard/60 transition-colors">
                  <span className="shrink-0 flex items-center justify-center rounded-full w-8 h-8 bg-xbrand/15 text-xbrand t-body3 font-semibold">{index + 1}</span>
                  <span><span className="block t-body2 font-semibold text-xprimary group-hover:text-xbrand">{step.title}</span><span className="block t-body3 text-xsecondary mt-1">{step.detail}</span></span>
                </Link>
              </li>)}
            </ol>
          </section>
          <section aria-labelledby="patient-paths-heading" className="mb-12">
            <h2 id="patient-paths-heading" className="t-h3 text-xprimary mb-5">Two ways to start with a patient</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-xborder p-6"><h3 className="t-h6 text-xprimary">A clinic-managed record</h3><p className="t-body3 text-xsecondary mt-3">Keep details, sessions and PDFs without an xHeal account or email. Connect the patient later if useful.</p><Link className="inline-block t-body3 text-xbrand mt-4 underline" href={`${providerGuideRoot}/patients/clinic-managed-patient`}>Create a clinic patient record</Link></div>
              <div className="rounded-2xl border border-xborder p-6"><h3 className="t-h6 text-xprimary">A connected health picture</h3><p className="t-body3 text-xsecondary mt-3">Patients choose the health categories and dates they share. Account linking and health sharing are separate.</p><Link className="inline-block t-body3 text-xbrand mt-4 underline" href={`${providerGuideRoot}/patients/sharing-and-access`}>Understand patient sharing</Link></div>
            </div>
          </section>
          <h2 className="t-h2 text-xprimary mb-8">Browse the full journey</h2>
          {providerCategories.map((category, index) => <section key={category.slug} id={category.slug} aria-labelledby={`${category.slug}-heading`} className="mb-12 scroll-mt-24">
            <div className="flex gap-3 items-center mb-2"><Icon name={category.icon} size={22} className="text-xbrand" /><h3 id={`${category.slug}-heading`} className="t-h4 text-xprimary">{index + 1}. {category.label}</h3></div>
            <p className="t-body3 text-xsecondary mb-5">{category.description}</p>
            <div className="grid sm:grid-cols-2 gap-4">{providerGuides.filter((guide) => guide.category === category.slug).map((guide) => <GuideListCard key={guide.slug} {...guide} readingTime={providerReadingTime(guide)} minReadLabel="min read" basePath={providerGuideRoot} />)}</div>
          </section>)}
          <aside className="rounded-2xl bg-xcard border border-xborder p-6">
            <h2 className="t-h5 text-xprimary">Need a hand with your workspace?</h2>
            <p className="t-body3 text-xsecondary mt-3">These guides cover provider web workflows reviewed against product source on 23 October 2026. Controls can differ by release, role and patient sharing.</p>
            <Link href="/support" className="inline-block text-xbrand t-body3 font-semibold mt-4 underline">Contact xHeal support</Link>
          </aside>
        </div>
      </div>
    </section>
  </div>;
}
