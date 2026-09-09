import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getClinic, getClinics, summaryOf } from "@/data/clinic-catalog";
import { clinicPath, clinicTypes, directionsUrl } from "@/lib/clinics";
import { absoluteUrl, buildMetadata } from "@/lib/site";
import JsonLd from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";
import ClinicStatus from "@/components/clinics/ClinicStatus";
import ClinicHandoff from "@/components/clinics/ClinicHandoff";
import ClinicEvents from "@/components/clinics/ClinicEvents";

export const dynamicParams = false;
export const generateStaticParams = () => getClinics().map((c) => ({ slug: c.slug }));
type Props = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params; const clinic = getClinic(slug); if (!clinic) notFound();
  return buildMetadata({ locale, path: clinicPath(clinic), title: `${clinic.name} — ${clinicTypes[clinic.type]} in ${clinic.city} | xHeal`, description: clinic.summary, translated: true });
}
export default async function ClinicProfilePage({ params }: Props) {
  const { locale, slug } = await params; setRequestLocale(locale);
  const clinic = getClinic(slug); if (!clinic) notFound();
  const path = clinicPath(clinic);
  const trail = [{ name: "Home", path: "/" }, { name: "Clinic map", path: "/clinics" }, { name: clinic.city, path: `/clinics/${clinic.countrySlug}/${clinic.citySlug}` }, { name: clinic.name, path }];
  return <>
    <ClinicEvents slug={clinic.slug} />
    <JsonLd data={breadcrumbs(trail)} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": clinic.type === "clinic" ? "MedicalClinic" : "LocalBusiness", "@id": absoluteUrl(`${path}#provider`), name: clinic.name, url: clinic.website, mainEntityOfPage: absoluteUrl(path), description: clinic.summary,
      address: { "@type": "PostalAddress", streetAddress: clinic.address, addressLocality: clinic.city, addressCountry: clinic.countryCode },
      ...(clinic.precision === "address" ? { geo: { "@type": "GeoCoordinates", longitude: clinic.coordinates[0], latitude: clinic.coordinates[1] } } : {}),
      telephone: clinic.phone, email: clinic.email, hasMap: directionsUrl(clinic),
    }} />
    <div className="x-container pt-28 pb-24 md:pt-32">
      <nav aria-label="Breadcrumb" className="clinic-breadcrumb">{trail.map((item, i) => <span key={item.path}>{i > 0 && <span aria-hidden="true" className="mr-2">/</span>}{i === trail.length - 1 ? item.name : <Link href={item.path}>{item.name}</Link>}</span>)}</nav>
      <p className="t-eyebrow text-xsecondary">{clinicTypes[clinic.type]} · {clinic.city}, {clinic.country}</p><h1 className="t-display2 mt-4">{clinic.name}</h1><div className="mt-4"><ClinicStatus clinic={clinic} /></div>
      <div className="clinic-profile-grid mt-10">
        <div className="flex flex-col gap-8">
          <p className="t-lead text-xsecondary">{clinic.summary}</p>
          <section className="x-card p-7"><h2 className="t-h3">Services on the official website</h2><ul className="flex flex-wrap gap-2 mt-5">{clinic.services.map((s) => <li key={s} className="rounded-full border border-xborder px-4 py-2 t-body3">{s}</li>)}</ul><p className="t-caption text-xsecondary mt-4">Service descriptions come from the provider. Check current availability, suitability and evidence directly with them.</p></section>
          <section className="x-card p-7"><h2 className="t-h3">Plan your visit</h2><dl className="clinic-profile-facts mt-6">
            <div><dt>Address</dt><dd>{clinic.address}</dd></div><div><dt>Map precision</dt><dd>{clinic.precision === "address" ? "Geocoded street address; confirm the entrance" : "Approximate street location; confirm the exact building"}</dd></div>
            <div><dt>Prices & opening hours</dt><dd>Check directly with the provider</dd></div><div><dt>Profile ownership</dt><dd>{clinic.profileConfirmedAt ? `Confirmed ${clinic.profileConfirmedAt}` : "Researched from public sources; ownership not confirmed"}</dd></div>
            <div><dt>Credentials</dt><dd>{clinic.credentials?.length ? clinic.credentials.map((c) => <p key={c.source}><a href={c.source} className="underline" rel="noopener noreferrer" target="_blank">{c.name}</a> — checked {c.checkedAt}</p>) : "Not independently checked by xHeal"}</dd></div><div><dt>Listing checked</dt><dd>{clinic.checkedAt} (UTC)</dd></div>
          </dl><a href={directionsUrl(clinic)} data-clinic-action="directions" target="_blank" rel="noopener noreferrer" className="x-link mt-6">Open directions in Google Maps ↗</a></section>
          <section><h2 className="t-h4">Listing sources</h2><ul className="mt-4 flex flex-col gap-3">{clinic.sourceUrls.map((source, i) => <li key={source}><a href={source} target="_blank" rel="noopener noreferrer" className="t-body3 text-xlink underline">{clinic.name} official source {i + 1} — {new URL(source).hostname.replace(/^www\./, "")} ↗</a></li>)}</ul><p className="t-caption text-xsecondary mt-5">Inclusion is not a partnership, recommendation or endorsement. <Link href="/clinics/methodology" className="underline">Read our listing methodology</Link>.</p><Link href={`/clinics/submit?listing=${clinic.slug}`} className="x-link mt-4">Claim this profile or suggest a correction →</Link></section>
        </div>
        <aside className="flex flex-col gap-6">
          <section className="x-card p-6"><h2 className="t-h4">Contact {clinic.name}</h2><a href={clinic.website} data-clinic-action="website" target="_blank" rel="noopener noreferrer" className="x-btn x-btn--primary mt-5">Visit official website ↗</a><div className="flex flex-col items-start gap-4 mt-6">{clinic.phone && <a href={`tel:${clinic.phone}`} data-clinic-action="phone" className="x-link">{clinic.phone}</a>}{clinic.email && <a href={`mailto:${clinic.email}`} data-clinic-action="email" className="x-link break-all">{clinic.email}</a>}</div></section>
          <ClinicHandoff clinic={summaryOf(clinic)} />
          <Link href={`/clinics?selected=${clinic.slug}`} className="x-link">Back to this provider on the map →</Link>
        </aside>
      </div>
    </div>
  </>;
}
