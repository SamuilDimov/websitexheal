# Research evidence

Research run for the `tg/v3` website audit and connected clinic map plan on
2026-09-07. Monid CLI outputs are saved here with descriptive filenames.

- Remote URL audits describe the publicly deployed `https://xheal.ai` at the
  time of retrieval. The local `tg/v3` redesign is reviewed separately.
- Keyword data is a provider estimate for the specified country and snapshot,
  not xHeal traffic, a forecast, or measured demand among its members.
- Missing data is recorded as missing, not converted to zero.
- AI visibility results describe the provider's monitored sample only.
- Competitor statements are attributed to the retrieved source; absence of a
  feature on a page does not prove that it does not exist.

The audit report and keyword map interpret this evidence; raw provider outputs
are retained so the results can be checked.

## Inventory

- `keyword-*.json`: 42 Semrush keyword/country results. See `../keywords.csv`
  for requested country/month, data status and proposed page ownership.
- `live-seo-audit.json`: Strale audit of the older publicly deployed homepage.
- `domain-metrics.json`: Ahrefs domain snapshot requested for 2026-09-07.
- `ai-visibility-gb.json`: Semrush GB AI visibility, August 2026.
- `serp-*.json`: six English-preferred country-scoped Google result samples.
- `competitor-*.json`: seven Exa searches with source URLs and retrieved text.
- `monid-run-ledger.json`: 58 completed run IDs, endpoints, timestamps and
  reported costs; total $1.9392. Account/caller identifiers are omitted.
- `redesign-rendered-audit.json`: 75 local rendered pages with JavaScript off.
- `redesign-mobile-lighthouse.json`, `professionals-mobile-lighthouse.json` and
  `article-mobile-lighthouse.json`: the original Lighthouse 13.4.1 mobile runs on
  the local uncompressed static server. These are lab diagnostics, not field
  Core Web Vitals or a measurement of the current public design.
- `implementation-rendered-audit.json`: all 89 post-implementation sitemap pages
  with JavaScript off; no metadata, H1, canonical, alt, JSON-LD or inlink failures.
- `implementation-*-mobile-lighthouse.json`: first follow-up measurements,
  before the final small-text contrast correction.
- `final-*-mobile-lighthouse.json`: final follow-up after that correction, with
  the same version, mobile simulation, categories and uncompressed preview.
- `implementation-real-map-check.json`: real OpenFreeMap tiles and glyphs,
  rendered clusters, London area search and pin-to-list selection in Chromium
  and WebKit; no page errors during the check.
- `implementation-visual-check.json`: desktop device enhancement, mobile/no-JS
  posters and WebKit mobile-map capture inventory. Images are local review
  artifacts in the recorded temporary directory.
- The additional clinic research ledger is in
  `../../../clinic-sources/monid-run-ledger.json`: 21 calls / $0.3476, giving
  79 calls / $2.2868 including the original audit.

External research timestamps are 2026-09-07 UTC; documents were completed on
2026-09-08 local time. Follow-up checks record their own timestamps. The raw
output saved by Monid's `-o` flag contains provider output,
not the CLI's surrounding run/billing metadata; use the ledger for that.
