// Explicit opt-in live test: sends a real form submission and triggers HubSpot's welcome.
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { CONSENT_VERSION, createNewsletterHandler } from "../infra/aws/lambda/newsletter/index.mjs";
import { createHubspotSubmit } from "../infra/aws/lambda/newsletter/hubspot.mjs";
import { createLocalLedger } from "./newsletter-local-ledger.mjs";

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/test-newsletter-hubspot.mjs <approved-internal-email> [en|bg]");
  process.exitCode = 1;
} else {
  const token = randomUUID();
  const handler = createNewsletterHandler({
    originToken: token,
    submit: createHubspotSubmit({ ledger: createLocalLedger(resolve(".local/newsletter/hubspot-live-test-ledger.json")) }),
  });
  const response = await handler({
    requestContext: { http: { method: "POST" } },
    headers: { "content-type": "application/json", "x-xheal-origin-token": token },
    body: JSON.stringify({ firstName: "xHeal", lastName: "Newsletter test", email, topics: ["chronic", "optimize", "understand"], locale: process.argv[3] ?? "en", consent: true, consentVersion: CONSENT_VERSION }),
  });
  console.log(`HTTP ${response.statusCode}: ${response.body}`);
  if (response.statusCode !== 200) process.exitCode = 1;
  else console.log("Now verify the contact, topics, newsletter consent, single workflow enrollment and received email in HubSpot/the test inbox. HTTP 200 alone does not prove delivery.");
}
