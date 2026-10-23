import { notFound } from "next/navigation";
import Image from "next/image";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import { breadcrumbs, organizationId, websiteId } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import GuideNav from "@/components/guides/GuideNav";
import GuidesSidebar from "@/components/guides/GuidesSidebar";
import { getProviderGuide, getProviderNavigation, providerCategories, providerGuideRoot, providerGuides, providerGuidesUpdated, providerJourney, providerReadingTime } from "@/data/provider-guides";

type Params = Promise<{ locale: string; category: string; slug: string }>;
export const dynamicParams = false;

export function generateStaticParams() {
  return providerGuides.map(({ category, slug }) => ({ category, slug }));
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale, category, slug } = await params;
  const guide = getProviderGuide(`${category}/${slug}`);
  if (!guide) notFound();
  return buildMetadata({ locale, path: `${providerGuideRoot}/${category}/${slug}`, title: `${guide.title} | xHeal`, description: guide.description, article: { modifiedTime: providerGuidesUpdated }, robots: { index: false, follow: false } });
}

export default async function ProviderGuidePage({ params }: { params: Params }) {
  const { locale, category, slug } = await params;
  setRequestLocale(locale);
  const key = `${category}/${slug}`;
  const guide = getProviderGuide(key);
  if (!guide) notFound();
  const topic = providerCategories.find((item) => item.slug === category)!;
  const index = providerGuides.indexOf(guide);
  const journeyIndex = providerJourney.findIndex((step) => step.guide === key);
  const nextStep = journeyIndex >= 0 ? providerJourney[journeyIndex + 1] : undefined;
  const path = `${providerGuideRoot}/${key}`;
  return <div className="bg-xbg min-h-screen pt-28 pb-20">
    <JsonLd data={{ "@context": "https://schema.org", "@type": "TechArticle", "@id": absoluteUrl(`${path}#article`), url: absoluteUrl(path), mainEntityOfPage: absoluteUrl(path), headline: guide.title, description: guide.description, inLanguage: locale, dateModified: providerGuidesUpdated, author: { "@id": organizationId }, publisher: { "@id": organizationId }, isPartOf: { "@id": websiteId }, about: { "@id": absoluteUrl("/professionals#workspace-app") } }} />
    <JsonLd data={breadcrumbs([{ name: "Provider guides", path: providerGuideRoot }, { name: guide.title, path }])} />
    <div className="x-container">
      <div className="flex gap-8 lg:gap-12">
        <GuidesSidebar key={key} basePath={providerGuideRoot} navigation={getProviderNavigation()} currentCategory={category} currentSlug={slug} allGuidesLabel="All provider guides" toggleNavigationLabel="Toggle guide navigation" />
        <article className="flex-1 min-w-0 max-w-[800px]">
          <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 t-caption text-xsecondary"><Link href={providerGuideRoot} className="hover:text-xbrand">Provider guides</Link><span aria-hidden="true">/</span><Link href={`${providerGuideRoot}#${category}`} className="hover:text-xbrand">{topic.label}</Link></nav>
          <header className="mt-6 mb-8 pb-6 border-b border-xborder">
            <p className="t-caption text-xbrand font-semibold mb-3">{topic.label}{journeyIndex >= 0 ? ` · Starter journey, step ${journeyIndex + 1} of ${providerJourney.length}` : ""}</p>
            <h1 className="t-h1 text-xprimary">{guide.title}</h1>
            <p className="t-body1 text-xsecondary mt-4">{guide.description}</p>
            <p className="t-caption text-xtertiary mt-5">{providerReadingTime(guide)} min read · xHeal team · Updated <time dateTime={providerGuidesUpdated}>23 October 2026</time></p>
            <p className="t-caption text-xsecondary mt-2">For the xHeal provider web workspace. Reviewed against product source; controls and availability depend on your release, role and patient sharing.</p>
          </header>
          <dl className="grid sm:grid-cols-2 gap-5 rounded-xl bg-xcard border border-xborder p-5 mb-8">
            <div><dt className="t-caption text-xtertiary">Who this is for</dt><dd className="t-body3 text-xprimary mt-1">{guide.audience}</dd></div>
            <div><dt className="t-caption text-xtertiary">Patient context</dt><dd className="t-body3 text-xprimary mt-1">{guide.patientContext}</dd></div>
          </dl>
          <div className="rich-text">
            <h2>Before you begin</h2><p>{guide.before}</p>
            {guide.prerequisites && <ul>{guide.prerequisites.map((prerequisite) => { const item = getProviderGuide(prerequisite)!; return <li key={prerequisite}><Link href={`${providerGuideRoot}/${prerequisite}`}>{item.title}</Link></li>; })}</ul>}
            <h2>Step by step</h2><ol>{guide.steps.map((step, index) => <li key={step}>
              <p>{step}</p>
              {guide.screenshots?.filter((image) => image.afterStep === index + 1).map((image) => <figure key={image.src} className="my-6 overflow-hidden rounded-xl border border-xborder bg-xcard">
                <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size screenshot: ${image.alt}`} className="block bg-white">
                  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 1023px) 90vw, 760px" className="w-full h-auto" />
                </a>
                <figcaption className="p-4">
                  <span className="block t-body3 text-xsecondary">{image.caption}</span>
                  <span className="block t-caption text-xtertiary mt-2">Staging workspace · Fictional demo data · Captured 23 October 2026. Select the image for full size.</span>
                </figcaption>
              </figure>)}
            </li>)}</ol>
            <h2>What you should have now</h2><p>{guide.outcome}</p>
            <h2>If something looks different</h2><p>{guide.troubleshooting}</p>
          </div>
          {nextStep && <aside className="mt-8 rounded-xl border border-xbrand/20 bg-xbrand/10 p-5"><p className="t-caption text-xsecondary mb-2">Next in your first-patient journey</p><Link href={`${providerGuideRoot}/${nextStep.guide}`} className="t-body2 font-semibold text-xbrand">{nextStep.title} →</Link><p className="t-body3 text-xsecondary mt-2">{nextStep.detail}</p></aside>}
          <GuideNav previousGuide={providerGuides[index - 1]} nextGuide={providerGuides[index + 1]} locale={locale} basePath={providerGuideRoot} />
          <div className="mt-8 flex flex-wrap gap-6 t-body3"><Link className="text-xbrand underline" href={providerGuideRoot}>All provider guides</Link><Link className="text-xbrand underline" href="/support">Get help with your workspace</Link></div>
        </article>
      </div>
    </div>
  </div>;
}
