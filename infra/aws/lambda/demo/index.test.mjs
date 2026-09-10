import assert from "node:assert/strict";
import test from "node:test";
import { createDemoHandler, demoEmail, MAX_BODY_BYTES } from "./index.mjs";

const originToken = "test-origin-token";
const details = { practice: "Test Practice", email: "practice@example.com", message: "Please show us document sharing.\nWe have two locations.", consent: true };
function event(body = details, overrides = {}) {
  return {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-xheal-origin-token": originToken },
    requestContext: { http: { method: "POST" } },
    ...overrides,
  };
}

test("requires the origin token, POST and JSON before sending", async () => {
  const submit = async () => assert.fail("Invalid requests must not send email");
  const handle = createDemoHandler({ originToken, submit });
  assert.equal((await handle(event(details, { headers: {} }))).statusCode, 404);
  assert.equal((await handle(event(details, { requestContext: { http: { method: "GET" } } }))).statusCode, 405);
  assert.equal((await handle(event(details, { headers: { "x-xheal-origin-token": originToken, "content-type": "text/plain" } }))).statusCode, 415);
});

test("requires practice, valid email and consent; bounds the optional free text", async () => {
  const handle = createDemoHandler({ originToken, submit: async () => assert.fail("Invalid input must not be delivered") });
  const invalid = [null, [], {},
    ...["", "  ", 123, "x".repeat(161), "Practice\nBcc: other@example.com"].map(practice => ({ ...details, practice })),
    ...["invalid", "", "test@example.com\r\n", "x".repeat(255)].map(email => ({ ...details, email })),
    ...[null, 42, "x".repeat(2001), "hello\u0000"].map(message => ({ ...details, message })),
    { ...details, consent: false }, { ...details, consent: "true" }, { ...details, company_url: "https://spam.test" },
  ];
  for (const body of invalid) assert.equal((await handle(event(body))).statusCode, 400);
  assert.equal((await handle(event({}, { body: "{" }))).statusCode, 400);
  assert.equal((await handle(event({}, { body: " ".repeat(MAX_BODY_BYTES + 1) }))).statusCode, 400);
});

test("sends all details only to support and uses the requester for Reply-To", async () => {
  let payload;
  const submit = async details => { payload = demoEmail(details); };
  const handle = createDemoHandler({ originToken, submit });
  const result = await handle(event({ ...details, practice: " Test Practice ", to: "other@example.com", from: "attacker@example.com" }));
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { accepted: true });
  assert.equal(payload.to, "support@xheal.ai");
  assert.equal(payload.from, "xHeal <hello@xheal.ai>");
  assert.equal(payload.reply_to, details.email);
  assert.equal(payload.subject, "New demo request: Test Practice");
  assert.ok(payload.text.includes(details.practice));
  assert.ok(payload.text.includes(details.email));
  assert.ok(payload.text.includes(details.message));
});

test("accepts an empty message and base64-encoded JSON", async () => {
  let received;
  const handle = createDemoHandler({ originToken, submit: async details => { received = details; } });
  const result = await handle(event({}, {
    body: Buffer.from(JSON.stringify({ practice: "Test Practice", email: details.email, consent: true })).toString("base64"),
    isBase64Encoded: true,
  }));
  assert.equal(result.statusCode, 200);
  assert.equal(received.message, "");
});

test("never reports receipt for provider failures or missing configuration", async () => {
  const submit = async () => { throw new DOMException("Timed out", "TimeoutError"); };
  assert.equal((await createDemoHandler({ originToken, submit })(event())).statusCode, 503);
  assert.equal((await createDemoHandler({ originToken })(event())).statusCode, 503);
});

test("marks requests already accepted by the email service", async () => {
  const submit = async () => ({ alreadyAccepted: true });
  const handle = createDemoHandler({ originToken, submit });
  assert.deepEqual(JSON.parse((await handle(event())).body), { accepted: true, alreadyAccepted: true });
});

test("local preview receipts are explicitly marked", async () => {
  const handle = createDemoHandler({ originToken, submit: async () => {}, localPreview: true });
  assert.deepEqual(JSON.parse((await handle(event())).body), { accepted: true, localPreview: true });
});
