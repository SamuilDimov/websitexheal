import catalog from "@/data/clinics.json";
import connections from "@/data/clinic-connections.json";
import type { Clinic, ClinicSummary, Connection } from "@/lib/clinics";

export function getClinics(): Clinic[] {
  return catalog.map((clinic) => ({ ...clinic, connection: (connections as Record<string, Connection>)[clinic.id] ?? null })) as Clinic[];
}
export const getClinic = (slug: string) => getClinics().find((clinic) => clinic.slug === slug);
export function summaryOf(clinic: Clinic): ClinicSummary {
  const { id, slug, name, type, city, citySlug, country, countrySlug, countryCode, services, summary, address, coordinates, precision, connection } = clinic;
  return { id, slug, name, type, city, citySlug, country, countrySlug, countryCode, services, summary, address, coordinates, precision, connection };
}
export function getCountries() {
  return [...new Set(getClinics().map((clinic) => clinic.countrySlug))].map((slug) => {
    const clinics = getClinics().filter((clinic) => clinic.countrySlug === slug);
    return { slug, name: clinics[0].country, clinics, indexable: slug === "united-kingdom" && clinics.length >= 3 };
  });
}
export function getCities() {
  return [...new Set(getClinics().map((clinic) => `${clinic.countrySlug}/${clinic.citySlug}`))].map((key) => {
    const [country, slug] = key.split("/");
    const clinics = getClinics().filter((clinic) => clinic.countrySlug === country && clinic.citySlug === slug);
    return { country, slug, name: clinics[0].city, clinics, indexable: country === "united-kingdom" && slug === "london" && clinics.length >= 3 };
  });
}
