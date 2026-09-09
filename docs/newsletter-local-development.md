# Newsletter local review

Branch: `feat/erpnext-newsletter`.

Current provider direction: [HubSpot first, ERPNext deferred](hubspot-newsletter-implementation.md).
Install Lambda dependencies with `npm ci --prefix infra/aws/lambda/newsletter`
before running the expanded API test suite.

## Start

Use Node.js 22+ to match the updated main branch dependencies.

### Live HubSpot review (real contact and welcome email)

```sh
NEWSLETTER_TEST_EMAIL=nickcarstoucher@gmail.com npm run dev:newsletter:live
```

Open <http://localhost:3105/#sign-up>. The footer displays a **Live HubSpot test**
notice with the permitted address. Enter your actual name, that address, topics,
and consent. This creates/updates a real HubSpot contact and triggers the existing
newsletter welcome email after roughly one minute. It does **not** enroll you in
the app-onboarding journey or the disabled newsletter nurture sequence.

The runner accepts only `NEWSLETTER_TEST_EMAIL` in live mode. You can select
another controlled address when restarting it. The same live ledger as the CLI
test is used: `hello@xheal.ai` and `nikolay@xheal.ai` were already accepted in earlier
tests and will not send another welcome from this local ledger. The Gmail address
above was user-approved but not submitted by our earlier tests. Do not clear the
ledger just to retry; use a fresh controlled address for a genuinely new test.

Main currently publishes English only; Bulgarian payload/consent validation remains
covered by API tests, but there is no Bulgarian page to test locally in this build.
The website's latest footer/closing design from main is retained. The signup lives
in `src/components/NewsletterSignup.tsx`, and professional/clinic forms still use
main's existing `LeadForm` implementation.

### Simulated review (no email)

```sh
npm run dev:newsletter
```

Open <http://localhost:3105/#sign-up>.
Use a synthetic address such as `review@example.com`. Enter names/email, choose
topics, explicitly agree to receive the newsletter, and submit.

The success message explicitly says this is a local test. Inspect persisted
contacts and welcome enrollment previews at
<http://localhost:3105/__newsletter-preview>.

Records survive restart in `.local/newsletter/preview.json`, which is ignored by
Git. The local single-process store deduplicates by normalized email and keeps
the original record on replay. To test a new enrollment use a new synthetic
address. Local preview records must not be imported as real subscriber consent.

This slice tests real HTTP submission, the HubSpot payload builder and durable
local acceptance, **not an ERPNext connection or email delivery**. It simulates
HubSpot acceptance and stores the exact outgoing payload alongside the local
contact. The preview records a welcome due one minute later but does not dispatch
it. Production uses the HubSpot adapter with a DynamoDB claim ledger; real
recipient verification and deployment remain gated as documented in the linked plan.

The command builds the production static export, then starts the existing static
server/CloudFront routing emulator on 3106 and proxies requests through 3105.
Both servers bind to loopback. Restart the command to rebuild after edits;
there is no hot reload in this review mode. Set `NEWSLETTER_LOCAL_PORT` to
use another pair of ports. Stop with Ctrl-C. Ordinary `npm run dev` does not
start the newsletter adapter.

## Verify

```sh
npm run test:newsletter
NEWSLETTER_LOCAL_E2E=1 PLAYWRIGHT_BASE_URL=http://localhost:3105 npx playwright test tests/newsletter-local.spec.ts --project=chromium
```

The API suite checks validation, consent, origin protection, unavailable
persistence, waiting for durable acceptance, and concurrent local retries across
a store restart. Browser tests check English/Bulgarian signup through the actual
local endpoint and error/retry UI behavior.

## Next implementation dependency

Provide the ERPNext URL, installed version, hosting/custom-app support, and app
repository. Then implement the real transactional Contact/preferences/enrollment
endpoint, secret retrieval, sequence worker, templates, preference links, and
mail-provider integration. Repeat local tests with local ERPNext and a mail sink
before deployment, then verify the deployed path with internal recipients.

See [the full plan](erpnext-email-migration-plan.md). The current local fixture
does not complete the plan's ERPNext or delivery acceptance gates.
