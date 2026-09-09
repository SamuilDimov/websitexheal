import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createLocalLedger } from "../../../../scripts/newsletter-local-ledger.mjs";
import { createHubspotSubmit, HUBSPOT_ENDPOINT, hubspotPayload } from "./hubspot.mjs";

const signup = { firstName: "Test", lastName: "Person", email: "test@example.com", topics: ["understand", "chronic"], locale: "en" };
async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "newsletter-hubspot-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = join(directory, "ledger.json");
  return { ledger: createLocalLedger(path), reopen: () => createLocalLedger(path) };
}

test("maps the published form's fields and explicit newsletter-only consent", () => {
  const body = hubspotPayload(signup);
  assert.deepEqual(body.fields.find(field => field.name === "health_journey_segment"), { objectTypeId: "0-1", name: "health_journey_segment", value: "chronic;understand" });
  assert.deepEqual(body.legalConsentOptions.consent.communications, [{ value: true, subscriptionTypeId: 1085540606, text: "I agree to receive the xHeal newsletter. I can unsubscribe at any time." }]);
  assert.equal(body.legalConsentOptions.consent.consentToProcess, true);
  const bg = hubspotPayload({ ...signup, locale: "bg", topics: [] });
  assert.equal(bg.context.pageUri, "https://xheal.ai/bg");
  assert.ok(!bg.fields.some(field => field.name === "health_journey_segment"));
  assert.match(bg.legalConsentOptions.consent.communications[0].text, /бюлетина/);
});

test("parallel submits and restart result in only one HubSpot request", async t => {
  const f = await fixture(t);
  let calls = 0;
  const fetchImpl = async (url, request) => {
    calls++;
    assert.equal(url, HUBSPOT_ENDPOINT);
    assert.equal(request.method, "POST");
    assert.equal(request.headers.authorization, undefined);
    assert.equal(JSON.parse(request.body).fields[0].value, signup.email);
    await new Promise(resolve => setTimeout(resolve, 30));
    return new Response("{}", { status: 200 });
  };
  const submit = createHubspotSubmit({ ledger: f.ledger, fetchImpl });
  const results = await Promise.allSettled(Array.from({ length: 10 }, () => submit(signup)));
  assert.ok(results.some(result => result.status === "fulfilled"));
  assert.equal(calls, 1);
  const restarted = createHubspotSubmit({ ledger: f.reopen(), fetchImpl });
  assert.deepEqual(await restarted({ ...signup, firstName: "Changed" }), { alreadyAccepted: true });
  assert.equal(calls, 1);
});

test("explicit rejection permits a corrected retry", async t => {
  const f = await fixture(t);
  let calls = 0;
  const submit = createHubspotSubmit({ ledger: f.ledger, fetchImpl: async () => new Response("{}", { status: ++calls === 1 ? 429 : 200 }) });
  await assert.rejects(submit(signup));
  assert.deepEqual(await submit(signup), { alreadyAccepted: false });
  assert.equal(calls, 2);
});

for (const kind of ["timeout", "server-error", "accepted-but-ledger-write-failed"]) {
  test(`${kind} is held for reconciliation rather than replayed`, async t => {
    const f = await fixture(t);
    let calls = 0;
    const ledger = kind === "accepted-but-ledger-write-failed" ? { ...f.ledger, accept: async () => { throw new Error("DB unavailable"); } } : f.ledger;
    const submit = createHubspotSubmit({ ledger, fetchImpl: async () => {
      calls++;
      if (kind === "timeout") throw new Error("timed out after possible acceptance");
      return new Response("{}", { status: kind === "server-error" ? 500 : 200 });
    } });
    await assert.rejects(submit(signup));
    const restarted = createHubspotSubmit({ ledger: f.reopen(), fetchImpl: async () => { calls++; return new Response("{}"); } });
    await assert.rejects(restarted(signup), /pending reconciliation/);
    assert.equal(calls, 1);
  });
}
