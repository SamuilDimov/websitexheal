# Provider Workspace feature pages

Ten pages under `/professionals/<slug>`, listed in the practice header's Features menu.
They are published only with `PROVIDER_SITE_MODE=full`; see [Provider site mode](provider-site-mode.md).

- Route: `src/app/[locale]/professionals/[feature]/page.full.tsx` (static params from the registry)
- Layout: `src/components/professionals/ProFeaturePage.tsx` — owns all markup; pages are data only
- Registry (menu names, icons, order): `src/data/pro-features/registry.ts`
- Content contract: `src/data/pro-features/types.ts`
- Content: one file per page, `src/data/pro-features/<slug>.ts`, default-exporting a `ProFeatureContent`

## Source rules

Every statement must be traceable to one of these product sources. Do not invent capabilities, numbers, integrations, customer quotes, testimonials, competitor comparisons, certifications, outcomes or release dates.

1. `src/messages/en.json` → the `Pro` namespace (the professionals page copy) and `ProDataTypes`
2. `src/data/provider-guides.ts` → provider web guides, reviewed against product source on 23 October 2026
3. `docs/provider-guides.md` → known gaps and screenshot caveats (read before describing a screen)
4. `src/data/llms-content.ts` → the public product summary ("not a clinical system of record")

When a guide describes a control as variable ("can differ by release, role and patient sharing"), say so or leave it out. Prefer "your practice can…" to absolute claims.

## Voice

- UK English (programme, utilisation, judgement, organise), matching the professionals page.
- Headings in sentence case and ending with a full stop, like "See what happened since the last visit."
- Say "client" in page copy, as the professionals page does. Guides say "patient"; translate.
- Calm, concrete, specific to a practice's day. No hype ("revolutionary", "seamless", "unlock", "supercharge"), no exclamation marks, no emoji.
- Health boundaries: xHeal does not diagnose, treat or make clinical decisions; xHeal AI supports preparation and its sources must be checked; clients choose what they share and from which date; Provider Workspace sits alongside, not in place of, a clinical record system.

## Media

Use only these files. Give exact pixel dimensions for images. Alt text describes what is on the screen. Captions on guide screenshots must say the data is fictional/demonstration data.

| File | Size | Shows |
| --- | --- | --- |
| `/images/professionals/screen-analytics.webp` | 2560×1655 | Analytics: appointment value, utilisation, returning clients, no-shows, trends |
| `/images/professionals/screen-appointments.webp` | 2560×1655 | A week of appointments, one visit open with time, practitioner, price, status, shared context |
| `/images/professionals/screen-client-profile.webp` | 2560×1655 | Client record: visits, key measures since last visit, care goals, clinical overview |
| `/images/professionals/screen-patient-dashboard.webp` | 2560×1655 | Patient dashboard: sleep, stress, recovery, HRV, daily movement |
| `/images/professionals/book-service.webp` | 2560×1600 | A service with duration, price and location beside the client-facing listing preview |
| `/images/guides/provider/workspace.webp` | 1440×850 | Navigation rail beside the Analytics dashboard |
| `/images/guides/provider/locations.webp` | 1440×600 | Practice locations and services setup |
| `/images/guides/provider/team.webp` | 1340×650 | Team members and roles |
| `/images/guides/provider/settings.webp` | 1340×530 | Workspace settings |
| `/images/guides/provider/new-patient.webp` | 564×414 | New clinic-managed patient form |
| `/images/guides/provider/connection.webp` | 1290×235 | Account connection state (collapsed; does not show sharing detail) |
| `/images/guides/provider/sharing.webp` | 750×175 | Sharing state summary |
| `/images/guides/provider/patient-overview.webp` | 1340×810 | Patient overview |
| `/images/guides/provider/vitals.webp` | 1340×800 | Vitals view |
| `/images/guides/provider/routine.webp` | 1340×800 | Routine / dated programme view |
| `/images/guides/provider/patient-sessions.webp` | 1340×540 | A patient's sessions list |
| `/images/guides/provider/note-template.webp` | 1340×730 | Note template editor |
| `/images/guides/provider/files.webp` | 1340×430 | Patient files and PDFs |
| `/images/guides/provider/forms.webp` | 1440×565 | Forms |
| `/images/guides/provider/ai-chat.webp` | 1028×900 | AI chat with sources |
| `/images/guides/provider/library.webp` | 1440×470 | Practice knowledge library |

Recorded walkthroughs (`kind: "video"`):

| Video | Poster | Shows |
| --- | --- | --- |
| `/videos/professionals/client-record.mp4` | `/images/professionals/video-client-record.webp` | Client record: key measures, overview, timeline, vitals, journal, routine |
| `/videos/professionals/sharing.mp4` | `/images/professionals/video-sharing.webp` | Client marked Partial; record shows what was shared and from which date |
| `/videos/professionals/ai-chat.mp4` | `/images/professionals/video-ai-chat.webp` | Practitioner asks xHeal AI about a client and reads the answer and sources |
| `/videos/professionals/inbox.mp4` | `/images/professionals/video-inbox.webp` | Practitioner opens a client conversation, types and sends a reply |

Before using a guide screenshot, read its guide's `screenshots[].caption` in `provider-guides.ts` and stay consistent with it.
