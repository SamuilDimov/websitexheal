# HubSpot-first newsletter implementation

Updated 2026-09-09. Branch: `feat/erpnext-newsletter`.

**Release update:** the production backend is now provisioned and verified at
`https://xheal.ai/api/newsletter`. The CI workflow deploys it before the website.
See [production deployment](newsletter-deployment.md) for current infrastructure
and rollout status. Earlier “not deployed” notes below record the pre-rollout
audit/test stage; PR #10 tracks the subsequent website release.

## Rebase and live local review

Rebased onto main `932c3d2` (website redesign). Kept its closing/footer layout,
audience behavior and professional/clinic forms. The newsletter integration now
lives in `src/components/NewsletterSignup.tsx`, mounted by the redesigned footer.
Main publishes English only; the backend still validates Bulgarian consent.

`NEWSLETTER_TEST_EMAIL=<controlled-address> npm run dev:newsletter:live` starts
an explicit live HubSpot mode on localhost:3105. Its on-page notice identifies
the permitted recipient, and it shares the CLI live-test ledger to avoid replaying
prior accepted signups. Default `npm run dev:newsletter` still simulates HubSpot.
See [local instructions](newsletter-local-development.md).

Verified after rebase: 15 newsletter tests, 20 infrastructure tests, 10 main-branch
unit tests, 2 enabled-locale/retry browser tests, 4 configured lead-form browser
tests (newsletter, professional, clinic), lint, source checks, production build,
and export validation. No additional email was submitted during these automated
checks; live mode is started for the user to perform the inbox check.

## Current decision

HubSpot is the active contact/subscription and sequence provider. The earlier
license-expired report was corrected by the user. Authenticated inspection found
email sending authorized, not a trial, 7/20,000 credits used, no hard limit, and no
active account warnings. This does not replace an actual recipient delivery test.

ERPNext remains a future adapter. Its initial Frappe scaffold under `infra/frappe`
is unfinished and unverified: Docker setup was interrupted before successful
provisioning. Do not deploy or enable it. There is no dual write or second sender.

## HubSpot changes applied and verified

- Portal `243431966`.
- Preserved existing `health_journey_segment` values:
  `everyday_wellness__balance`, `active__training_focused`, `reset__rebuild`.
- Added `chronic` (Living with a chronic condition), `optimize` (Optimizing health &
  performance), and `understand` (Understanding my body better).
- Added this optional property to published **Newsletter Step 1 – Site – Footer**,
  form `5e0f75b5-f518-46ae-b13c-f74fd1bbec1d`. Verified the published API definition
  contains email, firstname, lastname, and all six topic options, with no topic
  default selected.
- Kept existing form consent settings and historical options. The website sends
  the explicit newsletter consent actually checked by the visitor.
- The existing Newsletter – Welcome workflow `3010053819` remains on: submission
  -> one-minute delay -> email `264053933811`. Re-enrollment is on.
- No second form submission is required: topics now arrive on the same submission
  that triggers the welcome. Step 2's legacy form was not republished.

The website submits at the final consent/topics step, not when advancing from
name/email to topics. One request avoids a partially completed signup triggering
welcome before topics are known.

## Implementation

`POST /api/newsletter` validates the request, then calls the HubSpot **public Forms
submission endpoint**. It requires no HubSpot private-app credential. Portal/form
IDs and subscription ID `1085540606` are server-controlled constants.

Payload includes names, normalized email, semicolon-separated approved topic
values, canonical page context, processing consent and newsletter-only
communication consent. No onboarding opt-in is inferred. Empty topics omit the
property instead of clearing an existing value.

The Lambda protects its origin with the existing CloudFront origin token and
stores deduplication state in DynamoDB. The static browser receives no secret.
The current HubSpot welcome template is English; the website's Bulgarian consent
is submitted in Bulgarian, but this change does not create a Bulgarian HubSpot
email journey.

### Retry policy

The key is SHA-256(form ID + normalized email). No raw contact payload is stored
in DynamoDB. These deterministic hashes are pseudonymous, not anonymous data.

- Conditional claim before calling HubSpot: `SUBMITTING`.
- HubSpot success plus durable ledger update: `ACCEPTED`.
- Repeat of an accepted address: return `alreadyAccepted`, do not resubmit.
- Known explicit rejection (selected 4xx/429): release claim so a corrected retry
  is possible.
- Timeout, 5xx, process interruption, or failure recording an accepted result:
  block automatic replay and reconcile. `UNKNOWN`/`SUBMITTING` are never expired
  automatically; expiry could send a duplicate welcome.

An earlier accepted signup is not proof the contact is still subscribed. The
duplicate UI explicitly says no additional welcome was sent and directs previous
unsubscribers to `hello@xheal.ai` to rejoin. Intentional re-subscription and topic
updates are separate future flows; replaying this endpoint does neither.

To reconcile: inspect the exact submission/contact/workflow history in HubSpot
for the attempt time. Mark accepted only with evidence. Remove a claim only after
confirming non-acceptance. Do not delete accepted tombstones during routine
rollback. Maintain an agreed retention/deletion process for contact erasure.

### Validation probe finding

A controlled API probe with the deliberately invalid address `not-an-email`
returned HTTP 200. HubSpot recorded the other fields and consent but showed **No
contact record**. The disposable submission `fd663fa4-7147-488e-bb64-68d2e7a88cc8`
was inspected and deleted; HubSpot confirmed deletion. No valid email recipient
was used in this probe. It verifies field mapping but not contact creation,
subscription, enrollment, or delivery. It also confirms why our own input
validation and a real end-to-end test are necessary: HTTP 200 alone is insufficient
evidence of downstream CRM/delivery behavior.

## Local review

```sh
npm ci --prefix infra/aws/lambda/newsletter
npm run test:newsletter
npm run dev:newsletter
```

The review server at `http://localhost:3105` uses the real HubSpot payload builder
and persistent local claim ledger, with a **simulated HubSpot transport**. No live
submission or email is sent. Exact outgoing payloads are available in the saved
synthetic records at `/__newsletter-preview`. Local claims are in
`.local/newsletter/hubspot-ledger.json`; use a fresh synthetic address for a new
signup test. The old preview file may contain prior records without a payload.

```sh
NEWSLETTER_LOCAL_E2E=1 PLAYWRIGHT_BASE_URL=http://localhost:3105 npx playwright test tests/newsletter-local.spec.ts --project=chromium
```

## Deployment preparation (not deployed)

`infra/aws/newsletter-stack.yaml` provisions a retained/PITR DynamoDB table,
restricted Lambda role, log group, versioned Lambda alias, and route/integration
on existing API Gateway `7lykqeemra`. CloudFront already forwards `/api/*` with
caching disabled. Validate and apply route throttling on the existing API stage
without replacing settings for `/api/preorder`.

Package `index.mjs`, `hubspot.mjs`, `dynamo-ledger.mjs`, `package.json`, and the
production dependencies from `npm ci --omit=dev` in the Lambda directory. Upload
the zip under an immutable hash-based key to a **private deployment artifact
bucket**, not the website delivery bucket. Supply CodeBucket/CodeKey parameters.

OriginTokenSecretArn must point to a secret with JSON key `originToken` equal to
the existing CloudFront API origin header. Transfer it server-side without logging
it. CloudFormation must be permitted to resolve that specific secret; Lambda
does not need broad Secrets Manager access. Never put the token in Git or CLI
arguments visible in logs. The public Forms endpoint requires no HubSpot API key.

The release gate remains:
1. Pass local adapter/browser/build/export checks.
2. Submit through the adapter using a user-designated internal test address;
   verify HubSpot contact, exact topics, newsletter opt-in, single enrollment and
   received welcome; replay and verify no extra submission/enrollment.
3. Deploy infrastructure and website, retaining the previous versions.
4. Repeat through `https://xheal.ai` using another agreed test address; inspect
   API/ledger/HubSpot results and the received email/unsubscribe link.

Do not mark delivery complete from an HTTP 200 or workflow On status. Review
CloudWatch `newsletter_submission_failed` events and pending/unknown claims;
configure an operational alert before audience rollout. On rollback, retain the
ledger and avoid restoring the previous false-success frontend.

## Outstanding

### Verified implementation checks

- 13 newsletter API/adapter/ledger tests passed.
- English and Bulgarian browser tests passed through the updated local HubSpot
  transport simulator, including exact outgoing topic/consent payloads and repeat
  signup deduplication. The error/retry browser test passed in a separate rerun
  after the combined command timed out during its third case.
- ESLint, source checks, production static build, and static-export checks passed.
- AWS CloudFormation `validate-template` accepted `newsletter-stack.yaml`.
  This is syntax/structure validation, not a deployed integration test.

Run the gated live test after choosing an internal recipient:

```sh
node scripts/test-newsletter-hubspot.mjs <approved-internal-email> en
```

It calls the real API handler/payload builder with a durable local live-test
ledger. It creates/updates a real HubSpot contact and can send the welcome.
Choose a separate recipient for the later deployed test: the local ledger and
production DynamoDB ledger are separate. Do not use an existing customer's email.

### Remaining gates

- User inbox confirmation of the test sent to `nikolay@xheal.ai` (see results below).
- Final received-email/unsubscribe review before rollout.
- Packaging, origin-token secret provisioning, route throttling and AWS rollout.
- Deployed verification and actual inbox/unsubscribe check.
- ERPNext migration and dual-write/opt-out synchronization are deferred.

### Controlled live tests

The user selected `hello@xheal.ai`, then explicitly requested verification at
`nikolay@xheal.ai` or `nickcarstoucher@gmail.com`; the second test used
`nikolay@xheal.ai`. No test was submitted to the Gmail alternative.

| Recipient | HubSpot contact | Observed result |
|---|---|---|
| `hello@xheal.ai` | `418153721563` (existing record updated) | All three current topic values; newsletter Subscribed, onboarding Not Specified; one form activity and welcome email. Recipient event details show Sent via Newsletter – Welcome and Delivered on September 9, 2026 at 5:19 PM in the email UI's timezone. |
| `nikolay@xheal.ai` | `549611606734` (created by the form) | All three current topic values; contact activity shows form submission at 10:32 PM GMT+1 and welcome email sent at 10:33 PM GMT+1 on September 9, 2026. User inbox confirmation pending. |

Both tests ran through `scripts/test-newsletter-hubspot.mjs`, the validated handler,
the actual Forms endpoint and durable local live-test ledger. Repeating the hello
test returned `alreadyAccepted: true`, without a second upstream request. These
tests used names “xHeal Newsletter test”, so the selected existing hello contact's
name was updated as part of the requested signup test.

The email identity is `hello@xheal.ai`, subject **Welcome to xHeal: here’s what to
expect**. HubSpot delivery events are not proof of visible inbox placement. The
AWS website/API deployment is still pending the received-email review. A Lambda
zip was prepared locally; no stack, API route, or website release was deployed.
