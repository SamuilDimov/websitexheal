import { setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/site";
import { Link } from "@/i18n/navigation";
import PageHeader from "@/components/ui/PageHeader";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildMetadata({ locale, path: "/clinics/methodology", title: "Clinic Map Sources, Status & Updates | xHeal", description: "How xHeal researches clinic listings, labels connections and credentials, handles corrections, and selects useful location pages.", translated: true });
}
export default async function MethodologyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  return <><PageHeader title="What a listing tells you." lead="A practical guide to the sources, labels and limits of the xHeal clinic map." />
    <div className="x-container pb-24"><article className="rich-text max-w-[800px]">
      <h2>Who is included?</h2><p>The map covers businesses and public professional practices offering longevity assessments, preventive health, biohacking, diagnostics or recovery services. It starts with a small researched catalogue and supports listings across countries. Public profiles use business locations; the map is not a directory of private members or their homes.</p>
      <h2>Four distinct kinds of information</h2><ul><li><strong>Listed:</strong> researched public facts with an official source and check date. Inclusion does not imply a partnership or endorsement.</li><li><strong>Profile confirmed:</strong> the business’s control of the profile has been checked through an official channel. This is separate from researching a website.</li><li><strong>xHeal-connected:</strong> a reviewed provider mapping can open the existing xHeal app workflow. The app checks the provider and sharing permission. A connection is not a clinical-quality rating.</li><li><strong>Credentials checked:</strong> only shown for a named credential with a source and check date. If no credential check is recorded, the profile says so.</li></ul>
      <h2>Where do the facts come from?</h2><p>Initial listings use basic factual information from providers’ official websites, with original summaries and links to the source pages. Services are reported as the provider describes them. Prices, hours, qualifications and reviews are not filled in from assumptions.</p><p>Coordinates are geocoded from published business addresses using OpenStreetMap data. A street-level or uncertain match is labeled approximate. Confirm the entrance and current address before travelling.</p>
      <h2>How are results ordered?</h2><p>Results are alphabetical within your chosen filters. The default includes both connected and unconnected listings. Connection is a visible filter, not an undisclosed ranking signal. “Search this area” applies the area you have chosen on the map.</p>
      <h2>How do corrections and claims work?</h2><p><Link href="/clinics/submit">Send a listing request</Link> with the profile and the correction or claim. Our team checks the supporting source and contacts a claimant through the business’s established public channel. Sending a request does not itself confirm ownership, credentials or a connection.</p><p>Closed locations can be removed from active discovery. Renames and duplicate merges preserve an appropriate permanent redirect when there is a successor profile. Each updated record retains its source and review date.</p>
      <h2>Why are some places represented by only one listing?</h2><p>Coverage is incomplete. A small local list can still help discovery, but only sufficiently useful city and country pages enter the search sitemap. The normal threshold is three relevant sourced locations plus locally useful context; listing count alone is not enough.</p>
      <h2>Maps and your location</h2><p>Map rendering uses MapLibre with OpenFreeMap tiles by default. Map attribution remains visible. Choosing “Use my location” asks your browser for permission and uses a coarse search area; the website does not save precise member coordinates. Free-text searches are not put into page URLs.</p>
      <p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, available under the ODbL. Tile service: <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a>.</p>
      <p><Link href="/clinics">Explore the map →</Link> · <Link href="/how-we-handle-data">How health-data sharing works →</Link></p>
    </article></div></>;
}
