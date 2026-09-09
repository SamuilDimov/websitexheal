# Newsletter production deployment

## Architecture and audience

The website calls same-origin `POST /api/newsletter`. CloudFront forwards it to
the existing API Gateway; a Node.js Lambda validates the request, claims it in
DynamoDB, and submits to the existing public HubSpot form. HubSpot runs the
one-minute newsletter welcome workflow. No HubSpot private-app key is used.

**Production has no recipient allowlist or domain restriction.** The local
`NEWSLETTER_TEST_EMAIL` setting is used only by the local review runner and is
not present in the Lambda configuration. Production accepts valid addresses with
the required names and explicit newsletter consent. Email acceptance is not a
guarantee of inbox placement: HubSpot's unsubscribe, bounce and other suppression
rules still apply.

Accepted addresses are not automatically resubmitted. Repeated clicks/retries do
not resend welcome or silently reactivate prior opt-outs. Intentional
re-subscription/topic updates remain a separate flow; the duplicate response
directs the visitor to the team. No app-onboarding opt-in is inferred.

## Provisioned backend — 2026-09-09

| Resource | Value |
|---|---|
| AWS account/profile | `569380617479` / `xheal-staging` |
| Region | `eu-central-1` |
| CloudFormation stack | `xheal-website-newsletter` |
| Lambda / alias | `xheal-website-newsletter:live` |
| Initial verified alias version | `2` (CI publishes subsequent versions) |
| DynamoDB | `xheal-newsletter-submissions`, retained, PITR enabled |
| API Gateway | `7lykqeemra`, `POST /api/newsletter` |
| API route throttling | 5 requests/sec, burst 10 |
| Artifact bucket | `xheal-website-deploy-569380617479`, private, versioned, encrypted |
| Origin-token secret | `xheal/website/newsletter-origin` |
| Failure metric/alarm | `XhealWebsite/NewsletterSubmissionFailures` / `xheal-newsletter-submission-failures` |

The secret matches the existing CloudFront API-origin header. Bootstrap transfers
it through an owner-readable temporary CLI input file outside the repository,
removed in `finally`; its value is not logged or passed as a CLI argument. The
stack resolves it into the encrypted Lambda environment. No customer-facing
JavaScript receives it. The failure alarm is visible in CloudWatch; no external
notification destination has been configured.

## Release process

1. One-time/admin provisioning: install the Lambda package dependencies, then run
   `AWS_PROFILE=xheal-staging node scripts/bootstrap-newsletter.mjs`.
2. Subsequent push-to-main deployments install/test the newsletter package and run
   `node scripts/deploy-newsletter.mjs` before uploading website files.
3. The release script checks AWS account and provider/table configuration, packages
   only production Lambda files/dependencies, publishes a version and advances
   `live`. It then probes the public API with an invalid empty request, requiring
   a JSON 400 before allowing the website upload. This probe creates no contact.
4. The existing workflow uploads static assets/site, publishes routing, invalidates
   CloudFront, and verifies the deployed distribution.

The deploy role has only the additional Lambda configuration/code/version/alias
permissions needed for this newsletter function. Infrastructure changes still use
the administrator-managed stack. Because releases advance the alias outside
CloudFormation, coordinate future stack changes with the current alias/version;
do not assume the original stack version is the latest production version.

## Verification performed before website merge

- Stack reached CREATE_COMPLETE; release script successfully advanced `live` to 2.
- Public invalid-request probe returned JSON 400 without creating a contact.
- A controlled POST to `https://xheal.ai/api/newsletter` for the previously
  approved `hello@xheal.ai` returned 200 `{accepted:true}` and `cache-control:no-store`.
- Repeating that POST returned 200 `{accepted:true,alreadyAccepted:true}`.
- This was an actual CloudFront/API Gateway/Lambda/DynamoDB/HubSpot request,
  not the local simulator. Website upload follows only after CI and squash merge.
- Previous local real-HubSpot tests verified newsletter-only consent, topics,
  welcome send, and HubSpot delivery reporting. Inbox placement is distinct from
  provider acceptance/delivery reporting.

The two initial 3D pixel/timing failures also reproduced on clean main. A
controlled clock now freezes animation during screenshots and advances in small
steps, keeping the existing movement/color/layout assertions intact. All ten
device tests passed locally after that test-harness change. No production device
animation was altered.

For final merge/deployment run IDs and live website acceptance, see PR #10's
deployment comments: https://github.com/xheal/xheal-website/pull/10.

## Rollback and reconciliation

Keep the DynamoDB ledger on rollback. For a backend rollback, point `live` to the
previous known-good published version, then repeat the non-sending validation
probe. Restore matching website artifacts if needed; avoid restoring the original
false-success newsletter handler.

Inspect failure logs and ledger states `UNKNOWN`/`SUBMITTING` alongside HubSpot
submission history before replaying anything. A timeout may have been accepted
upstream. Do not automatically expire these claims or delete accepted tombstones
as a retry mechanism. See `hubspot-newsletter-implementation.md` for the ledger
contract. ERPNext remains deferred and receives no production writes or sends.
