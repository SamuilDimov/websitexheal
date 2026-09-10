import ClinicHandoff from "@/components/clinics/ClinicHandoff";
import NewsletterSignup from "@/components/NewsletterSignup";
import type { ClinicSummary } from "@/lib/clinics";

if (process.env.XHEAL_HANDOFF_FIXTURE !== "1") throw new Error("Remove the validation-handoff fixture before building the public website.");

export const metadata = { robots: { index: false, follow: false } };
const clinic: ClinicSummary = {
  id: "test-provider", slug: "connected-fixture", name: "Fictional Test Practice",
  type: "clinic", city: "Test City", citySlug: "test-city", country: "Test Country", countrySlug: "test-country", countryCode: "GB",
  services: [], summary: "Synthetic browser-test recipient", address: "Test only", coordinates: [0, 0], precision: "area",
  connection: { providerId: "provider-fixture", checkedAt: "2026-09-01T00:00:00Z", validUntil: "2026-09-30T00:00:00Z" },
};

export default function HandoffFixture() {
  return <div className="x-container pt-32 pb-12"><h1 className="t-h1">Sharing handoff validation</h1>
    <div data-testid="connected" className="mt-6"><ClinicHandoff clinic={clinic} /></div>
    <div data-testid="expired" className="mt-6"><ClinicHandoff clinic={{ ...clinic, slug: "expired-fixture", connection: { ...clinic.connection!, validUntil: "2026-09-02T00:00:00Z" } }} /></div>
    <div data-testid="unavailable" className="mt-6"><ClinicHandoff clinic={{ ...clinic, slug: "unavailable-fixture" }} appOrigin="" /></div>
    <div data-testid="unconnected" className="mt-6"><ClinicHandoff clinic={{ ...clinic, slug: "unconnected-fixture", connection: null }} /></div>
    <div id="sign-up" className="mt-12 max-w-md"><NewsletterSignup /></div>
  </div>;
}
