import { Link } from "@/i18n/navigation";
import { getCities, getClinics, getCountries, summaryOf } from "@/data/clinic-catalog";
import index from "@/data/clinic-regions.json";
import ClinicExplorer from "@/components/clinics/ClinicExplorer";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbs, websiteId } from "@/lib/structured-data";
import { clinicPath, clinicTypes, isConnected, type Clinic, type ClinicRegion } from "@/lib/clinics";

export default function ClinicDirectory({ title, lead, path = "/clinics", clinics = getClinics(), country = "", city = "", connectedOnly = false }: { title: string; lead: string; path?: string; clinics?: Clinic[]; country?: string; city?: string; connectedOnly?: boolean }) {
  const services = [...new Set(getClinics().flatMap((c) => c.services))].sort();
  const place = city || getCountries().find((entry) => entry.slug === country)?.name;
  const reviewed = new Date(`${index.updatedAt}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const trail = [{ name: "Home", path: "/" }, { name: "Find providers", path: "/clinics" }, ...(path !== "/clinics" ? [{ name: city || (country ? clinics[0]?.country : "Connected providers") || title, path }] : [])];
  return <>
    <JsonLd data={breadcrumbs(trail)} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": absoluteUrl(`${path}#directory`), name: title, description: lead, url: absoluteUrl(path), isPartOf: { "@id": websiteId }, mainEntity: {
      "@type": "ItemList", itemListElement: clinics.filter((clinic) => !connectedOnly || isConnected(clinic)).slice(0, 24).map((clinic, i) => ({ "@type": "ListItem", position: i + 1, name: clinic.name, url: absoluteUrl(clinicPath(clinic)) })),
    } }} />
    <header className="x-container pt-28 pb-8 md:pt-32">
      {path !== "/clinics" && <nav aria-label="Breadcrumb" className="clinic-breadcrumb">{trail.map((item, i) => <span key={item.path}>{i > 0 && <span aria-hidden="true" className="mr-2">/</span>}{i === trail.length - 1 ? item.name : <Link href={item.path}>{item.name}</Link>}</span>)}</nav>}
      <h1 className="t-display2 max-w-[26ch]">{title}</h1>
      <p className="t-lead text-xsecondary max-w-[60ch] mt-4">{lead}</p>
    </header>
    <ClinicExplorer initial={clinics.slice(0, 24).map(summaryOf)} regions={index.regions as ClinicRegion[]} services={services} defaultCountry={country} defaultQuery={city} connectedOnly={connectedOnly} />
    <div className="x-container pb-24">
      <section><h2 className="t-h4">Browse by country</h2><div className="flex flex-wrap gap-x-6 gap-y-3 mt-4">{getCountries().map((c) => <Link key={c.slug} href={`/clinics/${c.slug}`} prefetch={false} className="x-link">{c.name} ({c.clinics.length})</Link>)}</div>
        {country && <div className="flex flex-wrap gap-x-6 gap-y-3 mt-4">{getCities().filter((c) => c.country === country).map((c) => <Link key={`${c.country}/${c.slug}`} href={`/clinics/${c.country}/${c.slug}`} prefetch={false} className="x-link">{c.name}</Link>)}</div>}
      </section>
      <details className="mt-8 border-y border-xborder py-5">
        <summary className="t-body2 cursor-pointer">About this directory</summary>
        <div className="t-body3 text-xsecondary mt-4 max-w-[70ch] space-y-3">
          <p>{place && <>{clinics.length} {clinics.length === 1 ? "location" : "locations"} in {place}. </>}{index.total} locations across {index.regions.length} countries in total. Coverage is growing. Sources checked {reviewed} (UTC).</p>
          <p>Providers are listed A–Z. Listings and xHeal connections are not quality ratings.</p>
          <p>“xHeal-connected” means you can choose to share through xHeal. Browsing shares no health data.</p>
          <div className="flex flex-wrap gap-5"><Link href="/clinics/connected" className="x-link">About sharing →</Link><Link href="/clinics/methodology" className="x-link">How we check listings →</Link></div>
        </div>
      </details>
      <div className="flex flex-wrap gap-x-8 gap-y-4 mt-6">
        <Link href="/clinics/submit" className="x-link">Suggest a provider →</Link>
        <Link href="/clinics/submit?role=practice" className="x-link">List your practice →</Link>
      </div>
      {country === "united-kingdom" && !city && <section className="border-t border-xborder mt-12 pt-10 rich-text max-w-[850px]">
        <h2>Choosing a longevity service in the UK</h2>
        <p>Our UK selection currently contains {clinics.length} London locations. It includes clinic-led assessments and bookable studio sessions; it does not yet represent the wider UK. For local addresses and service differences, use the <Link href="/clinics/united-kingdom/london">London comparison</Link>.</p>
        <h3>Start with the kind of appointment you want</h3>
        <p>A medical assessment, a diagnostic test and a recovery session serve different purposes. Before choosing a provider, ask what is included, who reviews the results and whether follow-up is part of the service. A published service list does not tell you which visit is appropriate for your circumstances.</p>
        <h3>Plan the whole visit</h3>
        <p>Confirm the location, total price and preparation instructions directly with the provider. If you are travelling, ask how many visits are involved and how results or follow-up will be handled after you return home. Prices, opening hours and appointment availability are not verified by this directory.</p>
        <h3>Help extend the UK coverage</h3>
        <p>Know a provider outside London? <Link href="/clinics/submit">Suggest a location with its official website</Link>. Each physical location needs its own address and source review before publication. Being listed is separate from having an xHeal sharing connection.</p>
      </section>}
      {city === "London" && <section className="border-t border-xborder mt-12 pt-10 rich-text">
        <h2>London: compare the service before choosing the setting</h2>
        <p className="max-w-[850px]">The current London entries cover Chelsea, Mayfair, Regent Street and London Bridge. HUM2N and HOOKE describe clinic-led assessments; Holosophy and BIOGENA list bookable biohacking or recovery sessions. These are different kinds of visit, so ask who will assess you, what the service includes, and whether follow-up is available.</p>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="London provider comparison">
          <table className="w-full text-left t-body3"><caption className="text-left t-caption pb-4">A comparison of published business facts. Follow each profile to the official sources.</caption><thead><tr><th scope="col">Provider</th><th scope="col">Visit type</th><th scope="col">Published services</th><th scope="col">Address</th></tr></thead><tbody>{clinics.map((clinic) => <tr key={clinic.id}><th scope="row"><Link href={clinicPath(clinic)} prefetch={false}>{clinic.name}</Link></th><td>{clinicTypes[clinic.type]}</td><td>{clinic.services.join(", ")}</td><td>{clinic.address}</td></tr>)}</tbody></table>
        </div>
        <h3>What should I check before booking?</h3><p>Confirm the current address, clinician or practitioner, total price and any eligibility requirements directly. A studio session, a diagnostic assessment and an ongoing clinical programme are not interchangeable.</p>
        <h3>Can I bring my existing records?</h3><p>Ask the provider which records it can review before the appointment. You can prepare an <Link href="/specialist-ready-reports">xHeal health summary</Link>. Sharing through a connected provider’s app flow is a separate choice from sending a report.</p>
      </section>}
    </div>
  </>;
}
