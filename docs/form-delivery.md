# Website form delivery

Professional demo and clinic requests share `LeadForm` and
`src/lib/leads.ts`. Fields remain present after failure; submission is locked
while pending and aborts after 15 seconds. HTML fallbacks, empty responses,
errors and non-2xx responses do not produce a success state.

## Professional demo email

The default professional form submits to `POST /api/demo`, using the same
submit-in-place pattern as the newsletter. Practice name and work email are
required; the message is optional. The server sends the request to
`support@xheal.ai` through Amazon SES and sets Reply-To to the requester's email.
It reports acceptance only after SES returns a message ID and the delivery
ledger records it. The confirmation says the team will arrange a demo time.

See [demo-delivery.md](demo-delivery.md) for infrastructure, local live testing
and retry handling. Explicit legacy HubSpot or JSON endpoint configuration is
still supported. Set `NEXT_PUBLIC_EARLY_ACCESS_ENDPOINT=/api/demo` to prefer
the email handler when legacy HubSpot identifiers are present.

The newsletter signup has been removed from both audiences' footers. Its
separate `NewsletterSignup` component and API remain available; UI regression
tests mount the component only in the isolated test fixture.

## Optional HubSpot form overrides

The dedicated newsletter adapter uses HubSpot. For legacy `LeadForm` overrides,
Configure the public build-time values in `.env.local` for development and
GitHub Actions repository variables for deployment (see `.env.example`):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_HUBSPOT_PORTAL_ID` | Public portal ID |
| `NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_ID` | Newsletter form |
| `NEXT_PUBLIC_HUBSPOT_NEWSLETTER_SUBSCRIPTION_ID` | Communication subscription type for newsletter consent |
| `NEXT_PUBLIC_HUBSPOT_PROFESSIONAL_FORM_ID` | Provider access form |
| `NEXT_PUBLIC_HUBSPOT_CLINIC_FORM_ID` | Listing, claim and correction form |

Form fields must accept the contact properties `email`, `company` and optional
`message` for professional requests, and `website` and `message` for clinic
requests. A professional form override must notify `support@xheal.ai` through
its own workflow. The request's listing slug,
requester role (member/visitor or practice representative) and request type are
included in `message`, preserving the existing HubSpot field contract. Only the
representative branch offers profile confirmation; either branch can suggest a
listing, request a correction or ask about a connection. These are requests for
review, not automatic verification. If the actual HubSpot embed uses different property names
or additional required fields, adapt those mappings from the embed details.

The adapter sends explicit processing consent and newsletter communication
consent when a subscription type is configured. It omits tracking cookies and
query strings from HubSpot page context. HubSpot's documented JSON receipt
(`inlineMessage` or `redirectUri`) confirms form acceptance, not inbox delivery.

After configuration, submit designated test addresses for each form. Verify
the contact and correct form activity, subscription/confirmation state, list or
workflow assignment, and the actual follow-up email in HubSpot. No live receipt
verification is claimed from mocked/unit tests.

`npm run test:forms` builds an isolated export with fake public identifiers and
intercepts every submission. Chromium/WebKit scenarios cover required
consent, the pending lock, a valid receipt, a malformed receipt, retained values,
timeout/retry, listing identity, both requester roles and data-minimized acceptance events. The normal
browser suite covers the unconfigured email-draft and no-JavaScript paths.

The same isolated build mounts `tests/fixtures/clinic-handoff-page.tsx` at a
temporary `/validation-handoff` route to test sharing links, expiry, missing
configuration and the retained newsletter component. `finally` removes that source route; a guard rejects normal builds
if an interrupted process leaves it behind. Run this script separately from
normal builds. The synthetic origin is `https://app.example.test`, intercepted by
Playwright. The fixture never changes `src/data/clinic-connections.json`.

Professional follow-up should cover the practice workflow, current readiness,
setup and commercial terms before provisioning. Newsletter cadence is not
promised in the current copy. The owner still needs to supply routing and
follow-up responsibility when activating the HubSpot forms.

## Optional existing JSON endpoint

`NEXT_PUBLIC_NEWSLETTER_ENDPOINT`, `NEXT_PUBLIC_EARLY_ACCESS_ENDPOINT` or
`NEXT_PUBLIC_CLINIC_REQUEST_ENDPOINT` takes precedence for that form. They receive
JSON with `email`, optional `company`, `website`, `message`, and `source`.
Professional requests also include `practice` and `consent: true`.
The endpoint must support the site's CORS origin and return
`{"accepted":true}` **after durable acceptance**. It must perform its own input
validation, abuse controls and downstream delivery. The dormant band-preorder
Lambda is a different contract and is not used for these forms.

## Unconfigured clinic form

An unconfigured clinic request explicitly opens an email draft to `support@xheal.ai`. The screen
tells the visitor that the website has not sent the request and that they need
to send the draft. This path never emits a confirmed-receipt event.

All configuration is resolved during static build; rebuild/redeploy after
changing public IDs. Keep HubSpot private-app tokens and Resend keys out of
browser environment variables.
