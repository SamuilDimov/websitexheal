# Provider guide journey

> **Removed from the website on 2 November 2026.** The provider guides are moving
> into the provider web app. Their routes, data (`src/data/provider-guides.ts`)
> and tests were deleted; restore them from commit `aa0ba45` when migrating.
> `/professionals/guides/*` now redirects to `/professionals`. The screenshots in
> `public/images/guides/provider/` remain because the full provider site's
> feature pages use them. The notes below are historical.

## Final route and review

Latest route correction: the canonical provider collection is now `/professionals/guides`, matching the existing `/professionals` route and public `/guides` naming. Earlier singular-route notes below are historical. The collection remains unlisted and noindex, with no audience query parameter.

The final requested provider route is `/professional/guide` (singular). Public consumer guides stay at `/guides`. Guide URLs strip the legacy `audience` query parameter while retaining other parameters and anchors. The provider collection remains unlinked from the website, excluded from the sitemap and marked noindex. The user authorised committing and pushing this revision for PR review; earlier local-only notes below are historical.

## Current scope correction

The user requested a standalone, unlisted client resource at `/professional/guides`. There are no guide-audience switches or inbound website links, and the consumer guide pages, professionals page, footer and sitemap are restored to their prior behaviour. All new guide pages are `noindex, nofollow` and omitted from the sitemap. This is not an authentication gate; direct URLs remain accessible on the static website. These corrections are local only; do not push without explicit permission. Earlier implementation and verification notes below describe the superseded public-linked version.

## Staging screenshots

Expanded coverage: 18 of 22 guides now have one screenshot each, using 16 distinct WebP assets. Additional captures cover Locations, Team, General settings, Library, the unsaved note-template editor, Vitals, Routine, the collapsed account-connection menu, Files, patient session history and the empty AI composer. The workspace image is also used for welcome and analytics orientation. All captures were inspected; no records or settings were saved. Library visibility is explicitly described as personal where the UI says “Only you can see these”.

Screenshot gaps: create-workspace and join-practice need appropriate onboarding/invitation states; booking-link controls were not exposed in this demo workspace; Monitoring reports that it is unavailable. These four guides remain text-only rather than illustrating unrelated screens. The collapsed connection-menu capture shows only account-link state, not the contradictory expanded sharing panel described below.

Captured with Playwriter on 23 October 2026 from `https://provider-staging.xheal.ai`, using the documented fictional Avelune showcase account (Eleanor Voss) and fictional patient Olivia Bennett. No patient, session, form or sharing settings were saved or changed. The empty new-patient dialog was cancelled. Screenshots exclude browser chrome, authentication and the Playwriter toolbar; crops preserve the actual UI. WebP assets total approximately 250 KB.

| Asset | Guide | Purpose |
| --- | --- | --- |
| `workspace.webp` | Workspace navigation | Rail and Analytics orientation |
| `new-patient.webp` | Clinic-managed patient | Name, identifier and optional contact fields |
| `sharing.webp` | Sharing and access | Actual shield tooltip with categories/date scope |
| `patient-overview.webp` | Pre-visit review | Classic layout, tabs, measures and visit context |
| `forms.webp` | Forms and messaging | Forms filter, search and publication statuses |

Assets live under `public/images/guides/provider/`. Each is placed after its relevant step with descriptive alt text, a caption identifying staging/demo data and capture date, and a direct full-size image link. The clinic connection panel was deliberately not captured: it reported “Not shared” while the same demo patient's health-view tooltip reported “All xHeal data, any time.” The screenshots do not imply that inconsistency was resolved. Staging also emitted several 404 resource messages during client navigation; capture was limited to rendered, inspected UI.

## Plan and scope

Build `/providers/guides` and category/article routes using the consumer guide reading patterns. Publish English, matching the site's enabled locales. Provide three role-based starting points, a six-step first-patient journey, the clinic-managed/connected-patient fork, and eight topic groups. Articles carry prerequisites, audience, patient context, steps, outcomes and troubleshooting. Keep guide navigation within its audience; link both collections and the professionals page. Include provider-specific metadata, structured data and sitemap entries.

Implementation is isolated on `feat/provider-guides` in `xheal-website-provider-guides`, based on website commit `fd1ff4f`. Install dependencies and produce build output in this worktree; use port 4187 and a dedicated Playwriter session/tab for verification.

## Source review — 23 October 2026

Provider source was inspected in `xheal/xheal-v2`, including GitHub `dev` at `fe87e825f2d8456c8a5e4bb2a9865237da88eeb2`; the local checkout was behind. Source presence is not production deployment verification.

- `packages/provider-web/src/App.tsx`, `shell/ProviderShell.tsx`: route and navigation inventory.
- `features/onboarding/OnboardingRoute.tsx`, `progress.ts`: create/join paths; plan selection is mocked, not proof of billing.
- `features/clients/ManagedPatient.tsx`: no-account clinic records, Details/Sessions/Files, PDF-only attachments up to 10 MB, retry without duplicating patients.
- `features/clients/PatientConnection.tsx`: invitation, email/staff-assisted QR/link, identity approval, linking and sharing distinction.
- `features/clients/shareScope.tsx`: six categories, Shared/Partial/Private states and date windows.
- `features/clients/recordLayout.ts`: Classic default, optional Health-first, browser-local preference.
- `features/clients/ClientDetailRoute.tsx`: clinical/lifestyle/history sections and role-specific record rendering.
- `features/settings/MonitoringSettings.tsx`: persisted rule and reference-range editors.
- `features/sessions/scribeEngine.ts`: scripted demo, no microphone capture.

Merged feature PRs reviewed: #1282 onboarding/team invitations; #1264 scoped sharing; #1271 templates/note sharing; #1255 booking links; #1305 dated programmes; #1309 lifestyle; #1324 patient overview; #1347 clinic-managed patients; #1356 branded team invitations. Existing in-app Guidance contains older appointment-centric wording; the new guides use the current account-linking and scoped-sharing source instead.

## Upcoming content dependencies

| PR | State during review | Editorial action |
| --- | --- | --- |
| #1358 browser-local speech | Open; final verification pending; note generation explicitly mocked | Add transcription/dictation instructions only after release and browser verification. Do not imply generated notes are ready. |
| #1294 NexHealth/GoHighLevel | Draft; integrations off by default; live OAuth/import validation outstanding | Add vendor guides when enabled. Explain manual one-way import, no automatic sync/write-back, and historical/source records versus native bookings. |
| #1342 extraction coverage | Draft with unresolved real-input blockers | Recheck document processing and troubleshooting after release; do not promise extraction accuracy. |
| #1349 coordinated routines | Draft; feature flag off by default | Keep current guides on existing dated provider programmes; revisit new shared-profile/generation flows when released. |

## Verification plan

1. Validate content graph: unique URLs, valid prerequisites and journey targets, populated categories, no cycles.
2. Run lint, source validators, existing unit tests and production static build.
3. Validate exported provider pages, canonical URLs, provider structured data, sitemap and local links.
4. Use Playwriter in a dedicated tab against the exported site: landing, starter cards, prerequisites, next journey step, sidebar, consumer switch, professionals entry point, mobile navigation and desktop/mobile layout. Inspect browser logs after each action.
5. Fix findings, rerun affected checks, then verify the changed behaviour in the browser again.

No deployment or provider-app modification is part of this work. Before publishing, compare procedural instructions with the intended deployed provider release and capture release-specific screenshots if desired.

## Implementation and verification results

Implemented 22 articles across eight topics, plus the landing page and six-step starter journey. Shared guide components accept a base path; consumer defaults remain supported. Dedicated provider URLs select the practice audience, both audience switches cross guide collections, and the practice footer and professionals page lead into the new collection.

Checks completed on 23 October 2026:

- `npm run lint`: passed on final source.
- `npm run validate:source`: passed (SEO, client boundaries, secret checks).
- `env PATH=/opt/homebrew/opt/node@22/bin:$PATH npm run test:unit`: 15 passed, including content graph and audience routing. Initial Node 20 invocation could not run the repository's existing strip-types command; Node 22 resolved it.
- `npm run build` with Node 22: passed, including TypeScript and static generation; 22 provider articles plus landing exported.
- `npm run validate:export`: passed, 126 HTML files. Existing unused-image warnings remain.
- `tests/provider-guides.spec.ts`: all three checks passed in Chromium and all three in WebKit. Coverage includes every provider route, canonical, sitemap membership, provider-specific structured data, internal guide links, unknown-route 404, starter navigation, audience switch and mobile sidebar.
- `tests/navigation.spec.ts`: eight existing Chromium tests passed on the first run; the ninth expected the old practice footer destination (`/guides?audience=practices`). Updated that assertion to `/providers/guides`; targeted rerun passed. No product failure was waived.
- Playwriter session 4, dedicated Chrome tab: desktop landing and article review, first-patient card, next journey step, mobile sidebar expansion and article navigation with close state, consumer switch and return, professionals-page guide CTA. Logs inspected after interactions; no application exceptions observed. Non-blocking asset-preload and browser-extension warnings appeared. The extension toolbar intercepted header clicks after resizing; the professionals guide CTA was verified after direct navigation.
- Visual review caught unsupported icon aliases; changed them to the existing `storefront` and `groups` icons, rebuilt and inspected fresh screenshots at desktop 1440×1000 and mobile 390×844.
- Screenshots: `.local/provider-guides/desktop.png` and `.local/provider-guides/mobile.png` (local artifacts, not committed).
- WebKit was installed separately for this task. Its files initially fell within ESLint's traversal of `.local`; moved the task-owned browser cache to `/Users/nnk/.local/opencode-v2/tmp/opencode/xheal-provider-guides-browsers`, then reran normal lint successfully. Future isolated WebKit runs can set `PLAYWRIGHT_BROWSERS_PATH` to that directory.
- Original website checkout verified unchanged: `main`, with only the pre-existing untracked `.next-trust-check/`.

Preview: `http://127.0.0.1:4187/providers/guides`, served from this worktree's production export. Automated browser tests use `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4187` so they do not start or reuse another development server.
