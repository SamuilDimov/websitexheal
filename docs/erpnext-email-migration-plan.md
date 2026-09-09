# ERPNext email migration implementation plan

Status: **deferred**. HubSpot is the current provider; see
[HubSpot-first implementation](hubspot-newsletter-implementation.md).
The initial ERPNext app scaffold is unfinished and has not passed local acceptance.
Created: 2026-09-09.
Evidence: [HubSpot audit](hubspot-email-audit-2026-09-09.md).

Environment inspected: [ERPNext/AWS audit](erpnext-environment-audit-2026-09-09.md).
The target is Frappe 16.26.3 + ERPNext 16.26.2 + CRM 1.77.3 on EKS
`xheal-staging`, namespace `erpnext-staging`. Workers and scheduler are active.
Outgoing Email Account sending is not configured. SES production access is
available, but its xheal.ai DKIM records need restoration before deployed email
testing. No Newsletter DocType exists in this installation: broadcast references
below are provisional and need a v16-compatible implementation decision.

## Goal and required execution order

Restore website newsletter capture, preserve independent email preferences, and migrate the completed HubSpot journeys to ERPNext.

**User requirement: implement and test locally first, then deploy, then test the deployed integration.** Local checks alone do not complete this work. Deploying is gated on local acceptance; broad audience activation is gated on deployed acceptance.

Keep the website on its current private S3 + CloudFront deployment. Extend the existing API Gateway rather than moving the site. Start with newsletter capture/welcome, then completed app and quiz journeys. Keep unfinished nurture disabled. Historical newsletter content can be imported as drafts/archive without resending it.

## Prerequisites and decisions to resolve

| Question | Needed for |
|---|---|
| ERPNext URL, installed ERPNext/Frappe versions, hosting provider, and existing app repository | Inspect actual capabilities and choose implementation location |
| Can custom Frappe apps and scheduled workers be deployed? | Precise timing, enrollment and delivery ledger |
| Current mail provider, sender identity, quotas, bounce/complaint support | Outbound delivery configuration and testing |
| Available local ERPNext environment and nonproduction credentials | Local end-to-end verification |
| App signup/consent event producer and ScoreApp integration access | Replacing HubSpot enrollment triggers |
| Capture signup at step 1 or after topic selection? | Explicitly choose behavior; old HubSpot welcome used step 1 |
| Multiple website topics versus legacy `health_journey_segment` | Mapping, personalization, and fallback |
| Keep check-in on day 6 or move to day 7? Actual check-in/report links? | Final onboarding schedule/content |
| Preserve welcome re-enrollment or send once per subscription cycle? | Distinguish intentional re-subscription from retries |
| Finish quiz follow-ups or remove their promise? | Avoid promising nonexistent sends |
| Target locale support and copy availability | Website is English/Bulgarian; do not silently assume translated emails |

Inspect existing ERPNext contacts, permissions, scheduler, sending setup, and customizations before adding new models. Scope the first rollout to completed marketing journeys; support-ticket automation requires a separate audit.

## Target design

```text
Static website
  -> POST /api/newsletter (same origin)
  -> CloudFront -> existing API Gateway -> newsletter Lambda
  -> authenticated ERPNext integration endpoint
  -> durable subscriber/preferences + enrollment

App backend and ScoreApp
  -> authenticated / signature-verified event endpoints
  -> idempotent subscriber updates and enrollment

Frappe worker
  -> eligible due steps
  -> current subscription / suppression checks
  -> render Email Template -> email provider
  -> delivery ledger + next due step

Provider events / unsubscribe actions
  -> preference and delivery updates
  -> suppress pending sends where applicable
```

Use native Contact/Lead, Email Template, Email Group, and Newsletter where appropriate. Recommend a small version-controlled Frappe app for automation state and exact timing, conditional on hosting support. If custom apps are unavailable, revisit the design before implementation; do not claim native daily campaigns preserve minute-level behavior.

AWS Secrets Manager holds the restricted ERPNext integration credential; Lambda reads only its specific secret. Provider credentials remain server-side. No secrets in `NEXT_PUBLIC_*`, static output, browser requests, fixtures, or committed configuration. Use the existing infrastructure's origin-token pattern where appropriate; it prevents direct origin bypass, not automated requests to the public website endpoint. Apply request limits and throttling to the public route.

### Subscriber and preference model

- Canonical subscriber identity, normalized email, names, xHeal user ID, legacy HubSpot ID, locale, topics, source, and timestamps. Do not strip email plus-addressing during normalization.
- Separate newsletter and onboarding subscription states: opted in, opted out, unknown; record source, time, and consent wording/version where available.
- Global suppression for hard bounces, complaints, or explicit global opt-out.
- Explicit app lifecycle and quiz-result fields/events; preserve historical trigger semantics until a change is agreed. The observed app trigger is Lead + onboarding consent, not proof of an app-signup event.
- Decide how Lead and Contact records link to one subscriber to prevent duplicate sends.
- Migration/import mode updates records without firing live enrollment hooks.

### Enrollment and delivery model

- Versioned sequence definitions and stable step IDs linked to templates.
- Enrollment: subscriber, sequence/version, source event ID, enrolled timestamp, current state, next due timestamp, completion/cancellation reason.
- Delivery: enrollment + step identity, attempt history, provider message ID, accepted/delivered/failed/unknown state, timestamps, retry schedule.
- Unique source-event and step constraints plus atomic worker claiming prevent concurrent duplicate queueing.
- Handle provider timeouts after possible acceptance explicitly: use provider idempotency where supported; otherwise reconcile ambiguous sends before retry. Do not promise exactly-once SMTP delivery.
- Persist due times in UTC; minute-scale scheduler with documented tolerance. Catch up eligible overdue jobs after downtime without replaying already accepted sends or bursting stale content blindly.
- Recheck current preferences at dispatch, not just at enrollment. Define cancellation on app conversion, global suppression, and relevant subscription withdrawal.
- Signed preference links require no ERPNext login. Newsletter-only opt-out must not become onboarding opt-in or implicitly erase unrelated preferences.
- Log request/enrollment/message IDs and status; avoid tokens and full signup payloads in operational logs.

## Workstreams

### 1. Preserve source and inspect ERPNext

- Export five workflow definitions, eight referenced email templates, published renderings, editable modules/layout, smart-content rules, linked assets, and the full 26-record catalog.
- Preserve draft/published distinctions; reconcile `hasUserChanges` with rendered published content.
- Export contacts, per-type consent, opt-outs, bounce/complaint suppression, enrollment progress, and send history to restricted storage. Do not commit recipient exports or session credentials to this website repository.
- Resolve ScoreApp list `72` criteria and newsletter smart-content criterion `263536761556`; inspect both original newsletter form steps.
- Confirm ERPNext and mail provider prerequisites above. Record the actual versions and integration repository in this plan.

Exit: durable source inventory, field/event mappings, and an agreed implementation target.

### 2. Implement locally: subscriber and delivery foundation

- Create a local ERPNext/Frappe environment matching deployed versions and install the integration app there.
- Configure a local mail sink and synthetic recipients; local development must not use the real customer audience.
- Implement subscriber/preferences, enrollment ledger, due-step worker, provider adapter, unsubscribe and delivery-event handlers.
- Port templates with first-name/topic fallbacks, company identity/address, working footer links, and rehosted assets. Record copy edits separately from mechanical template conversion.
- Keep automated journeys disabled except for synthetic test data during development.

Exit: local event creates one enrollment, renders correctly, sends to the mail sink, and honors unsubscribe.

### 3. Implement locally: website capture and welcome

- Implement newsletter Lambda and authenticated ERPNext endpoint.
- Run the Lambda handler through a local HTTP adapter and route the development site's `/api/newsletter` to it; production continues to use CloudFront/API Gateway. Do not add a Next.js server-only route that disappears from the static export.
- Validate size, required names/email, allowed topic IDs, locale and explicit consent; keep destination sequence and provider configuration server-controlled.
- Update `src/components/Footer.tsx`: loading state, duplicate-click prevention, translated error/retry state, preserve entered data on failure, show success only after durable acceptance.
- Handle duplicate/retried submissions using the agreed subscription-cycle policy.
- Enroll welcome with the agreed one-minute behavior and missing-topic fallback.

Exit: full local browser -> local Lambda adapter -> local ERPNext -> mail sink flow passes.

### 4. Implement locally: completed journeys and imports

- Port onboarding at days 0/2/5/6 unless day 7 is explicitly selected; replace check-in/report placeholder links.
- Connect authenticated app lifecycle/consent events with event deduplication.
- Connect ScoreApp result events after inspecting the source mapping; preserve newsletter consent requirements. Marketing-contact status is not an opt-in.
- Keep two-email nurture disabled until its placeholder copy and duplicate subject are resolved.
- Resolve the quiz follow-up promise before enabling its result template.
- Prepare import tooling with dry-run counts, identity reconciliation, suppression-first ordering, and live hooks disabled. Unknown historical progress is held rather than replayed.

Exit: local journey tests and an import dry run pass with synthetic fixtures.

## Local acceptance gate — before deployment

Test the real integration boundaries, not only mocked frontend success responses:

1. **Happy path:** English and Bulgarian website flows persist one subscriber with the correct topics/preferences; welcome is delivered to the sink after its configured delay.
2. **Input/error behavior:** invalid payloads, no consent, ERPNext outage, API timeout, and provider failure produce the intended durable state and retry behavior. The website never claims acceptance if nothing durable accepted the signup.
3. **Duplicate handling:** double click, replayed POST, repeated app event, overlapping worker runs, and browser retry after lost response do not create duplicate enrollment/step sends.
4. **Consent:** unknown/opted-out recipients are excluded; newsletter-only and global unsubscribe behave correctly; withdrawal during a delay suppresses the due step; event replay cannot overwrite newer opt-out history.
5. **Scheduling:** welcome minute delay and onboarding/nurture offsets follow the action graph; test future time through an injectable clock rather than waiting six days. Test downtime/catch-up, restart, timezone boundaries, and ambiguous provider acceptance.
6. **Content:** names/topic fallbacks, subjects, preview text, links, images, locale selection, and unsubscribe work; no unresolved HubSpot tokens or check-in placeholders remain in enabled templates.
7. **Import:** suppression-first dry run creates no outbound messages, does not restart completed journeys, and preserves or holds in-flight enrollments according to evidence.
8. **Build/repository checks:** lint, relevant Lambda/unit/integration tests, meaningful browser tests, source/secret checks, production static build and export validation. Use existing package scripts where applicable; production endpoint validation belongs after deployment when it depends on the new endpoint.

Record commands, environment versions, results, and any agreed behavior deviations. No deployment until this gate passes.

## Deploy — after local acceptance

Follow [the AWS runbook](aws-static-deployment.md) and the ERPNext host's deployment process. Profile `xheal-staging` targets the **production website account**; do not assume a staging environment exists.

1. Back up ERPNext configuration/data needed for rollback; deploy schema/app and worker with automated enrollment/sending gated to internal test recipients.
2. Install restricted credentials in the secret store and configure the chosen email provider; verify sender domain authentication and provider event verification.
3. Deploy/version the newsletter Lambda, permissions, API Gateway route `POST /api/newsletter`, throttling and operational logging. Existing CloudFront `/api/*` routing should cover it; verify actual routing and no caching.
4. Deploy the validated static website export, retain previous release artifacts, and invalidate affected CloudFront paths according to the runbook.
5. Keep an explicit deployment manifest containing website revision, Lambda version/alias, Frappe app revision/migrations, sequence/template versions, and configuration names (not secret values).

Deployment is not completion: run the deployed acceptance gate next.

## Deployed acceptance gate — before audience activation

Use dedicated internal test addresses and real HTTPS endpoints:

- Subscribe through `https://xheal.ai` in both supported website locales. Confirm CloudFront -> API Gateway -> Lambda -> ERPNext correlation and exactly one persisted enrollment.
- Receive the actual welcome in a controlled inbox; verify sender/reply-to, rendered assets/links, first-name/topic fallback, and subscription-specific unsubscribe.
- Repeat the request and verify duplicate protection in the deployed database and delivery log.
- Exercise deployed retry/failure behavior through controlled test configuration; check HTTP responses and logs without disrupting unrelated live services.
- Verify newsletter-only opt-out and global suppression stop subsequent automated sends.
- Run app and quiz event fixtures through their deployed endpoints with provider delivery restricted to internal recipients.
- Use a clearly separate accelerated test sequence to exercise multi-step scheduling end to end; confirm the real sequence retains approved delays. Also observe the real one-minute welcome timing.
- Verify provider delivery/bounce/complaint callbacks with controlled provider test events and confirm pending-send suppression.
- Run static routing/export and production checks; verify no secret is present in browser requests, exported assets, or logs, and API responses are not cached.
- Check queue health, scheduler execution, failed/ambiguous sends, and operational visibility.

Record deployed URLs, revision/version identifiers, test event IDs, results, and unresolved issues without publishing subscriber data.

## Audience cutover and observation

- Import preferences/suppressions first, then contacts and justified enrollment progress with sending disabled.
- Record a cutover timestamp and reconcile late HubSpot preference/delivery updates. Confirm whether its expired license already prevents sending; saved On status is insufficient.
- Switch the website/app/ScoreApp event producers and disable overlapping HubSpot automation at the agreed boundary.
- Activate completed journeys only after the deployed gate passes. Keep nurture and unfinished quiz follow-ups off.
- Observe signup acceptance, expected sends, queue delay, failures, bounces/complaints and duplicate prevention during an agreed observation window; cover later onboarding steps as they become due.

### Rollback

Pause enrollment/dispatch using server-side feature gates, preserve accepted subscriptions and ledger records, and roll back website/Lambda/Frappe revisions only where schema-compatible. Do not discard accepted signups or blindly replay ambiguous sends. Do not restore the old footer's false-success behavior: retain a working capture endpoint or display a clear unavailable state. Re-enable HubSpot only if entitlement/delivery is verified and reconciliation prevents overlap. Drain/reconcile accepted work before resuming.

## Completion criteria

- Durable HubSpot source exports exist and source-to-target mappings are recorded.
- Local acceptance passed before deployment, and deployed acceptance passed after deployment.
- Website accepts real signups into ERPNext with accurate UI feedback.
- Completed journeys deliver approved content with working preference controls and retry-safe tracking.
- Existing opt-outs and sequence progress are preserved; no unintended historical replay.
- Operational owner, credential rotation, failure handling, deployment and rollback instructions are documented.

## Execution record

| Stage | Status | Evidence |
|---|---|---|
| HubSpot read-only audit | Complete for stated scope | Linked audit document |
| Save audit and implementation plan | Complete | These two documents |
| ERPNext inspection | Complete for stated scope | Linked environment audit; repository/pipeline still to locate |
| HubSpot durable raw export | Pending | Export destination needed |
| Local implementation and acceptance | Pending | |
| Deployment | Pending; gated on local acceptance | |
| Deployed acceptance | Pending; required after deployment | |
| Audience cutover and observation | Pending; gated on deployed acceptance | |

### First implementation slice — 2026-09-09

Branch `feat/erpnext-newsletter` adds a validated Lambda handler contract, a
localhost-only persistent fixture adapter, English/Bulgarian form submission,
explicit consent, loading/error/retry states, and a production-static-export
review runner. See [local review instructions](newsletter-local-development.md).

Verified: five newsletter API/store tests, three Chromium browser tests (both
locales plus error/retry), existing 19 infrastructure tests, and production build.
The local fixture records welcome enrollment timing but does not run sequences,
create ERPNext contacts, or send mail. The full local acceptance gate remains
pending until the actual ERPNext app and mail sink are connected.

The initial Next development runner hit an English redirect loop; the review
runner now uses the existing static export server and CloudFront routing emulator,
which passed both locale browser flows. The development middleware issue was not
diagnosed or changed as part of this slice.
