// Regenerate the keyword inventory from saved Monid outputs. No paid calls.
import { readdir, readFile, writeFile } from "node:fs/promises";

const raw = new URL("./raw/", import.meta.url);
const filenames = (await readdir(raw)).filter((name) => /^keyword-.*\.json$/.test(name)).sort();
const placePaths = [
  ["london", "/clinics/united-kingdom/london"],
  ["berlin", "/clinics/germany/berlin"],
  ["zurich", "/clinics/switzerland/zurich"],
  ["barcelona", "/clinics/spain/barcelona"],
  ["sofia", "/clinics/bulgaria/sofia"],
  ["switzerland", "/clinics/switzerland"],
  ["germany", "/clinics/germany"],
  ["bulgaria", "/clinics/bulgaria"],
  ["spain", "/clinics/spain"],
  ["uk", "/clinics/united-kingdom"],
];
function routeFor(keyword) {
  if (keyword.includes("doctor appointment")) return "/blog/the-doctor-visit-cheat-sheet";
  if (keyword.includes("symptom") || keyword.includes("flare up")) return "/flare-up-trigger-patterns";
  if (keyword.includes("records") || keyword.includes("health record")) return "/health-timeline";
  if (keyword === "ai health assistant") return "/chat-with-your-health";
  if (keyword.includes("clinic") || keyword.includes("biohacking") || keyword.includes("functional medicine") || keyword.includes("longevity directory")) {
    return placePaths.find(([term]) => keyword.split(" ").includes(term))?.[1] ?? "/clinics";
  }
  return "/";
}
const columns = ["keyword", "country", "requested_month", "search_volume", "keyword_difficulty", "data_status", "provider_intent", "serp_features", "proposed_canonical_target", "target_state", "source_file"];
const rows = [];
for (const filename of filenames) {
  const [, country, slug] = filename.match(/^keyword-([a-z]{2})-(.*)\.json$/);
  const keyword = slug.replaceAll("-", " ");
  const { data = {} } = JSON.parse(await readFile(new URL(filename, raw), "utf8"));
  const target = routeFor(keyword);
  rows.push({
    keyword,
    country: country.toUpperCase(),
    requested_month: filename === "keyword-uk-longevity-clinic-london.json" ? "default current at 2026-09-07" : "2026-09",
    search_volume: data.search_volume ?? "",
    keyword_difficulty: data.keyword_difficulty ?? "",
    data_status: data.search_volume === undefined ? "no volume returned" : data.search_volume === 0 ? "reported zero" : "volume returned",
    provider_intent: (data.intents ?? []).join("; "),
    serp_features: (data.serp_features ?? []).join("; "),
    proposed_canonical_target: target,
    target_state: target.startsWith("/clinics") ? "planned; publish when useful" : "existing; refine intent",
    source_file: `raw/${filename}`,
  });
}
const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
await writeFile(new URL("./keywords.csv", import.meta.url), [
  columns.join(","),
  ...rows.map((row) => columns.map((key) => quote(row[key])).join(",")),
].join("\n") + "\n");
console.log(JSON.stringify({
  keywordCountryPairs: rows.length,
  positiveVolume: rows.filter((r) => typeof r.search_volume === "number" && r.search_volume > 0).length,
  reportedZero: rows.filter((r) => r.search_volume === 0).length,
  noVolumeReturned: rows.filter((r) => r.search_volume === "").length,
  countries: [...new Set(rows.map((r) => r.country))],
}, null, 2));
