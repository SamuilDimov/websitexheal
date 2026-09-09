export const clinicTypes = {
  clinic: "Longevity clinic", biohacking: "Biohacking studio", recovery: "Recovery & wellness", diagnostics: "Diagnostics", practitioner: "Practitioner",
} as const;
export type ClinicType = keyof typeof clinicTypes;
export type Bounds = [number, number, number, number]; // west, south, east, north
export type Connection = { providerId: string; checkedAt: string; validUntil: string };
export type ClinicSummary = {
  id: string; slug: string; name: string; type: ClinicType;
  city: string; citySlug: string; country: string; countrySlug: string; countryCode: string;
  services: string[]; summary: string; address: string;
  coordinates: [number, number]; precision: "address" | "street" | "area";
  connection: Connection | null;
};
export type Clinic = ClinicSummary & {
  website: string; sourceUrls: string[]; checkedAt: string;
  phone?: string; email?: string; profileConfirmedAt?: string;
  credentials?: { name: string; source: string; checkedAt: string }[];
};
export type ClinicRegion = { slug: string; name: string; count: number; bounds: Bounds; file: string };

export function isConnected(clinic: Pick<ClinicSummary, "connection">, now = Date.now()) {
  const connection = clinic.connection;
  return Boolean(connection?.providerId && Date.parse(connection.checkedAt) <= now && Date.parse(connection.validUntil) > now);
}

export function handoffUrl(clinic: ClinicSummary, origin = process.env.NEXT_PUBLIC_XHEAL_APP_ORIGIN) {
  if (!origin || !isConnected(clinic)) return null;
  try {
    const base = new URL(origin);
    if (base.protocol !== "https:" && !(base.protocol === "http:" && ["127.0.0.1", "localhost"].includes(base.hostname))) return null;
    return new URL(`/marketplace/${encodeURIComponent(clinic.connection!.providerId)}`, base.origin).toString();
  } catch { return null; }
}

export function insideBounds([lng, lat]: [number, number], [west, south, east, north]: Bounds) {
  const longitude = ((lng + 180) % 360 + 360) % 360 - 180;
  const longitudeMatches = east - west >= 360 || (west <= east ? longitude >= west && longitude <= east : longitude >= west || longitude <= east);
  return longitudeMatches && lat >= south && lat <= north;
}

export function parseBounds(value: string | null): Bounds | null {
  if (!value) return null;
  const parts = value.split(",").map(Number);
  if (parts.length !== 4 || !parts.every(Number.isFinite)) return null;
  const [w, s, e, n] = parts;
  return w >= -180 && w <= 180 && e >= -180 && e <= 180 && s >= -90 && n <= 90 && s <= n ? parts as Bounds : null;
}

export function filterClinics(clinics: ClinicSummary[], { query = "", country = "", type = "", service = "", connected = false, bounds = null }: { query?: string; country?: string; type?: string; service?: string; connected?: boolean; bounds?: Bounds | null }) {
  const words = query.trim().toLocaleLowerCase("en").normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/).filter(Boolean);
  return clinics.filter((clinic) => {
    const text = `${clinic.name} ${clinic.city} ${clinic.country} ${clinicTypes[clinic.type]} ${clinic.services.join(" ")}`.toLocaleLowerCase("en").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return words.every((word) => text.includes(word)) && (!country || clinic.countrySlug === country) && (!type || clinic.type === type) && (!service || clinic.services.includes(service)) && (!connected || isConnected(clinic)) && (!bounds || insideBounds(clinic.coordinates, bounds));
  }).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export const clinicPath = (clinic: Pick<ClinicSummary, "slug">) => `/clinics/providers/${clinic.slug}`;
export const directionsUrl = (clinic: Pick<ClinicSummary, "name" | "address">) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${clinic.name}, ${clinic.address}`)}`;

export function boundsOverlap(a: Bounds, b: Bounds) {
  if (a[1] > b[3] || b[1] > a[3]) return false;
  const ranges = ([west, , east]: Bounds) => west <= east ? [[west, east]] : [[west, 180], [-180, east]];
  return ranges(a).some(([w, e]) => ranges(b).some(([w2, e2]) => w <= e2 && w2 <= e));
}
