# HubSpot email automation audit

Audited: 2026-09-09. Account: xHeal Corp, portal `243431966`.

## Evidence and scope

Read-only inspection through Playwriter of the authenticated HubSpot UI and the responses its UI uses. Inspected all five workflows in [the supplied workflow view](https://app-na2.hubspot.com/workflows/243431966/view/default), followed their action connections, and retrieved the 26 records returned by the marketing-email catalog, including content modules for all records.

This document preserves the findings, IDs, schedules, and migration requirements. It is **not a complete raw export** of the email HTML, images, contacts, or delivery history. Those artifacts still need exporting before cutover. Browser-session data must not be treated as a durable backup.

The user reported that the HubSpot license expired. Workflow status below is saved configuration, not proof of current delivery. License entitlement and current sending were not independently verified. Historical enrollment totals overlap and are not unique audience counts. Sales Sequences, deleted workflows, support automation configuration, contact-level consent history, and ScoreApp's underlying segment conditions were not audited.

## Workflow inventory

Workflow URLs follow `https://app-na2.hubspot.com/workflows/243431966/platform/flow/{id}/edit`.

| Workflow / ID | Status / historical enrollments | Trigger | Connected action sequence | Re-enrollment |
|---|---|---|---|---|
| App – Onboarding – New users / `3013143251` | On / 265 | `lifecyclestage = lead` AND opt-in to subscription `1591294929` | Welcome immediately; wait 2 days; First Step; wait 3 days; Dashboard; wait 1 day; First week check-in | Off |
| Newsletter – Welcome / `3010053819` | On / 11 | Submission of Newsletter Step 1 – Site – Footer, form `5e0f75b5-f518-46ae-b13c-f74fd1bbec1d` | Wait 1 minute; Welcome | On |
| Newsletter – New subscriber nurture / `3013142245` | Off / no enrollments displayed | Opt-in to subscription `1085540606` AND `xheal_user_id` unknown | Wait 2 days; Stories; wait 2 days; What you can track | Off |
| ScoreApp Quiz - The Blind Spot / `4324871876` | On / 4 | Added to segment ScoreApp Quiz Result – The Scattered Collector, list ID `72` | Set as marketing contact; send quiz result | Off |
| Set marketing contact for Newsletter / Onboarding / `3492232933` | On / 206 | Opt-in to newsletter OR onboarding subscription | Set as marketing contact; no email | On |

Onboarding offsets are **0, 2, 5, and 6 days**, not 0, 2, 5, and 7. Nurture offsets are 2 and 4 days from enrollment. The inspected definitions have no configured workflow time window; delays have no time-of-day or days-of-week restriction. All five have empty suppression-list arrays and no excluded workflows in the inspected classic enrollment settings. This does not establish an absence of account-level or email-level suppression.

Canvas DOM order is not execution order. Onboarding action IDs follow `5 → 2 → 1 → 3 → 4 → 8 → 9`; welcome follows `2 → 1`; nurture follows `2 → 1 → 3 → 4`; quiz follows `2 → 1`.

## Subscription types

| ID | Name | Description / purpose |
|---|---|---|
| `1085540606` | Health insights & newsletter | Regular health insights, news and updates from xHeal; marketing email |
| `1591294929` | Product & onboarding emails | Guidance on using xHeal, onboarding and product usage; marketing email |
| `1085540609` | Personal replies from the xHeal team | Direct replies from team members; internal one-to-one subscription |

Preserve newsletter and onboarding preferences independently. A HubSpot marketing-contact billing flag is not consent and should not become the ERPNext permission-to-send flag.

## Eight emails referenced by workflows

All eight were marked `AUTOMATED` and published in the catalog. The returned records also had `hasUserChanges: true`; compare published renderings with editable content during export rather than assuming they are byte-identical. Sender branding is xHeal; reply-to is `hello@xheal.ai`. The newsletter welcome UI also displayed `hello@xheal.ai` as its from address. Verify the actual sending identity for each template during migration.

| Email ID | Internal name | Subject | Subscription |
|---|---|---|---|
| `264053933811` | Newsletter – Welcome | Welcome to xHeal: here’s what to expect | Newsletter |
| `264079825656` | Newsletter – Nurture – 02 – Stories – v1 | How real people live better with chronic conditions | Newsletter |
| `264089728708` | Newsletter – Nurture – 03 – What you can track | How real people live better with chronic conditions | Newsletter |
| `264136758976` | Onboarding – App – 01 – Welcome | Welcome to xHeal - A complete view… A healthier you | Onboarding |
| `264136703692` | Onboarding – App – 02 – First Step | First step toward a Healthier You | Onboarding |
| `264136759017` | Onboarding – App – 03 – Dashboard | Your dashboard tells a story | Onboarding |
| `264136759020` | Onboarding – App – 04 – First week check-in | First week check-in | Onboarding |
| `352276744927` | SC Email 01 – Quiz Result Delivery | Your quiz result: The Scattered Collector | Newsletter |

### Content and dependencies

- **Newsletter welcome:** thanks the subscriber, displays their health-journey segment, describes expected content, and links to the App Store. Uses `personalization_token('contact.firstname', 'there')`, `contact.health_journey_segment`, and a contact-list smart-content variant (definition `263536761555`, criterion `263536761556`). Resolve that variant's audience before migration. Missing-topic fallback is needed.
- **Nurture Stories:** stored body is outline text: “1–2 short stories. CTA”.
- **Nurture What you can track:** stored body is outline text: “Show concrete things app can track (flare ups, sleep, energy). CTA to download app”. Shares the Stories subject. Keep this workflow off until completed.
- **App Welcome:** founder welcome; asks the user to describe wellbeing/goals, connect Apple Health, upload health information, and learn about the xHeal score.
- **App First Step:** asks the user to open Routine, complete a daily task, and build consistency; mentions xHeal Orbs. Preview text: “First step toward a Healthier You”.
- **App Dashboard:** explains dashboard, xHeal Score, Bio Age/PhenoAge, and risk scores.
- **App First week check-in:** describes a seven-day check-in but is scheduled on day 6. Stored body contains literal **unlinked placeholders** `[Complete my 7-day check-in]` and `[View my xHeal Report]`. Supply actual destinations and decide day 6 versus day 7.
- **Quiz result:** delivers The Scattered Collector profile and a ten-minute records-request task. Promises six more emails on days 2, 4, 6, 8, 10, and 12 (founder story, three-document rule, cost of scattered records, limits of manual organization, automated timeline, final invitation). Those follow-ups were not present in this workflow or the retrieved catalog. Implement them or revise the promise. Preview: “Your result is in. Here's what it means, and one thing you can do in the next 10 minutes.”
- Other workflow email preview fields were empty in the retrieved modules.
- Templates use HubSpot company/address variables and `{{ unsubscribe_link }}`. Replace them with working Frappe/company/preference equivalents. Some footers still use 2025.
- Images are hosted under `243431966.fs1.hubspotusercontent-na2.net/hubfs/243431966/`, including logos, App Store badge, and onboarding artwork. Export and rehost dependencies before retiring HubSpot.
- The returned `emailBody` values are short template wrappers, not self-contained rendered emails. Full export must include widgets, layout, smart variants, images, and published renderings.

## Remaining catalog records

| ID | Name | State |
|---|---|---|
| `263035516621` | Newsletter – 2025-10-31 – Generic | PUBLISHED |
| `263542101709` | Newsletter – 2025-11-15 – Generic | PUBLISHED |
| `268491465424` | Newsletter – 2025-12-01 – Generic | PUBLISHED |
| `276389997278` | Newsletter – 2025-12-15 – Generic | PUBLISHED |
| `286889187016` | Newsletter – 2026-01-01 – Generic | PUBLISHED |
| `295666194124` | Newsletter – 2026-01-15 – Generic | PUBLISHED |
| `308000186088` | Newsletter – 2026-02-01 – Generic | PUBLISHED |
| `315194999493` | Newsletter – 2026-02-15 – Generic | PUBLISHED |
| `319910810322` | Newsletter – 2026-03-01 – Generic | DRAFT |
| `324634338020` | Newsletter – 2026-03-15 – Generic | DRAFT |
| `330206817002` | Newsletter – 2026-04-01 – Generic | DRAFT |
| `334645873373` | Newsletter – 2026-04-15 – Generic | DRAFT |
| `339973429974` | Newsletter – 2026-05-01 – Generic | DRAFT |
| `345011332825` | Newsletter – 2026-05-15 – Generic | DRAFT |
| `295840461534` | New email | AUTOMATED_DRAFT |
| `345572322007` | New email | DRAFT |
| `386824018652` | Ticket received | AUTOMATED |
| `386851742427` | Ticket closed | AUTOMATED |

The two support subjects are `Your ticket '{{ticket.subject}}' has been received` and `Your ticket '{{ticket.subject}}' has been closed`, classified as Transactional. Their dependencies and triggers need a separate support audit if included in migration. Published newsletter state alone is not proof of delivery.

## Website and AWS findings

The local source and JavaScript served by `xheal.ai` were inspected on 2026-09-09. In `src/components/Footer.tsx`, the first form only advances to topic selection; final submission only calls `setSubmitted(true)`. No newsletter submission is sent. This behavior exists from repository initial commit `26cb82d`. The previously working external implementation and the date its connection was lost remain unknown. HubSpot license expiration does not fix or explain away this missing frontend integration.

Live AWS checks using profile `xheal-staging` confirmed:

| Resource | Value |
|---|---|
| Website account | `569380617479` |
| Region | `eu-central-1` |
| S3 bucket | `xheal-website-static-569380617479` |
| CloudFront distribution | `E1H6219NW8HF8B` — deployed and enabled |
| CloudFront hostname | `dw1w8o4qe8axt.cloudfront.net` |
| Aliases | `xheal.ai`, `www.xheal.ai` |
| S3 origin access control | `E2QPWAIQTZ4C4J`; all four S3 public-access blocks enabled |
| API Gateway | `7lykqeemra.execute-api.eu-central-1.amazonaws.com` |
| API behavior | `/api/*`, caching disabled |
| Existing API route | `POST /api/preorder` |

The profile name does not imply an isolated staging deployment. DNS account/profile boundaries and deployment details are in [aws-static-deployment.md](aws-static-deployment.md). ERPNext's location and configuration have not yet been inspected.

## ERPNext research

Native tools cover Contacts/Leads, Email Groups, Newsletter, Email Templates, and Campaign/Email Campaign day-based schedules. The inspected upstream v15 implementation runs campaign sending from `daily_maintenance`, checks scheduled calendar dates, and is not equivalent to exact elapsed-time delays or immediate enrollment sends. Its stock campaign flow should not be assumed to provide retry-safe per-step delivery history or cross-campaign subscription preferences.

These are upstream findings, not confirmation of the user's installed version:

- [Email Campaign documentation](https://docs.frappe.io/erpnext/email-campaign)
- [Campaign documentation](https://docs.frappe.io/erpnext/campaign)
- [Newsletter documentation](https://docs.frappe.io/erpnext/newsletter)
- [v15 Email Campaign source](https://github.com/frappe/erpnext/blob/version-15/erpnext/crm/doctype/email_campaign/email_campaign.py)
- [v15 scheduler hooks](https://github.com/frappe/erpnext/blob/version-15/erpnext/hooks.py)

Next: [implementation and verification plan](erpnext-email-migration-plan.md).
