import test from "node:test";
import assert from "node:assert/strict";
import { createLocalNewsletterProvider } from "../../../../scripts/newsletter-local-provider.mjs";
import { HUBSPOT_ENDPOINT } from "./hubspot.mjs";

const signup = { firstName: "Test", lastName: "Person", email: "review@example.com", topics: [], locale: "en" };
const ledger = () => ({ claim: async () => "CLAIMED", accept: async () => {}, unknown: async () => {}, release: async () => {} });

test("mock provider never uses the real fetch transport", async () => {
  let saved;
  const provider = createLocalNewsletterProvider({ ledger: ledger(), store: { submit: async value => { saved = value; } }, fetchImpl: async () => { assert.fail("Mock must not send"); } });
  await provider.submit(signup);
  assert.equal(provider.mode, "mock");
  assert.equal(saved.email, signup.email);
  assert.ok(saved.hubspotPayload);
});

test("live provider uses HubSpot and permits only its configured recipient", async () => {
  let calls = 0;
  const provider = createLocalNewsletterProvider({ live: true, testEmail: " Review@Example.com ", ledger: ledger(), fetchImpl: async (url, options) => {
    calls++;
    assert.equal(url, HUBSPOT_ENDPOINT);
    assert.equal(JSON.parse(options.body).fields[0].value, signup.email);
    return new Response("{}", { status: 200 });
  } });
  assert.equal(provider.mode, "hubspot-live");
  await assert.rejects(provider.submit({ ...signup, email: "someone-else@example.com" }));
  assert.equal(calls, 0);
  assert.deepEqual(await provider.submit(signup), { alreadyAccepted: false });
  assert.equal(calls, 1);
  assert.throws(() => createLocalNewsletterProvider({ live: true, ledger: ledger() }), /NEWSLETTER_TEST_EMAIL/);
});
