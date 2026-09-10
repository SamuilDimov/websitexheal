# Professional demo email

The demo form sends practice name, work email, optional message and processing
consent to `/api/demo`. It uses the existing CloudFront `/api/*` origin and API
Gateway, with a dedicated `xheal-website-demo` Lambda.

## Delivery

- Amazon SES in `eu-central-1`, using the existing verified `xheal.ai` domain
  and `hello@xheal.ai` sender identity. This account has production sending enabled.
- From: `xHeal <hello@xheal.ai>`.
- To: `support@xheal.ai`, fixed in both the handler and its IAM policy.
- Reply-To: the requester's work email.
- Subject: `New demo request: <practice name>`.
- Body: practice name, work email, full optional message and the consent statement.

The server validates the required fields, optional message length and consent.
Only CloudFront requests with the existing origin token are accepted. The
browser receives `{"accepted":true}` only after SES returns a message ID and
the DynamoDB ledger stores acceptance. This confirms the sending service's
acceptance; inbox receipt is a separate check.

`xheal-demo-requests` stores a hash of the email payload, processing state,
ownership token, SES message ID and 24-hour expiry. It does not store practice
names, work emails or messages. Identical accepted requests return
`alreadyAccepted: true`; concurrent submissions cannot send twice. Definite
SES rejections release the claim for retry. Ambiguous transport failures stay
`UNKNOWN`, or `SUBMITTING` if the process is interrupted, for reconciliation.
Check SES delivery information before removing an uncertain ledger entry.

## Infrastructure and releases

`infra/aws/demo-stack.yaml` provisions the Lambda, log group, limited IAM role,
DynamoDB ledger and API route. It reuses the newsletter's private artifact
bucket and origin-token secret. No Resend key is needed.

```sh
npm ci --prefix infra/aws/lambda/demo
aws sso login --profile xheal-staging
node scripts/bootstrap-demo.mjs
```

Bootstrap also applies the demo route's throttle and grants the existing
GitHub deployment role permission to release this Lambda. Regular releases
run `scripts/deploy-demo.mjs`, then probe invalid input before uploading the
website. Both actions are part of `.github/workflows/deploy-aws.yml`.

The email API was activated before the website release. Subsequent merges to
`main` deploy the handler and website together through the AWS workflow.

## Local review

```sh
npm run dev:demo:live
```

This builds the site and serves it at `http://127.0.0.1:3110`. Demo requests
are forwarded to the real `/api/demo` endpoint and send email to support.
Set `DEMO_LOCAL_PORT` to use another port and `DEMO_STATIC_PORT` to choose
the internal static-server port.

`npm run dev:demo` is explicitly a non-sending development mode. It saves
messages to ignored `.local/demo/requests.jsonl` and returns a clearly marked
preview receipt. Preview and duplicate receipts do not emit conversion events.

For an already-built site, run `node scripts/dev-demo.mjs --live`. A plain
`npm start` serves static assets only and cannot send form requests.

## Checks

Live verification on 2026-09-10: the owner's saved `test` demo request was
submitted through the local live proxy and received HTTP 200 with
`{"accepted":true}`. The production ledger records `ACCEPTED` with SES message
ID `010701a08d7a6f59-fd5cb8df-67a7-4c31-a0f8-142d287bc13e-000000`.
SES message-insights are unavailable because Virtual Deliverability Manager
is not enabled, so mailbox receipt has not been independently checked.
The live browser flow was also checked in WebKit: it displayed the confirmation
card, and an identical replay used the existing acceptance without sending a
second email or recording another conversion.

- `npm run test:infra`: input validation, SES payload, receipt validation,
  definite failures, uncertain outcomes and duplicate handling.
- `npm run test:unit`: frontend JSON/HubSpot contracts and explicit receipts.
- `tests/demo-form.spec.ts`: required fields, optional message, pending lock,
  failures, retained values and preview receipts, using intercepted requests.
- `npm run test:forms -- tests/lead-forms.configured.spec.ts`: legacy integration
  compatibility, including the professional message field.
