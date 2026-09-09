import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";

const current = JSON.parse(await readFile("src/data/clinics.json", "utf8"));
if (!Array.isArray(current) || new Set(current.map((clinic) => clinic.id)).size !== current.length) throw new Error("The current catalogue must contain unique listing IDs.");
const importPath = process.argv[2];
const incoming = importPath ? JSON.parse(await readFile(importPath, "utf8")) : [];
if (!Array.isArray(incoming)) throw new Error("Import must be an array of sourced clinic records.");
const merged = new Map(current.map((clinic) => [clinic.id, clinic]));
const incomingIds = new Set();
for (const clinic of incoming) {
  if (incomingIds.has(clinic.id)) throw new Error(`Duplicate ID within import: ${clinic.id}`);
  incomingIds.add(clinic.id);
  if (merged.has(clinic.id) && merged.get(clinic.id).slug !== clinic.slug) throw new Error(`Keep the stable slug for ${clinic.id}. Renames need an explicit route migration.`);
  merged.set(clinic.id, clinic);
}
const clinics = [...merged.values()];
const connections = JSON.parse(await readFile("src/data/clinic-connections.json", "utf8"));
const ids = new Set();
const slugs = new Set();
const duplicates = new Set();
const reviewedDate = (value) => typeof value === "string" && Number.isFinite(Date.parse(value)) && Date.parse(value) <= Date.now();
const sourceUrl = (value) => {
  try { return typeof value === "string" && new URL(value).protocol === "https:"; } catch { return false; }
};
for (const clinic of clinics) {
  if (!clinic.id || ids.has(clinic.id) || !/^[a-z0-9-]+$/.test(clinic.slug) || slugs.has(clinic.slug)) throw new Error(`Duplicate/invalid clinic identity: ${clinic.id}`);
  ids.add(clinic.id); slugs.add(clinic.slug);
  if (![clinic.countrySlug, clinic.citySlug].every((value) => typeof value === "string" && /^[a-z0-9-]+$/.test(value)) || ["providers", "connected", "methodology", "submit"].includes(clinic.countrySlug)) throw new Error(`Invalid or reserved place route: ${clinic.id}`);
  if (!/^[A-Z]{2}$/.test(clinic.countryCode)) throw new Error(`Invalid country code: ${clinic.id}`);
  for (const field of ["name", "summary", "address", "city", "citySlug", "country", "countrySlug", "countryCode", "checkedAt"]) {
    if (typeof clinic[field] !== "string" || !clinic[field].trim()) throw new Error(`Missing ${field}: ${clinic.id}`);
  }
  if (!reviewedDate(clinic.checkedAt)) throw new Error(`Invalid review date: ${clinic.id}`);
  if (!["clinic", "biohacking", "recovery", "diagnostics", "practitioner"].includes(clinic.type)) throw new Error(`Invalid type: ${clinic.id}`);
  if (!Array.isArray(clinic.services) || !clinic.services.every((s) => typeof s === "string")) throw new Error(`Invalid services: ${clinic.id}`);
  if (!Array.isArray(clinic.coordinates) || clinic.coordinates.length !== 2 || !clinic.coordinates.every(Number.isFinite) || Math.abs(clinic.coordinates[0]) > 180 || Math.abs(clinic.coordinates[1]) > 90) throw new Error(`Invalid coordinates: ${clinic.id}`);
  if (!["address", "street", "area"].includes(clinic.precision)) throw new Error(`Unknown precision: ${clinic.id}`);
  if (!Array.isArray(clinic.sourceUrls) || !clinic.sourceUrls.length) throw new Error(`Missing sources: ${clinic.id}`);
  for (const url of [clinic.website, ...clinic.sourceUrls]) if (!sourceUrl(url)) throw new Error(`Invalid source URL: ${clinic.id}`);
  if ("connection" in clinic) throw new Error(`Store connections separately from listing facts: ${clinic.id}`);
  if (clinic.profileConfirmedAt !== undefined && !reviewedDate(clinic.profileConfirmedAt)) throw new Error(`Invalid profile confirmation date: ${clinic.id}`);
  if (clinic.credentials !== undefined && (!Array.isArray(clinic.credentials) || clinic.credentials.some((credential) => !credential || typeof credential.name !== "string" || !credential.name.trim() || !sourceUrl(credential.source) || !reviewedDate(credential.checkedAt)))) throw new Error(`Credentials need a name, source and review date: ${clinic.id}`);
  const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const key = `${new URL(clinic.website).hostname.replace(/^www\./, "")}:${normalize(clinic.address)}`;
  const nameKey = `${normalize(clinic.name)}:${clinic.countrySlug}:${clinic.citySlug}:${normalize(clinic.address)}`;
  if (duplicates.has(key) || duplicates.has(nameKey)) throw new Error(`Possible duplicate location: ${clinic.id}; resolve the existing ID before importing.`);
  duplicates.add(key); duplicates.add(nameKey);
}
for (const [id, connection] of Object.entries(connections)) {
  if (!ids.has(id) || typeof connection.providerId !== "string" || !connection.providerId.trim()) throw new Error(`Invalid connection identity: ${id}`);
  const checked = Date.parse(connection.checkedAt), until = Date.parse(connection.validUntil);
  if (!Number.isFinite(checked) || !Number.isFinite(until) || checked > Date.now() || until <= checked || until - checked > 31 * 86400000) throw new Error(`Connection needs a bounded review period: ${id}`);
}
if (importPath) await writeFile("src/data/clinics.json", JSON.stringify(clinics, null, 2) + "\n");

const summaries = clinics.map(({ id, slug, name, type, city, citySlug, country, countrySlug, countryCode, services, summary, address, coordinates, precision }) => ({ id, slug, name, type, city, citySlug, country, countrySlug, countryCode, services, summary, address, coordinates, precision, connection: connections[id] ?? null }));
const regions = [...new Set(summaries.map((c) => c.countrySlug))].map((slug) => {
  const entries = summaries.filter((c) => c.countrySlug === slug);
  const lngs = entries.map((c) => c.coordinates[0]), lats = entries.map((c) => c.coordinates[1]);
  return { slug, name: entries[0].country, count: entries.length, bounds: [Math.max(-180, Math.min(...lngs) - .25), Math.max(-90, Math.min(...lats) - .25), Math.min(180, Math.max(...lngs) + .25), Math.min(90, Math.max(...lats) + .25)], file: `/data/clinics/${slug}.json` };
});
await mkdir("public/data/clinics", { recursive: true });
// This directory contains only generated discovery shards; remove retired regions.
for (const file of await readdir("public/data/clinics")) {
  if (/^[a-z0-9-]+\.json$/.test(file) && file !== "index.json" && !regions.some((r) => file === `${r.slug}.json`)) await unlink(`public/data/clinics/${file}`);
}
for (const region of regions) await writeFile(`public${region.file}`, JSON.stringify(summaries.filter((c) => c.countrySlug === region.slug)) + "\n");
const index = { total: summaries.length, updatedAt: clinics.map((c) => c.checkedAt).sort().at(-1), regions };
await writeFile("public/data/clinics/index.json", JSON.stringify(index) + "\n");
await writeFile("src/data/clinic-regions.json", JSON.stringify(index, null, 2) + "\n");
console.log(`Validated ${clinics.length} sourced clinics and generated ${regions.length} country shards.`);
