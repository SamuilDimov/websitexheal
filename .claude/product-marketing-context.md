# Product Marketing Context

*Last updated: 2026-09-11. Working context from the English redesign, product-source inspection and the owner's answers. Current release branch: `main`.*

## Evidence and current scope

- **Owner-requested provider discovery simplification (2026-09-11, updated):** use “Find providers.” with one short introduction. Put search, country and service first. Keep provider type and xHeal connection under “More filters,” with clear reset and empty-state actions. Remove the entire “About this directory” block. Replace “Suggest a provider” and “List your practice” with one “Add a provider” link to `/clinics/submit`.
- **Owner-requested unified provider page (2026-09-11):** one concise “Add a provider.” page serves visitors and practice teams, including old `?role=practice` links. Ask for provider/practice name, official website and the sender's email, with an optional note. Remove role and request-type choices. Existing-profile links prefill the provider name and website and retain the listing identity in the request. Use a compact responsive form. The practice footer uses the same “Add a provider” destination, and the form page has no additional demo-promotion section.
- **Owner-requested direct provider delivery (2026-09-11):** “Send provider details” submits in place to `/api/provider-request` and emails `support@xheal.ai` using the existing SES delivery service. Do not open an email client for the normal submission. Confirm receipt on the page only after delivery acceptance; retain values for retry on failure. The API shares the demo Lambda and deduplication ledger, with a separate validated provider payload and email template. Explicit existing JSON/HubSpot integrations remain supported.
- **Owner-confirmed:** consent-based member-to-clinic health-picture sharing already works in the actual xHeal product. The website repository does not contain that entire mobile/backend system.
- **Owner-confirmed:** the next website feature is a Google Maps-style map of longevity clinics and biohackers, including both researched/unconnected and xHeal-connected listings, clearly labeled. Broad coverage is the goal.
- **Owner-confirmed:** public website content is English-only. UK/EU cities are an initial research priority, not a permanent geographic limit.
- **Owner-requested (2026-09-10):** clicking a selected section link must scroll back to its target after manual scrolling. Switching between the consumer and practice landing pages must open the destination at the top; shared pages retain their topic and audience context.
- **Owner-requested (2026-09-10, updated 2026-09-11):** the practice footer should contain relevant, nonduplicated destinations. Its groups are For practices (Workspace, How it works, Pricing), Resources (Guides, Data & sharing, Support), Company (About, Blog, Add a provider), and Legal. Provider discovery belongs to the consumer view.
- **Owner-requested footer narrative cleanup (2026-09-11):** replace the consumer's long feature and daily-health lists with four compact groups: For you (Features, How it works, Find providers), Resources (Guides, Data & sharing, Support), Company (For practices, About, Blog), and Legal. Use the same audience and navigation labels as the header, with three links per column and no duplicated destinations. Keep the shared footer's current light/dark styling.
- **Owner-requested pricing copy simplification (2026-09-11):** shorten the Partner and Enterprise cards to plain-language payer, price and revenue-share explanations. Use “Earn 30% of subscription fees.” with the paying-client, connection and calendar-month login conditions directly underneath. Use “Pay per seat”, “Based on your seats and setup” and “You set the price.” for Enterprise. Remove the detailed proposal/margin explanation, while keeping custom quoting, no Enterprise subscription revenue share, the separate Marketplace split and optional white-label setup fee clear.
- **Owner-requested Marketplace visibility (2026-09-11):** show “Keep 70% of your Marketplace service sales.” inside each pricing card, with the selling-professional payout, xHeal's 30% commission and separate product-sale terms directly underneath. The common Marketplace note below the cards was too easy to miss. Keep branding and optional white-label setup as the shared line beneath both cards.
- **Owner-requested (2026-09-10):** the consumer closing and footer should follow the light page surface. Restore the scroll-driven particle dome with a continuous walkthrough-to-closing transition, and give the practice landing page the same effect structure in its dark palette.
- **Owner-requested practice pricing (2026-09-11):** replace “Find providers” with “Pricing” in the practice desktop/mobile navigation and keep provider discovery in “For you” only. Use `/professionals#pricing`, between the walkthrough and demo. Source: `../xheal-marketing/hos-london/icp/onepagers.json` and its README. Partner clients pay xHeal Premium $12.99/month or Ultra $249/year (USD), with a paid plan required to connect to a practice. Partners earn 30% of qualifying subscription fees: paid plan, connected to that practice and at least one login in the calendar month; annual-plan payout timing follows the agreement. xHeal handles subscription billing, onboarding and support. Enterprise practices/operators bill their own programme and pay a custom per-seat rate; no Partner subscription share. Marketplace service sales separately pay 70% to the selling professional and 30% commission to xHeal in either model; physical product terms are agreed separately. Both models use “Your brand, powered by xHeal” at `your-brand.xheal.ai`; optional white-label has a setup fee. Retain “Book a Demo” and the existing email form as the next step.
- **Owner-requested (2026-09-10):** restore the existing “Book a Demo” copy and form integration from `feat/audience-consistency` (`36b6360`), including header, hero, closing form and email handoff. Requests lead to arranging a demo time; they do not imply a confirmed appointment.
- **Owner-approved copy update (2026-09-10):** implement the Nicoya-informed proposition on `tg/version-4`: remember the details, understand changes and arrive prepared. The reports tile links directly to the readable fictional appointment report. The earlier ten-client / 30-day and £199 hypotheses are not published commitments.
- **Owner-requested platform wording (2026-09-10):** replace the iOS-specific hero category with “Your health between appointments” and use platform-neutral product copy. The current download component links to the App Store and labels Google Play for Android as coming soon; this badge is not evidence of a live Android release.
- **Owner-confirmed compliance wording (2026-09-10):** place the HIPAA, GDPR and SOC 2 badges inside both the consumer and professional heroes, below their actions and helper text, with the Privacy Policy link underneath. Reuse the same badges and adapt text and link colors to each page's surface. Use “SOC 2 compliant”; no SOC 2 audit type was specified. These are the three requested standards.
- **Owner-requested homepage simplification (2026-09-10):** remove the hero's “Read an example report” link and the integrations section's “Check supported connections” link.
- **Homepage copy refinement (2026-09-10):** following the owner's request to remove repetition between the hero helper and integrations introduction, the hero now says “You don't need your whole health history to begin.” The owner prefers an action-led integrations heading: “Start with the information you already have.” Its description is “Connect a supported app or device, upload a report or log a symptom.” Use symptom logging rather than dated notes in this introduction.
- **Owner-requested workspace addition (2026-09-10):** add “Intent” after Documents as the sixth feature in the professional workspace grid. Its description focuses on client goals and priorities.
- **Owner-confirmed provider-to-client data (2026-09-10):** the new professional data strip lists lab results, imaging reports, consultation summaries; care plans, treatment instructions, referrals; prescriptions, medication updates, supplement recommendations; and vitals, body measurements, goals/intent. The owner confirmed these four groups as data providers can push into a client's xHeal record. Place this dark strip directly below the professional hero, using the consumer integrations section's visual structure, and remove the hero's “See the sharing workflow” link.
- **Owner-requested demo simplification (2026-09-10):** use “Book a Demo” for the closing heading and professional form button. The description is “See xHeal in action and discuss your practice's needs.” Remove the redundant eyebrow, preview bullet list and guided-launch panel. Practice name and work email are required; the message is optional. Submit in place and email `support@xheal.ai`. The default `/api/demo` handler uses Amazon SES; existing explicitly configured integrations remain supported. The confirmation says a demo time will be arranged.
- **Demo-block cleanup (2026-09-10):** remove the practice-listing CTA and laptop model credit from the demo section. The professional footer retains a provider-listing link, now the unified “Add a provider” action. The owner subsequently requested removal of the footer credit line; attribution now appears under Website asset credits on Terms & Conditions.
- **Owner-requested footer simplification (2026-09-10):** remove the newsletter description and signup form from the shared footer in both consumer and practice views. Use four evenly spaced sitemap columns on desktop.
- **Owner-requested sharing simplification (2026-09-10):** retain “Bring more than your memory.” with a short introduction, two actions (prepare a report or share with a connected practice) and one FAQ explaining that a clinic need not use xHeal to prepare a report.
- **Owner-requested combined consumer closing (2026-09-10):** merge appointment sharing and the download closing into one section. After reviewing the merged version, the owner requested a further reduction: use “Bring more than your memory.” once, one short description, the app download badges, desktop QR code and live phone. Remove the report/sharing cards, their links and the clinic FAQ from this closing. Keep one continuous particle-dome closing and remove the separate sharing chapter and its extra vertical gap.
- **Owner-requested hero line break (2026-09-10):** start “Your team reviews the information they choose to share.” on a new line after the sentence about clients building their health picture in the app.
- **Owner-requested walkthrough cleanup (2026-09-10):** remove the “See how sharing works” link beneath the professional walkthrough.
- **Website-observed:** the consumer iOS app is promoted through App Store links. Provider Workspace is presented through a demo-request journey. The redesign includes a clustered map, searchable directory, source-backed profiles and a shared provider-request form, initially nine locations across five countries. The production provider mapping table is empty pending confirmation.
- **Source-described:** feature descriptions and release articles explain health records, wearable data, logs, chat, reports, workouts, nutrition and mindfulness. These are not independent runtime verification of every capability.
- **Pending confirmation:** exact free/paid entitlements, regional availability, Enterprise seat rates and scope, white-label fees, physical product-sale terms, clinic inventory, retention/revocation scope and substantiation of quantitative outcome claims.

Use this distinction in future copy. The sources are the current components and messages, recent release documentation, explicit owner statements, and `docs/audits/2026-09-07/`. Some older brand documents describe superseded CTAs, fonts and Bulgarian layouts.

## Product Overview

**Brand line (owner-selected, supersedes earlier appointment-led positioning):** Stop guessing. Start knowing.

**One-liner:** xHeal connects your health records, wearable data and daily notes to help you ask questions, explore patterns and understand your health.

**What it does:** The consumer app connects information people choose to add, helps them explore patterns, and prepares health context for care conversations. Members can already share their picture with clinics through a consent-based flow. Provider Workspace is marketed separately through a demo; the discovery map links to the existing sharing flow when a production recipient mapping is confirmed.

**Product category:** Personal health intelligence / health-record and symptom-tracking companion. “Digital Twin” is xHeal's explanation of the connected health picture, not a familiar search category to assume visitors understand.

**Product type:** Consumer iOS app, professional web workspace, public provider-discovery map.

**Current review narrative:** Consumer H1 and brand line: “Stop guessing. Start knowing.” The core consumer promise is understanding your own health. The platform-neutral eyebrow is “Your personal health companion.” Appointment reports and sharing are supporting use cases. Professional H1: “Make every visit build on the last.” The consumer sharing chapter connects appointment reports with provider discovery. The practice page demonstrates bookings, consent-based sharing and documents, with one demo-request section and FAQ. Structured appointment briefs, agreed-action plans and automated visit-to-visit comparisons are future product proposals, not claims in this copy. Product demonstration data is labeled as an example.

**Business model:** Free download/start is advertised. The owner selected the HOS London ICP commercial terms for the practice pricing section: client-paid Partner subscriptions and practice-paid Enterprise per-seat licensing, with the distinct revenue shares described above. Exact feature entitlements, regional upgrade terms, quoted Enterprise/white-label fees and any future map monetization still need confirmation. Do not invent prices, trials or free access to particular features.

## Target Audience

**Consumer audiences:**
- People with recurring symptoms and information spread across appointments, lab PDFs, wearables and notes.
- Health optimizers who collect data but struggle to connect it to useful questions or decisions.
- People preparing for appointments with different specialists.

**Professional organizations:** Clinics and practices with repeat visits and information-heavy preparation; longevity and functional-medicine practices are promising segments. The existing page also addresses practitioners and wellness studios.

**Map audience:** People discovering longevity clinics, biohacking studios, diagnostics, recovery services and relevant practitioners. Browsing includes useful unconnected listings; app membership is needed only when entering member-specific functionality.

**Decision-makers:** Clinic owner, practice manager and clinician champion. Data/privacy reviewers may influence adoption.

**Jobs to be done:**
1. Put scattered records and observations in one usable health history.
2. Understand what changed and prepare better questions for a care professional.
3. Find a relevant provider and share selected context before a visit when the provider is connected.
4. For a practice: review useful member context without repeated retelling.

## Personas

| Persona | Cares about | Challenge | Value to demonstrate |
|---|---|---|---|
| Individual member | Clarity, effort, cost, control | Information scattered across sources | A useful first report/timeline and clear source references |
| Map visitor | Relevant options, location, services, availability | Mixed-quality listings and uncertain suitability | Searchable map/list, accurate profiles, useful next actions |
| Clinician / practitioner | Relevant context and provenance | Preparation time and information overload | A readable, consented health picture for a specific visit |
| Clinic owner / manager | Adoption effort and repeat use | Another operational system to maintain | A concrete workflow, onboarding scope and commercial clarity |
| Technical/privacy influencer | Exact access and retention behavior | Vague assurances and integration uncertainty | Accurate data-flow explanation and tested permission behavior |

## Problems & Pain Points

**Core problem:** Health context is fragmented across records, devices, notes and providers.

**Why current approaches fall short:**
- Separate tools can make it difficult to see sources together.
- Patients repeatedly reconstruct their history for appointments.
- Clinic discovery and patient-context sharing are often separate tasks.
- Large directories may mix unrelated provider types or stale information.

**Costs:** Preparation effort, repeated retelling and uncertainty. No measured time or money savings have been supplied; do not attach invented numbers.

**Emotional tension:** Wanting a clearer explanation while worrying about accuracy, privacy, cost and whether a clinician will find the output useful.

## Competitive Landscape

**Consumer direct/adjacent:** Bearable appears prominently in the sampled UK “symptom tracker app” results. WHOOP's official April/May 2026 pages describe personalized AI interpretation and questions; the active comparison now recognizes these. Other WHOOP, Bevel and Olivia comparisons require current plan/version-specific research before reuse. Unsourced tables are gated out of rendering. Sources are saved in `docs/audits/2026-09-07/raw/competitor-whoop-coach.json`.

**Secondary:** Wearable dashboards, health portals, personal record organizers and general AI assistants. Avoid assuming they provide no interpretation or sharing.

**Nicoya, public pages reviewed through Monid on 2026-09-10:** its homepage promotes clinician-facing longevity workflows, connected wearables/labs/records, AI questions and a patient companion app. Its mission page also emphasizes personal data control. These are shared themes, not exclusive xHeal capabilities. xHeal's approved emphasis is a concrete personal-history → appointment-report → chosen sharing workflow, including preparation without a connected clinic. Nicoya's pricing page displayed Professional at £180/month for 40 clients and Premier at £730/month for 100, plus AI usage costs; these are published offers, not independently verified entitlements or an xHeal pricing recommendation. Sources: https://nicoya.health/, https://nicoya.health/mission/, https://nicoya.health/integrations/, https://nicoya.health/pricing/, https://nicoya.health/request-a-demo/.

**Map competitors, research retrieved 2026-09-07 UTC:**
- The Biohacking Map: map, directory, city/treatment/category pages, claiming/corrections and research methodology; its London page reports 32 listings.
- World Longevity Clinics: reports 55 clinics in 18 countries, comparison/ranking tools and European coverage; its Europe article reports 23 clinics in eight European countries.
- LongevityLion: US/Canada positioning, stated medically supervised listing standard; its retrieved homepage invites early listings.
- bioEDGE: large discovery catalogue; retrieved pages report different counts around 28,000 and include broad provider categories.
- Longevity.Technology Clinics: international discovery and a clinic-matching flow. This weakens a blanket claim that discovery competitors only provide phone numbers.

These are observed page claims, not independent verification of every listing. “The Healthspan Registry” and “LongevityFinders” were not conclusively identified under those exact names in the research. Do not equate similarly named sites.

**Indirect:** Google Maps, clinic websites, personal recommendations, notes/spreadsheets, and existing appointment-preparation habits.

## Differentiation

**Working capability:** Owner-confirmed consent-based sharing from member to clinic.

**Implemented discovery foundation:** Find a provider on the map, read sourced details and see its connection state. The handoff adapter targets the existing web `/marketplace/:providerId` route. Live end-to-end validation requires the production app origin and an authorized provider mapping. The existing app loses its destination after login, so the website retains the provider in the original tab for an explicit reopen after sign-in.

**How it helps:** It reduces the gap between finding a provider and bringing useful context to that provider. Demonstrate the actual handoff rather than implying uniqueness from the word “network.”

**Potential defensibility:** Accurate clinic-to-workspace identity mapping, maintained provider profiles, member adoption and repeated useful context sharing. A map or a scraped list alone is easy to reproduce.

**Unproven:** Exclusive ability, global completeness, better outcomes, superiority to every directory, clinic quality inferred from integration, and market ownership in Europe.

## Objections

| Objection | Response direction |
|---|---|
| “I already use health apps.” | Keep the sources that work for you; explain exactly which information xHeal can connect. |
| “What do I have to upload before it helps?” | Show a tested first useful action; do not imply every source is mandatory. |
| “What can a clinic see?” | Explain the actual selection, recipient, access duration and revocation behavior; distinguish live access from downloaded material. |
| “Does my clinic need another record system?” | Demonstrate shared context and state the real workflow/integration requirements; do not promise compatibility without evidence. |
| “Is every pin a partner?” | No. “Listed” describes public discovery; “xHeal-connected” describes the ability to receive shared context. |
| “What is free?” | Publish verified feature entitlements and upgrade boundaries once confirmed. |

**Anti-persona:** Someone seeking autonomous diagnosis, urgent-care triage, guaranteed flare-up prevention or a replacement for medical care. These are product-fit boundaries, not a reason to make the site's tone fearful.

## Switching Dynamics

**Push:** Fragmented information; repeated history-taking; difficulty comparing relevant providers.

**Pull:** One understandable picture; a useful appointment report; a map that carries the selected clinic into sharing.

**Habit:** Existing wearables, portals, calendars, clinic systems and personal notes.

**Anxiety:** Data access, effort, accuracy, cost, uncertain clinic participation and whether the output will be read.

## Customer Language

**Internal positioning language, not authenticated customer quotes:**
- “Normal tests. Real symptoms.”
- “I track everything but still can’t connect causes.”
- “My health context is fragmented across systems.”

**Owner's wording for the planned experience:**
- “like a map with all longevity clinics and biohackers”
- “like a map on google maps”
- “Share your picture with this clinic.”

**Words to use:** Health picture, records, wearable trends, symptom notes, patterns, source, prepare, share, connected clinic, next appointment.

**Words to avoid without specific support:** Guaranteed, root cause found, predicts every flare-up, the only app, all clinics, verified quality, clinical approval, no records ever leave your device.

| Term | Meaning |
|---|---|
| Digital Twin | xHeal's connected representation of the information a member chooses to add; explain its actual limits. |
| Health picture | Plain-language description of useful connected member context; exact scope depends on the sharing flow. |
| Provider Workspace | Professional web experience with a “Book a Demo” next step. |
| Listed | Eligible public listing, with sources and review date; not an xHeal partnership or clinical endorsement. |
| Profile confirmed | Provider identity/profile ownership has been checked. |
| xHeal-connected | A specific eligible recipient is operationally linked to xHeal's sharing flow. |
| Credentials checked | A distinct check of a specified credential against its source; not implied by connection. |
| Health Awareness / xHeal Score | Current marketing copy distinguishes awareness, completeness and physiological health; unsubstantiated score weights were removed from the score guide. Product must approve definitive indicator formulas/version scope before numerical claims return. |

The readiness guide also defers to the installed app's definition rather than
publishing universal weights. Public plan guides point to purchase-screen terms
instead of unconfirmed prices, chat allowances or trials. Named article review
requires a confirmed reviewer, date and scope; a legacy name alone is not shown.

## Brand Voice

**Tone:** Calm, human, clinically grounded, clear.

**Owner-requested wording (2026-09-10):** No em dashes in public website copy. Use natural sentences with periods, commas, colons or parentheses. Keep wording direct, concise and specific to what the reader can do.

**Style:** Concrete benefit → visible example/evidence → next action. Explain mechanisms after the user's job is clear.

**Personality:** Helpful, specific, composed, transparent, collaborative.

**Visual direction:** Preserve the `tg/v3` light consumer / dark professional design, Manrope 400–600, real product visuals and audience-specific CTAs. The map should feel like the same site and be useful immediately.

## Proof Points

**Available planning evidence:**
- Owner confirms member-to-clinic sharing works.
- The website has real product screen assets and guides that can support a documented workflow demo.
- Founder and team experience can be used with their relationship disclosed.

**Claims needing source/definition before promotion:**
- “250+ parameters”: scope, counting method and current product version.
- “95% accuracy / ~5,000 patients”: task, cohort, method, date, ground truth and uncertainty; the historical alpha qualification must not disappear when reused.
- Any outcome percentage, prediction window, medical validation, guideline endorsement or compliance statement.
- Testimonials and star ratings: permission, attribution, relationship and rating provenance.

**Customers/logos:** No independently verified clinic-partner list or usable customer logo permission was supplied in this audit.

| Value theme | Evidence to publish |
|---|---|
| Connected context | Permissioned or clearly illustrative walkthrough with sources |
| Appointment preparation | Attributable report-use story with limitations |
| Member control | Accurate explanation matching the existing sharing controls |
| Useful discovery | Current listing facts, sources, category and connection status |

## Goals

**Business goal:** Grow useful consumer adoption and professional participation through a clearer, trustworthy health-context proposition; extend acquisition through the implemented map as sourced coverage and connected participation grow.

**Conversion actions:**
- Consumer pages: App Store visit → install → first useful product action.
- Professional pages: demo request received → demo arranged → workspace activation and actual use.
- Map: relevant profile found → useful next action (site/directions/contact or sharing).
- Connected profile: consent grant → recipient access/review, where observable in the existing system.

**Proposed network north star:** Monthly member health pictures actually reviewed by connected providers. Context-enabled visits are a stronger later outcome if actual attendance/use can be confirmed.

**Baseline:** No first-party conversion/activation data was supplied. Ahrefs reported zero tracked organic keywords for the sampled domain/date; Semrush reported zero UK AI mentions/cited pages for August 2026. These are sampled third-party observations, not proof of zero real traffic. Google returned xheal.ai first in the sampled branded query.

## Owner review still needed

1. Exact free/paid entitlements and supported storefronts.
2. Approved definitions for the scores and quantitative claims.
3. Production provider mappings, the consumer web-app origin, signed-out return behavior and precise storage/provider-retention facts. The appointment-level consent contract was inspected in product code; live recipient validation is pending.
4. Meaning of “biohackers”: business/professional listings by default; any individual community profiles should be opt-in and use chosen public locations.
5. Operational owners for listing maintenance and confirmed lead delivery, including the selected HubSpot portal/form IDs.

Other marketing skills can use this document now, while preserving its evidence labels. Update it when the owner resolves these items.
