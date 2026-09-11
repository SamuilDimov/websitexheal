import assert from "node:assert/strict";
import test from "node:test";
import { createProviderHandler, providerEmail, MAX_BODY_BYTES } from "./index.mjs";

const originToken = "test-origin-token";
const details = { company: "Test Provider", website: "https://provider.example.com/", email: "practice@example.com", message: "Listing: test-provider\nPlease update our address.", consent: true };
function event(body = details, overrides = {}) {
  return {
    rawPath: "/api/provider-request",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-xheal-origin-token": originToken },
    requestContext: { http: { method: "POST", path: "/api/provider-request" } },
    ...overrides,
  };
}

test("provider requests validate their contact, public website and consent before delivery", async () => {
  const handle = createProviderHandler({ originToken, submit: async () => assert.fail("Invalid input must not send email") });
  const invalid = [null, [], {},
    ...["", "  ", 42, "x".repeat(161), "Provider\nBcc: other@example.com"].map(company => ({ ...details, company })),
    ...[undefined, "", "provider.example.com", "javascript:alert(1)", "ftp://provider.example.com", "https://user:password@provider.example.com", "https://provider.example.com/\n", "https://provider.example.com/a b", "x".repeat(501)].map(website => ({ ...details, website })),
    ...["", "invalid", "test@example.com\r\n", "x".repeat(255)].map(email => ({ ...details, email })),
    ...[null, 42, "x".repeat(4161), "hello\u0000"].map(message => ({ ...details, message })),
    { ...details, consent: false }, { ...details, consent: "true" }, { ...details, company_url: "https://spam.example.com" },
  ];
  for (const body of invalid) assert.equal((await handle(event(body))).statusCode, 400, JSON.stringify(body));
  assert.equal((await handle(event({}, { body: "{" }))).statusCode, 400);
  assert.equal((await handle(event({}, { body: " ".repeat(MAX_BODY_BYTES + 1) }))).statusCode, 400);
  assert.equal((await handle(event(details, { headers: {} }))).statusCode, 404);
  assert.equal((await handle(event(details, { requestContext: { http: { method: "GET" } } }))).statusCode, 405);
  assert.equal((await handle(event(details, { headers: { "x-xheal-origin-token": originToken, "content-type": "text/plain" } }))).statusCode, 415);
});

test("provider emails carry the website and listing note to the fixed support recipient", async () => {
  let payload;
  const handle = createProviderHandler({ originToken, submit: async details => { payload = providerEmail(details); } });
  const result = await handle(event({ ...details, company: " Test Provider ", to: "other@example.com", from: "attacker@example.com" }));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { accepted: true });
  assert.equal(payload.to, "support@xheal.ai");
  assert.equal(payload.from, "xHeal <hello@xheal.ai>");
  assert.equal(payload.reply_to, details.email);
  assert.equal(payload.subject, "Provider listing request: Test Provider");
  assert.ok(payload.text.includes(details.website));
  assert.ok(payload.text.includes(details.message));
  assert.ok(!payload.text.includes("demo"));
});

test("provider notes are optional and base64 JSON receives the same validation", async () => {
  let received;
  const handle = createProviderHandler({ originToken, submit: async details => { received = details; } });
  const withoutNote = { ...details };
  delete withoutNote.message;
  const result = await handle(event({}, { body: Buffer.from(JSON.stringify(withoutNote)).toString("base64"), isBase64Encoded: true }));
  assert.equal(result.statusCode, 200);
  assert.equal(received.message, "");
  assert.ok(providerEmail(received).text.includes("No note provided."));
});

test("provider confirmations distinguish failed, duplicate and preview deliveries", async () => {
  assert.equal((await createProviderHandler({ originToken })(event())).statusCode, 503);
  assert.equal((await createProviderHandler({ originToken, submit: async () => { throw new Error("SES unavailable"); } })(event())).statusCode, 503);
  const duplicate = await createProviderHandler({ originToken, submit: async () => ({ alreadyAccepted: true }) })(event());
  assert.deepEqual(JSON.parse(duplicate.body), { accepted: true, alreadyAccepted: true });
  const preview = await createProviderHandler({ originToken, submit: async () => {}, localPreview: true })(event());
  assert.deepEqual(JSON.parse(preview.body), { accepted: true, localPreview: true });
});
