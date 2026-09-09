import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONSENT_VERSION, createNewsletterHandler } from "./index.mjs";
import { createLocalStore } from "../../../../scripts/newsletter-local-store.mjs";

const signup = { firstName: " Test ", lastName: "Subscriber", email: " Test+newsletter@Example.com ", topics: ["chronic"], locale: "en", consent: true, consentVersion: CONSENT_VERSION };
const event = (data = signup) => ({ headers: { "x-xheal-origin-token": "test-origin", "content-type": "application/json" }, requestContext: { http: { method: "POST" } }, body: JSON.stringify(data) });

test("success waits for durable acceptance and preserves plus-addressing", async () => {
  let release;
  let captured;
  const gate = new Promise(resolve => { release = resolve; });
  const handler = createNewsletterHandler({ originToken: "test-origin", submit: async data => { captured = data; await gate; } });
  let done = false;
  const pending = handler(event()).then(result => { done = true; return result; });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(done, false);
  assert.equal(captured.email, "test+newsletter@example.com");
  assert.equal(captured.firstName, "Test");
  assert.equal(captured.subscription, "newsletter");
  release();
  assert.equal((await pending).statusCode, 200);
});

test("invalid consent, topics and input never reach storage", async () => {
  let writes = 0;
  const handler = createNewsletterHandler({ originToken: "test-origin", submit: async () => { writes++; } });
  for (const data of [null, [], { ...signup, consent: false }, { ...signup, consentVersion: "old" }, { ...signup, topics: ["unknown"] }, { ...signup, firstName: " " }, { ...signup, email: "wrong" }, { ...signup, locale: "xx" }]) {
    assert.equal((await handler(event(data))).statusCode, 400);
  }
  assert.equal((await handler({ ...event(), body: "{" })).statusCode, 400);
  assert.equal((await handler({ ...event(), body: "x".repeat(4097) })).statusCode, 400);
  assert.equal(writes, 0);
});

test("unconfigured or unavailable persistence never returns success", async () => {
  for (const submit of [undefined, async () => { throw new Error("private upstream detail"); }]) {
    const handler = createNewsletterHandler({ originToken: "test-origin", submit });
    const result = await handler(event());
    assert.equal(result.statusCode, 503);
    assert.ok(!result.body.includes("private upstream"));
  }
});

test("origin token, method and content type are enforced", async () => {
  const handler = createNewsletterHandler({ originToken: "test-origin", submit: async () => {} });
  assert.equal((await handler({ ...event(), headers: {} })).statusCode, 404);
  assert.equal((await handler({ ...event(), requestContext: { http: { method: "GET" } } })).statusCode, 405);
  assert.equal((await handler({ ...event(), headers: { ...event().headers, "content-type": "text/plain" } })).statusCode, 415);
});

test("local parallel retries and restart retain one contact and welcome enrollment", async () => {
  const directory = await mkdtemp(join(tmpdir(), "xheal-newsletter-test-"));
  try {
    const file = join(directory, "records.json");
    const now = () => new Date("2026-09-09T10:00:00Z");
    const store = createLocalStore(file, now);
    const handler = createNewsletterHandler({ originToken: "test-origin", submit: store.submit, localPreview: true });
    const results = await Promise.all(Array.from({ length: 10 }, () => handler(event())));
    assert.ok(results.every(result => JSON.parse(result.body).localPreview));
    const reopened = createLocalStore(file, now);
    const data = await reopened.read();
    assert.equal(Object.keys(data.contacts).length, 1);
    assert.equal(Object.keys(data.enrollments).length, 1);
    assert.equal(Object.values(data.enrollments)[0].dueAt, "2026-09-09T10:01:00.000Z");
    assert.equal(Object.values(data.enrollments)[0].sendsEmail, false);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
