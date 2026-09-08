# Audit implementation follow-up

Work on `tg/v3`, September 2026. This follows the original audit; its baseline
research and Lighthouse reports remain separate from the implementation checks.

Historical snapshot. The subsequent implementation on
`feat/website-audit-refinements` is documented in
[September 9 refinement notes](../2026-09-09/implementation.md); that pass supersedes
the earlier copy, mobile CTA placement and some of the remaining archive issues.

## Implemented

- **Conversions:** shared newsletter, professional and clinic form adapter for
  HubSpot or custom JSON endpoints. Consent, duplicate-submit guard, receipt
  parsing, retained values, 15-second timeout and retry. Unconfigured forms
  explicitly open a draft; no website-receipt claim. No-JS visitors get an email
  action rather than a GET form that exposes their details in query strings.
- **Messaging/proof:** literal records/wearables/notes explanation, an
  illustrative appointment-preparation example, contextual sharing section,
  attributed founder/team stories and a source gate for testimonials. Removed
  general alpha-accuracy proof, unsubstantiated prediction windows, absolute
  device-only/ephemeral-storage language and the unsupported six-domain formula.
  Corrected WHOOP's AI-question capability using official sources; unsourced
  feature tables now use a task-based comparison guide.
- **Data/sharing clarity:** `/how-we-handle-data`, contextual links and precise
  distinctions between public discovery, app appointment consent, live access
  and exported copies. The privacy notice now reflects optional coarse-location
  processing, third-party map requests and actual website form behavior.
- **SEO/AEO:** linked Organization/WebSite/application identities, safe JSON-LD,
  BlogPosting/breadcrumbs, task-oriented feature metadata, revised `llms.txt`,
  provider schemas and curated location indexation. Sparse location and utility
  pages stay browsable but out of the indexable sitemap. Source checks follow
  enabled English routing rather than requiring retained Bulgarian draft parity.
- **Loading:** 40 images have real static WebP variants. Hero posters are in HTML
  with high fetch priority. 3D is viewport/idle-gated on eligible desktop devices;
  mobile, reduced-motion and save-data visitors retain posters. Removed device
  model preloads and disabled cross-audience/footer prefetch. Blog covers and
  feature imagery use responsive sources.
- **Directory:** nine sourced locations across five countries, a clustered real
  MapLibre/OpenFreeMap map, country/service/type/search filters, selected previews,
  explicit area search, coarse optional geolocation, URL-backed filters, Back,
  mobile map/list switching and usable load/error/empty/no-JS states. Added
  provider, location, methodology, connected and claim/correction pages.
- **Maintenance:** stable-ID reviewed-batch imports, source/date/type/coordinate
  validation, duplicate checks, public country shards, separate expiring provider
  mappings and documented closure/merge handling. MapLibre native workers are
  served through versioned static URLs with correct JavaScript MIME and license.
- **Measurement:** typed local events for discovery/profile/actions and accepted
  leads. No analytics network sink has been enabled; website clicks do not count
  as grants, receipt of health context, provider reviews or appointments.

## External dependencies

1. **HubSpot:** owner-selected delivery path needs portal ID, three form IDs and
   newsletter subscription-type settings, then actual contact/activity/inbox
   verification. Intercepted browser tests establish UI behavior, not live receipt.
2. **Connected sharing:** actual HTTPS consumer web-app origin and a confirmed
   provider-to-listing mapping. The inspected web route is
   `/marketplace/:providerId`; appointment booking carries `shareData`, and the
   backend checks latest-appointment consent. No seed UUID is treated as a live
   connection. The existing login drops its intended route; the website retains
   the original profile in a separate tab for an explicit reopen after sign-in.
   Seamless login return needs a product-side change and designated-account tests.
3. **Catalogue operations:** broader official-source coverage, an editorial owner,
   maintenance cadence and final practitioner/opt-in community eligibility. The
   nine-location start is clearly labeled incomplete, and all nine are currently
   unconnected. Remote-only entities need model/UX expansion before import.
4. **Owner facts:** definitive indicator formulas, entitlements/storefronts,
   professional pricing, AI-provider retention and quantitative outcome evidence.
   Existing historical editorial stories and the broader guide archive still need
   product/medical review for those factual details; this is not a new validation
   claim for the app.
5. **First-party measurement:** reporting platform, baseline and authoritative
   grant/review events remain to be connected. Default map tiles are OpenFreeMap;
   another licensed style can be configured at build time.

## Verification

The follow-up checks passed:

| Check | Result |
|---|---|
| ESLint / source validations | Pass; English metadata, 41 client boundaries, secret scan |
| Unit / import tests | 10 passed; identity/expiry, receipt parsing, reviewed imports, invalid-batch preservation and shard retirement |
| Infrastructure tests | 20 passed |
| Next production build | 105 generated pages |
| Static export validation | 103 HTML files; retained unused images produce an informational warning |
| Production routing/content validation | 89 sitemap URLs, 118 internal targets |
| Chromium / WebKit site suite | 58 passed |
| Configured-form browser suite | 6 passed with intercepted destinations |
| No-JavaScript sitemap crawl | 89 pages; no metadata, H1, canonical, alt, JSON-LD or main-content inlink failures |
| Live map-service check | Real tiles/glyphs, two initial clusters, London area search and Holosophy pin/list selection passed in both browsers |
| Visual checks | Both desktop 3D heroes ready; mobile/no-JS posters visible; mobile WebKit map; no overflow or page errors in captured views |
| Whitespace validation | `git diff --check` passed |

The real-map check caught and fixed the native Safari select height and an
unwanted zoom-out on “Search this area”. Profile-preview keyboard focus and
mobile map/list states are covered by the site suite. No-JS and failed-device
downloads retain meaningful content and actions.

See [form delivery](../../form-delivery.md),
[map implementation](../../clinic-map-implementation.md) and
[measurement contract](../../marketing-measurement.md) for reproducible commands
and remaining environment-specific verification.

## Mobile loading: before and after

Same Lighthouse **13.4.1**, Chrome **149**, simulated-mobile defaults, three
categories and the same **uncompressed local static preview**. Each cell shows
the original baseline → final follow-up. These are individual local lab runs,
not deployed Core Web Vitals or conversion measurements.

| Page | Performance | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|
| `/` | 37 → **75** | 14.1s → **7.0s** | 3,150ms → **10ms** | 0 → **0** | 4,443 → **1,178 KiB** |
| `/professionals` | 54 → **78** | 18.1s → **5.8s** | 750ms → **0ms** | 0 → **0** | 3,289 → **987 KiB** |
| `/blog/the-doctor-visit-cheat-sheet` | 68 → **78** | 16.3s → **5.9s** | 150ms → **0ms** | 0.051 → **0** | 4,334 → **984 KiB** |

Transfer dropped approximately **73%, 70% and 77%**, respectively. All three
final runs scored **100 accessibility / 100 SEO**, with **zero GLB requests** and
no Lighthouse runtime errors. The first follow-up exposed small-text contrast
failures in sharing-card step numbers and article metadata. Darkening the light
tertiary text token and removing opacity from the update date resolved them.
The uncompressed simulated LCP remains above the 2.5-second good threshold;
verify real compressed CloudFront delivery and field data after deployment.

Reports: `raw/final-home-mobile-lighthouse.json`,
`raw/final-professionals-mobile-lighthouse.json`,
`raw/final-article-mobile-lighthouse.json`. Original baseline reports were
preserved. `raw/implementation-*-mobile-lighthouse.json` retains the first
follow-up before the contrast correction.

## Research accounting and handoff

The clinic-source phase added **21 completed calls / $0.3476** to the original
**58 calls / $1.9392**: **79 calls / $2.2868** overall. The two run ledgers retain
provider-reported billing envelopes; no cost was inferred from catalogue counts.

The changes remain local on `tg/v3`. Configuration and production-recipient
verification are documented in `.env.example`, `docs/form-delivery.md` and
`docs/clinic-map-implementation.md`; catalogue and broader indicator/entitlement
review are tracked in the PRD and product context.
