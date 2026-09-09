# PRD: xHeal longevity and biohacking map

**Status:** Website implementation on `tg/v3`; live form destinations, production connection mappings and operational rollout remain pending. See [implementation and maintenance notes](../docs/clinic-map-implementation.md).

**Updated:** 2026-09-08

**Related:** [Marketing audit](../docs/audits/2026-09-07/README.md), [strategy review](../docs/audits/2026-09-07/marketing-strategy.md), [product context](../.claude/product-marketing-context.md).

### Implementation status

| Story | Website status | Remaining integration/operations |
|---|---|---|
| US-001 | Web provider, appointment and consent contract inspected and documented | Confirm real recipient IDs, authenticated use and backend review events |
| US-002 | Nine sourced physical locations; separate connection/ownership/credential fields | Expand organization/remote-provider model when that inventory is introduced |
| US-003 | Validated stable-ID batch imports, duplicate checks, region shards and correction runbook | Named editor, broader sourced coverage and ongoing review cadence |
| US-004–005 | Clustered map/list, filters, area search, Back, shareable filter URLs and failures implemented | Production network monitoring |
| US-006 | Sourced public profiles and explicit status/contact actions implemented | Actual connected profile verification |
| US-007 | Web handoff adapter, expiry checks and retained original-tab recipient | Production origin/mapping; seamless login return needs a product change |
| US-008 | Unconnected profiles and account-free contact/directions implemented | — |
| US-009 | Listing/correction form and receipt-aware delivery adapter implemented | HubSpot IDs, live receipt and ownership review through official channels |
| US-010–011 | English static profiles/location pages, sitemap gates and both audience navigation implemented | Editorial approval as new locations grow |
| US-012 | Typed aggregate event integration seam and measurement contract implemented | Reporting sink, real grants/reviews, dashboard and baseline |

Initial result ordering is **alphabetical within filters**. Exact-distance and
relevance ranking are not claimed. The checklist below tracks the original
acceptance criteria, including the operational criteria that need real accounts.

## 1. Overview

Build a Google Maps-style discovery experience for longevity clinics, biohacking studios, diagnostic/recovery providers and eligible practitioners. People should be able to search a place or service, explore pins and a synchronized results list, compare relevant profile facts, and take the next useful action.

For xHeal-connected clinics, that action includes **“Share your health picture.”** It opens the existing member-to-clinic consent flow with the intended clinic preserved. For researched/unconnected listings, useful actions are website, directions and contact, with an optional route to request a connection.

### Confirmed owner requirements

1. Broad map coverage: “all longevity clinics and biohackers,” with a familiar Google Maps-style interaction model.
2. Include both researched/unconnected and connected listings, visibly distinguished.
3. Member-to-clinic consent-based sharing **already works** in the actual product. Integrate with it; do not design a replacement system.
4. English-only website. London, Bulgaria, Germany, Switzerland and Spain are priority research markets, with broader discovery coverage allowed as data becomes available.

The coverage ambition is broad. Public copy should describe the actual catalogue and its update date rather than claiming exhaustive coverage before it exists. Map breadth, factual accuracy, connected participation and SEO indexation are managed independently.

## 2. Goals

- Let a visitor find relevant providers by place and service without signing up.
- Make listed versus connected status understandable before a visitor attempts sharing.
- Carry the selected connected clinic into the working sharing flow without asking the member to find it again.
- Turn selected high-quality public profiles and city pages into useful search/answer-engine entry points.
- Give providers a way to claim, correct and connect a profile, improving coverage over time.

**Positioning:** “Find the right place for your next health conversation. Bring your health picture with you.”

**Literal search-facing description:** “Explore longevity clinics and biohacking providers. Compare locations and services, and share your health picture with xHeal-connected clinics.”

## 3. User stories and acceptance criteria

UI stories require browser verification with this harness's Playwright tools. In a harness where it is installed, this is **“Verify in browser using dev-browser skill.”** Each implemented story must pass the relevant typecheck/lint and existing boundary checks.

### US-001 — Confirm the existing sharing integration contract

**As a developer,** I need the actual clinic-recipient and consent-entry contract so the map routes into working product behavior.

- [x] Document stable provider/workspace/location identifiers and how they resolve to an authorized recipient.
- [x] Document whether sharing is clinic-level, appointment-level, or requires selecting/creating an appointment.
- [x] Document app/universal-link/web entry, authentication, return path, expiration, cancellation and unavailable-recipient behavior.
- [ ] Confirm which delivery/review events the existing backend can emit; do not invent “received” or “read” statuses.
- [ ] Verify the contract using designated sample accounts/data in the existing product environment.
- [x] No health records, access tokens or member identifiers are placed in public listing URLs or map datasets.

### US-002 — Store eligible provider and location records

**As an editor,** I need structured, sourced listings so unlike provider types are not presented as interchangeable clinics.

- [ ] One organization/practitioner can have multiple separately addressable physical locations.
- [x] Required published fields: stable ID, name, entity type, place, coordinates where applicable, official source, verification timestamp and available next action.
- [ ] Store research/ownership/connection/credential states separately, with evidence and timestamps.
- [x] Unknown prices, hours, credentials or services display as unknown rather than inferred facts.
- [ ] Telehealth-only providers are explicitly remote; they do not receive fake street-location pins.
- [ ] Eligible public professional/practitioner profiles use their published business address or chosen service area. Individual community profiles, if included, are opt-in; no private home-location scraping.
- [ ] Duplicate records merge without breaking the surviving profile URL.

### US-003 — Import and maintain broad discovery coverage

**As an editor,** I want repeatable imports and correction tools so map quality can improve without manually rebuilding every pin.

- [ ] Begin with official/provider-submitted data and sources whose storage/display terms support the directory.
- [ ] Every import records source, fetched date, external ID and normalized entity type.
- [ ] Match on normalized name, domain, location and source ID; queue ambiguous duplicates for review.
- [ ] Keep unrelated general practices out of clinical longevity categories unless sources support the category.
- [ ] Provider corrections, closures and connection changes can be reflected without bulk regeneration of unrelated pages.
- [x] Imports can cover multiple regions; absence of connected clinics does not exclude researched listings from discovery.

### US-004 — Explore a map with a synchronized list

**As a visitor,** I want to pan and zoom a map and see corresponding results so discovery feels familiar.

- [x] `/clinics` provides a place/service search, map, result list and visible result count.
- [x] Cluster pins at low zoom; choosing a cluster zooms into its members.
- [x] Pin selection highlights its list card; list selection opens the same provider preview.
- [x] After panning, an explicit “Search this area” control refreshes results; moving the map does not unexpectedly reset a selected profile.
- [x] Clearly distinguish “results in this area” from total catalogue count and connected count.
- [x] Location permission is requested only when “Use my location” is chosen; city search works without permission.
- [x] Keyboard users can complete discovery from the list; there is an equivalent useful list when the map fails.
- [x] Browser verification at 320, 390, 768, 1024 and 1440px.

### US-005 — Filter and share a useful search

**As a visitor,** I want to narrow results by meaningful attributes without losing my place.

- [x] Initial filters: provider type, supported service category, place, and optional “xHeal-connected.”
- [x] Default is all eligible listings, including unconnected providers.
- [x] Languages, price range and opening hours appear as filters only where reliable data exists.
- [x] Search/filter/selected-location state survives Back and shared URLs; free-text health descriptions are not put into URLs.
- [x] Zero results explain the filters and offer clear/reset/widen-area actions.
- [ ] Result ordering is explained: query relevance and location/distance where available. Connection is a visible filter/status, not an undisclosed quality ranking.
- [x] Browser verification covers filtering, zero results, Back and selection persistence.

### US-006 — Understand a provider profile

**As a visitor,** I need reliable facts and clear status to decide whether a provider is relevant.

- [x] Profile includes name/type, location, sourced services, official contact links, available price/intake facts, update date and connection state.
- [x] “Listed” does not imply a partnership, clinical endorsement or confirmed ownership.
- [ ] “Profile confirmed” identifies a completed ownership/identity check.
- [ ] “xHeal-connected” means the mapped recipient can accept sharing through xHeal.
- [x] Any “Credentials checked” label names the specific credential, source and check date; connection alone never sets it.
- [x] Actual ratings/reviews require an attributed source and display permission; there are no default decorative five-star ratings.
- [x] A “Suggest a correction” action preserves the listing ID.
- [ ] Browser verification checks both connected and unconnected profiles.

### US-007 — Share with a connected clinic

**As an xHeal member,** I want the selected clinic carried into the existing consent flow.

- [ ] Only an operationally connected, eligible recipient shows “Share your health picture.”
- [ ] The existing flow shows recipient identity and applicable appointment/context selection before confirmation.
- [ ] Sign-in/install/return paths preserve intended provider selection without placing health data or bearer access in public URLs.
- [ ] Cancelling consent grants no access; duplicate submissions do not create duplicate grants.
- [ ] Unavailable or disconnected recipients produce an explicit recoverable state, with profile/contact access retained.
- [x] Status text reflects actual backend acknowledgment. A clicked link is not a successful share; a successful share is not a confirmed appointment or read.
- [ ] Browser and actual-device verification cover signed-in, signed-out, app-installed and app-unavailable paths.

### US-008 — Use an unconnected listing

**As a visitor,** I still want directions, contact and accurate service information even when a clinic is not connected.

- [x] The profile states “Not connected to xHeal yet.”
- [x] Website/contact/directions work without an account or lead form.
- [ ] Optional “Request a connection” records interest only after clear purpose and consent; it sends no member health picture.
- [x] Share controls are not rendered as working for unconnected providers.
- [x] Browser verification includes an unconnected listing and zero connected results nearby.

### US-009 — Claim or correct a listing

**As a provider,** I want to maintain my public profile and request connection to xHeal.

- [ ] Claim flow identifies the listing and verifies control through an established official channel.
- [x] Ownership confirmation cannot silently enable clinical credentials or health-data access.
- [ ] Corrections show accepted/pending states; an unacknowledged request does not show success.
- [ ] Connection setup follows the existing provider onboarding contract from US-001.
- [ ] An editor can suspend a bad/closed/duplicate listing and preserve appropriate redirects.
- [x] Browser verification covers successful receipt, validation error and retry (intercepted test destinations; live receipt pending).

### US-010 — Publish useful search landing pages

**As a search visitor,** I want useful city/profile information even when the interactive map has not loaded.

- [x] Indexable pages render their core provider list and facts in HTML, with normal crawlable links.
- [x] Unique title, description, self-canonical, H1, relevant breadcrumb and accurate structured data per indexable page.
- [x] Full catalogue data is not imported into a client component; keep existing client-boundary validation intact.
- [x] Map bounds, filters, sorts and map/list variations do not generate an unbounded indexable URL set.
- [x] Curated city/category pages enter sitemaps only after meeting the editorial usefulness gate below.
- [x] Sparse pages remain useful in map discovery but are excluded from the indexable landing-page set until ready.
- [x] Unknown profiles return a real 404; closed/moved profiles follow documented keep/redirect/remove rules.
- [x] Browser verification with JavaScript disabled demonstrates the core listing content.

### US-011 — Add the map to xHeal's site flow

**As a visitor,** I want to find the map from either audience experience.

- [x] Add a clear “Find clinics”/“Explore the map” entry, keeping the consumer and professional primary CTAs legible at tablet widths.
- [x] Link the map contextually from `/specialist-ready-reports`, the consumer appointment-sharing example and the professional connection section.
- [x] Add “List or connect your practice” from relevant professional/map surfaces.
- [x] Map pages prioritize discovery; browsing does not require app download.
- [x] Light map/list styling uses the existing type, spacing, borders and indigo accent. Connected profile actions are prominent but do not imply that all pins are connected.
- [x] Browser verification covers desktop nav, mobile nav, map/list toggle and return navigation.

### US-012 — Measure discovery and real handoffs

**As the product owner,** I need to distinguish browsing, sharing and provider review.

- [ ] Measure aggregate discovery → profile → useful next action, including unconnected listings.
- [ ] Use existing backend events for consent/share completion and provider access where available.
- [ ] Deduplicate repeated events and exclude internal/sample runs.
- [x] No raw health text, precise member position, patient data or consent tokens in marketing analytics.
- [x] Document measurement changes before changing the site's current tracking posture or privacy wording.
- [ ] Dashboard distinguishes map coverage, connected availability, grants and verified recipient reviews.

## 4. Functional requirements

- **FR-1:** Support country/city/area/service discovery and synchronized clustered map/list results.
- **FR-2:** Allow relevant unconnected listings and a connected-only filter from launch.
- **FR-3:** Maintain a stable provider identity separately from business locations and credential evidence.
- **FR-4:** Use existing sharing/consent services as the authority for recipient availability and authorization.
- **FR-5:** Keep member health context outside public/static directory data and search indexing.
- **FR-6:** Preserve useful behavior without location permission, map loading or client-side JavaScript.
- **FR-7:** Preserve route/filter state without exposing sensitive query content.
- **FR-8:** Provide provider claim/correction and editorial closure/merge workflows.
- **FR-9:** Publish quality-controlled English city/profile pages with explicit connection facts.
- **FR-10:** Optimize initial map load separately from the current site's Three.js product visuals.

## 5. Initial release boundaries

The first release delivers discovery, sourced profiles, connection labels, existing sharing handoff and claim/correction receipt. Appointment booking, payments, public star reviews, clinical recommendation engines and a private-member social-location map are separate product decisions. Do not rebuild the existing sharing system inside this static marketing repository.

## 6. Design and information architecture

### Desktop

Below the site header: search/filter toolbar, roughly 380–420px results rail and a flexible map. A selected listing opens a compact preview with the essential facts and appropriate CTA; full details have a shareable route. Keep results visible while comparing pins.

### Mobile

Search stays accessible; map/list toggle and a draggable or expandable result sheet provide the same content. Do not rely on hover. Selecting a result must not trap scrolling or hide the back/close action. Use accessible DOM list items in addition to canvas pins.

### Proposed routes

| Route | Intent |
|---|---|
| `/clinics` | Global discovery hub with map/list |
| `/clinics/united-kingdom` | Curated country discovery when useful |
| `/clinics/united-kingdom/london` | One canonical city page for longevity/biohacking discovery |
| `/clinics/providers/{stable-slug}` | Canonical provider/location profile; linked from every relevant list |
| `/clinics/connected` | Explanation and filterable connected-provider discovery; index only when useful |
| `/clinics/methodology` | Listing scope, data sources, status meanings, update process |
| `/clinics/submit` | Provider submission/claim entry |

Use a route registry to prevent country/provider collisions. Do not create separate singular/plural keyword pages. A map pin opens the same canonical profile used by search and lists. Handle renamed provider slugs with permanent redirects.

### City/profile search templates

- City title: **“Longevity Clinics & Biohacking in London | xHeal”**.
- City opening: state actual area coverage and category mix, then show the list. Include current connected count only when sourced.
- Profile title: **“{Provider} — {Type} in {City} | xHeal”**.
- Profile answers: what it provides, where it is, how to contact it, whether it accepts xHeal sharing, and when those facts were checked.
- Each profile can carry the applicable `MedicalClinic`, other `LocalBusiness` subtype or professional entity—not every wellness/biohacking listing is a `MedicalClinic`.
- City pages can carry `CollectionPage`/`ItemList` plus breadcrumbs; schema describes visible, sourced facts and does not claim outcomes.

**Proposed editorial indexation gate, not a Google rule:** a city page should normally have at least three relevant, sourced listings, meaningful category comparison, current next actions and a locally useful introduction/FAQ. A smaller exceptional page can be approved if it uniquely answers the need. Broad map visibility does not depend on this SEO gate, nor on having connected clinics.

## 7. Technical considerations

- The website is a Next.js static export on S3/CloudFront. Render curated landing pages at build time; dynamic search, claims and sharing require the existing backend or an explicitly added API origin/behavior.
- Recommended map renderer: MapLibre with a licensed tile/geocoding service, behind a small adapter. “Google Maps-style” describes the interaction. If Google Maps/Places is selected instead, confirm storage/display terms before making its results the permanent xHeal catalogue.
- Prefer bbox/zoom-based public search or region-sharded static discovery data for an early release; do not send the entire global provider dataset to every browser.
- Shared model: provider, location, sources, services, verification evidence and existing workspace ID. The private authoritative connection state belongs to the operational backend; public availability is a deliberately exposed subset.
- Lazy-load the map runtime after initial HTML/list content; route-level dynamic loading must also account for Next link prefetch. The present homepage audit already shows cross-audience preload leakage.
- Proposed performance target: core list/search usable before map initialization; no provider 3D models on map pages; CLS <0.1; aim for mobile LCP ≤2.5s and INP ≤200ms once field data exists. Validate with production-equivalent compression/cache and cold-device lab checks before interpreting scores.
- Schema and sitemap changes should use current English-only routing helpers. Filters should not create crawl traps; don't robots-block a URL whose `noindex` must be read.

## 8. Rollout and dependencies

1. **Contract and catalogue model:** US-001/002. Identify actual sharing entry and listing eligibility; choose map/data vendor.
2. **Discovery vertical slice:** US-003/004/006/008. Search and map real researched and connected listings; broad geography supported from the start.
3. **Complete map-to-product handoff:** US-005/007/009. Carry clinic context through the existing flow; record acknowledged provider/claim requests.
4. **Search entry points and site integration:** US-010/011. Publish quality-ready city/profile pages and add contextual navigation.
5. **Operational growth:** US-012. Expand import coverage and refresh cadence; recruit connected providers based on observed discovery demand and owner relationships.

London is the strongest tested English UK/EU keyword candidate, not an empty market. Sofia and other cities can be valuable for relationships and coverage even when English keyword tools return little or no data. Index useful pages on their merits; don't manufacture country×city×service combinations to fill the map.

## 9. Success metrics

**Discovery metrics:** qualified profiles per covered region; data freshness; searches finding relevant results; profile-to-useful-action rate; correction/closure rate; time to first relevant profile.

**Connection metrics:** active receiving providers; connected-filter result availability; attempted versus accepted grants; grant failures; actual provider access/review where observable; repeat use by members and practices.

**Proposed north star:** monthly member health pictures actually reviewed by connected providers. Confirmed context-enabled visits are a later stronger outcome if attendance/use can be measured. Do not count successful consent grants as visits.

**Initial usability acceptance target:** in a small observed evaluation, at least 8 of 10 participants find a relevant provider and correctly explain listed versus connected status without help. This is a proposed evaluation target, not existing evidence or a conversion forecast.

**SEO/AEO:** Search Console indexation/clicks for approved page groups; branded/non-branded queries separately; server referrals and a fixed prompt/query sample for citations. Neither number of pins nor an automated SEO score is the business success metric.

## 10. Open decisions

1. Exact public definition of “biohackers”; recommended initial entities are businesses, practitioners and explicitly opt-in public professional profiles.
2. Existing API/universal-link contract, supported storefronts and recipient/appointment semantics.
3. Actual source inventory and available rights for geocoding, photos, hours and reviews.
4. Map vendor, catalogue owner and correction/refresh service level.
5. Paid placements or provider fees, if any; any future commercial placement must be visibly distinct from factual relevance and connection state.

These decisions refine implementation; they do not change the confirmed broad-map goal, mixed listing scope or existing sharing capability.
