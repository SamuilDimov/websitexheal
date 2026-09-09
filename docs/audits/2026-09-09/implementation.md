# English redesign: audit refinements

Implementation requested after the fresh full-site strategy/copy/SEO review.
Branch: `feat/website-audit-refinements`. The PR carries the imported upstream
redesign and the existing uncommitted English-routing, map, forms and loading
work together with these refinements. The visual baseline remains the light
consumer / dark professional design from `7e9f7a2`.

## Implemented in this pass

- Job-led consumer copy: **See how your health fits together.** Sources are
  explained before Digital Twin; mobile App Store and example actions precede
  the phone. The nine-feature bento emphasizes the timeline and reports.
- Readable source → note → appointment-summary demonstration on the homepage
  and reports page. All data is fictional, with native source disclosures that
  also work without JavaScript. No clinical conclusion is presented.
- A professional sharing/context-review walkthrough before modules and
  analytics. Early access describes a workflow/readiness/setup/commercial
  conversation instead of immediate provisioning.
- Task-specific examples on feature pages and category-specific article actions.
- Member/visitor versus practice-representative listing requests. Role, request
  type and listing identity use the existing HubSpot `message` field. A request
  does not verify ownership or create an xHeal connection.
- Honest directory coverage/status language, availability-aware facets and
  targeted empty-state recovery. UK and London have distinct editorial value;
  the London table compares existing sourced types, services and addresses.
- Handoff wording distinguishes continuing in the app from sharing. Revalidation
  occurs on focus, expiry and click. Isolated browser fixtures cover recipient
  identity, signed-out instructions and expired/unavailable connections.
- Active homepage/feature/support cross-link claim corrections; removed
  unsupported clinical/guideline assertions, causal certainty and score promises.
  Guides remove unconfirmed subscription prices, trial/usage allowances and
  universal score/readiness formulas. Timeline upload instructions were checked
  against product source; installed-release behavior remains to be verified.
- Archive edits remove unsourced time-saving arithmetic, unnamed interview
  quotations, fixed prediction windows, broad treatment outcomes and unsupported
  numerical claims. Founder experiences remain attributed. Article review labels
  require a reviewer, confirmed date and scope; legacy names alone stay hidden.
- Guide breadcrumbs, product scope, editorial-update dates for revised guides,
  task-oriented metadata and consistent `llms.txt` summaries. Dates identify an
  editorial/source update, not medical validation or a verified app release.
- Responsive author/team portraits, narrower painted-width hero poster hints,
  and intermediate phone sizes. Existing SSR posters and deferred desktop 3D
  remain in use. The laptop attribution remains visible.
- Allowlisted local App Store, task-link and fictional-source interaction events.
  No analytics reporting service is configured. The three funnels distinguish
  intent, accepted requests, installs, consent, appointments and provider review.
- Read-only PR validation workflow, plus the existing pre-deployment checks.

## Configuration and operating dependencies

1. HubSpot public portal/form IDs, subscription-type settings and actual embed
   field requirements; then designated-address CRM/activity/inbox verification
   and a follow-up owner. This unconfigured build falls back to email drafts.
2. Production consumer-app origin, verified provider IDs and designated accounts
   for real consent/cancellation/access/review testing. The mapping table remains
   empty. The product's login return-path behavior needs a product-side fix for
   seamless signed-out continuation; the website supplies explicit reopen steps.
3. Product approval of entitlements, storefronts, indicator definitions and
   retention details. Editorial corrections are not clinical review of the
   complete archive or runtime validation of every described app capability.
4. A catalogue maintenance owner/cadence and eligibility for practitioner or
   community profiles. Coverage is nine physical locations in five countries;
   expansion, remote/service-area modeling and large-inventory evaluation need
   sourced operational work. No extra listings were invented for coverage.
5. Reporting destination, first-party baseline and authoritative product events.
   The mobile CTA move is a design hypothesis; no conversion lift is claimed.
6. After an authorized production release: verify the English migration, sitemap,
   compressed/cache delivery and field LCP/INP/CLS. Earlier saved Lighthouse runs
   are lab evidence of the previous pass, not measurements of this revision.

## Verification

| Check | Result |
|---|---|
| `VALIDATION_PORT=4179 npm run validate:release` | Passed: lint, SEO/source boundaries/secrets, 20 infrastructure tests, 10 unit/import/lead tests, build and export/routing checks |
| Static build/export | 105 generated pages; 103 HTML files validated; 89 sitemap URLs and 118 internal targets passed |
| Chromium + WebKit site scenarios | All 62 scenarios passed across the full run and targeted rerun; details below |
| `npm run test:forms` | 16 intercepted form and synthetic sharing scenarios passed in Chromium/WebKit; temporary fixture removed |
| No-JavaScript sitemap crawl | 89 pages passed HTTP, H1, canonical, unique title/description, description, alt-attribute, JSON-LD, indexability and main-content inlink checks |
| Real OpenFreeMap | Both engines passed source readiness, UK filtering, Holosophy preview/list synchronization, panning and explicit area search; 65/66 successful map responses, no failed responses or page errors |
| Responsive visual checks | Six mobile routes in both engines plus three desktop views; no page errors or horizontal overflow |
| Edited-test lint and `git diff --check` | Passed |

The first full site run passed 59/62 scenarios. The remaining failures were two
instances of Playwright's generic disabled assertion on native `<option>`
elements and a WebKit popup expectation for a native App Store handoff. The
options already had their correct native disabled property, and the App Store
click emitted the intended local event. Assertions now inspect that property
and verify App Store URL/target/link intent. All four targeted Chromium/WebKit
scenarios passed after the correction; no application fix was needed.

The export check reports 151 unreferenced image assets informationally. Existing
artwork is retained. The real-map check uses an external tile service, whereas
the automated map-failure/area tests use deterministic intercepted responses.
Configured-form receipts and app destinations are intercepted, not live HubSpot
or a real product appointment.

The first GitHub runner exposed an npm-version lockfile difference at clean
install: next-intl's optional `@swc/helpers >=0.5.17` peer was absent, while Next's
exact `0.5.15` helper was present. Regenerating with the runner's npm 10.9.8 adds
the nested `0.5.23` peer and npm 10 lock metadata without changing application
package versions. A clean `npx --yes npm@10.9.8 ci --no-audit --no-fund` passed.
The PR's GitHub check is the authoritative CI result for the corrected commit.

Evidence: [rendered crawl](rendered-audit.json), [real map](real-map-check.json),
[responsive checks](visual-check.json). Representative captures:

- [Mobile homepage](screenshots/home-mobile.webp)
- [Readable summary](screenshots/summary-desktop.webp)
- [Professional workflow](screenshots/context-desktop.webp)
- [London map](screenshots/london-map.webp)

The hero selects a 512px poster at 390px/DPR2 in both engines. Screenshots were
reviewed for legibility; this is not a fresh Lighthouse or field-performance
claim. A production-equivalent compressed measurement remains a release task.

## Research and repository scope

No new paid research was run in this implementation pass. The fresh audit's
strategy/copy agents and Monid findings were already delivered in the
conversation. Saved earlier evidence remains under `docs/audits/2026-09-07/`
and `docs/clinic-sources/`. No product-repository file was modified.

This PR is a code/content handoff. It does not merge or deploy the changes.
