# Clinic map source evidence

Public provider facts researched on 2026-09-08 local time (2026-09-07 UTC) using official websites. The
Monid outputs in this folder support the initial, explicitly incomplete map
catalogue. Public statements about services are not clinical endorsements.
Geocoding evidence records precision; area-only coordinates must be labeled.

The catalogue does not copy directory reviews, rankings or photographs.
Connection to xHeal is separately configured from listing research.

## Research ledger

The implementation research used **21 completed Monid calls / $0.3476**:
11 Exa official-provider searches and 10 address geocodes.
[Run ledger](monid-run-ledger.json) preserves run IDs, UTC timestamps and the
reported costs. These are additional to the original audit's 58 calls / $1.9392;
the combined total is **79 calls / $2.2868**. The lower price inside some provider
outputs is not the billed run-envelope price.

The nine published pins are geocoded business addresses, not independently
verified entrances. SHA's geocode returned no coordinates and the Lanserhof
result identified a management office; both remain research-only evidence.

Recreate this ledger from a saved `monid runs list --json` response using
`node docs/clinic-sources/summarize-runs.mjs path/to/runs.json`. This only reads
saved evidence and makes no paid calls.
