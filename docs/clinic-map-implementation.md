# Clinic map implementation

Implemented on `tg/v3`, September 2026. The initial catalogue contains **nine
researched locations in five countries**. The product supports mixed connection
states; the initial production mapping is empty pending confirmed recipients.

## Website architecture

- `/clinics`: search, country/type/service filters, connected filter, clustered
  MapLibre map, synchronized previews and list, explicit area search, optional
  coarse geolocation, retry states, shared filter URLs and browser Back.
- `/clinics/providers/{slug}`: statically rendered source facts, services,
  contact, status, ownership/credential facts, corrections and sharing handoff.
- Country/city pages are generated for all covered places. Only the UK and
  London have editorial approval for indexation initially. Count >=3 is a
  prerequisite, not automatic approval. Extend `src/data/clinic-catalog.ts`
  and add locally useful editorial text before enabling another place.
- `/clinics/connected`, `/clinics/submit`, `/clinics/methodology` and
  `/how-we-handle-data` explain the next actions and their meanings.
- Client code imports no full provider catalogue. An initial maximum of 24
  summaries is rendered in HTML. Initial state restoration and interactions
  load applicable country shards with bounded concurrency; an unfiltered global
  view loads all country shards. Area filters skip non-overlapping country shards.
- Map runtime is route-scoped and dynamically loaded. Mobile starts with the
  list; desktop uses both. Map pages suppress the 3D download closing.
- Type and service options show counts once applicable shards have loaded;
  unavailable options are disabled except a currently selected value. Empty
  results offer recovery without discarding all context, including removing
  the connected filter or area boundary. Connection is not a quality rank.
- UK editorial content describes scope, visit types and travel/follow-up
  questions. London has a sourced comparison of types, services and addresses.

## Catalogue maintenance

`src/data/clinics.json` is the source of truth for public listing facts.
`src/data/clinic-connections.json` contains separately reviewed operational IDs.
Source evidence is in `docs/clinic-sources/`. Times in the data are UTC.

```sh
npm run clinics:generate
# Merge a reviewed batch of records with the same schema, keyed by stable ID:
node scripts/generate-clinic-data.mjs path/to/reviewed-batch.json
```

Imports validate all records before writing. Missing sources, bad coordinates,
invalid/reserved routes, conflicting IDs/slugs and duplicate domain/address or
name/location combinations fail with a specific message. Ambiguous near-matches
still need editor review. Imports never infer connection or credential status;
credential entries require an explicit name, source and review date. Connections
are rejected in listing facts and must use the separate mapping file.
Generated files under `public/data/clinics/` are regenerated before every build;
retired country shards are removed. A malformed batch does not overwrite the
catalogue. Keep one stable listing ID per location; multiple locations can map
to the same actual provider ID where the product supports that relationship.

For corrections, update the record, its source and check date. For closure,
remove the location from discovery and its connection entry. An absent profile
returns 404. For a merge or moved profile, add the old public path and its legacy
`/en`/`/bg` forms to `HISTORICAL_REDIRECTS` in
`infra/aws/cloudfront/url-router.js`, then add an infrastructure redirect test.
The static preview uses the same router. Preserve the surviving stable URL.

The initial geocoder resolved some addresses to a building occupied by another
business, which is address evidence, not business-identity verification. Blue
Longevity and Clinique La Prairie are labeled street-level because unit/suffix
matching was incomplete. No directory photos, reviews or ratings are copied.
Research-only source files for SHA and Lanserhof are not published as listings.

## Actual existing sharing contract

Read-only inspection of the neighboring `xheal-v2` repository established:

1. `packages/web/src/App.tsx`: `/marketplace/:providerId` opens a provider.
2. `components/marketplace/ProviderDetailPage.tsx`: provider/service selection
   passes React Router location state into `/appointments`.
3. `components/appointments/AppointmentsPage.tsx`: booking uses `specialistId`,
   `serviceId`, `slotId`, optional reason and the `shareData` choice.
4. `packages/api/routes/crm.py`: health context is gated server-side by the
   client's latest appointment consent. Visible relationship/appointment data
   is distinct from permission to read health records.
5. `components/auth/ProtectedRoute.tsx` redirects signed-out visitors to login
   without preserving the requested route. The website therefore keeps the
   intended provider in the original tab and gives an explicit “after sign-in,
   return here and open this clinic again” path. Seamless signed-out return
   needs a product-side authentication change.
6. The inspected mobile deep-link handler had no corresponding marketplace
   route. No invented native URL or consent API is used here.

Set `NEXT_PUBLIC_XHEAL_APP_ORIGIN` to the actual HTTPS consumer web-app origin.
Add each confirmed public mapping by **listing ID**:

```json
{
  "existing-listing-id": {
    "providerId": "actual-provider-id-from-the-product",
    "checkedAt": "YYYY-MM-DDTHH:mm:ssZ",
    "validUntil": "YYYY-MM-DDTHH:mm:ssZ"
  }
}
```

Review windows must be no longer than 31 days. Expired mappings cease to offer
sharing; a missing/malformed app origin produces an unavailable-link state.
The authenticated app remains the availability and permission authority. The
local Holosophy seed is a **demo seed**, not evidence of a live connected clinic,
so its generated UUID has not been published.

The handoff action is “Continue in xHeal”; opening it does not grant sharing.
Availability is refreshed on focus, at expiry and on click. Website fixtures in
the isolated `test:forms` build exercise new-tab recipient identity, the manual
signed-out continuation, expired/unavailable states and click-time rejection.
See `tests/clinic-handoff.configured.spec.ts`. These tests intercept the fake app
origin and do not claim to verify a real appointment or consent grant.

Before activating a mapping, verify the actual provider in the intended app
environment, signed-in/signed-out navigation, service/slot selection, consent
cancellation and recipient access with designated test accounts. Website unit
tests cover URL identity/expiry and browser tests cover public flows; they do
not establish acceptance or review by a real clinic.

## Map service

Default: MapLibre GL with OpenFreeMap Positron. Override
`NEXT_PUBLIC_MAP_STYLE_URL` with another licensed style if required. This is a
public build-time URL, not a place for private credentials. Preserve the tile
provider's attribution and OpenStreetMap/ODbL notices. Country/service filtering
uses the owned catalogue; no paid runtime geocoding/search endpoint is needed.

`scripts/prepare-map-assets.mjs` copies the installed version's worker and shared
ES modules to an ignored, generated `public/vendor/maplibre/{version}/` directory
and preserves the BSD license. `setWorkerUrl` uses that explicit path because
the module-relative default does not survive Next bundling. Static preview and
AWS uploads serve `.mjs` as JavaScript. Browser checks exercise real workers
even when the tile style is intercepted for deterministic tests.

## Form delivery

See [form delivery configuration](form-delivery.md). All forms use the same
receipt-aware adapter. Claims are requests for review; submission alone does
not establish ownership, credentials or a connection.

## Measurement

The website dispatches typed `xheal:marketing` CustomEvents as an integration
seam. It adds no analytics SDK, cookie, persistent identifier or network sink.
The current no-tracking site policy remains accurate until a reporting
integration is configured. See [measurement contract](marketing-measurement.md).
