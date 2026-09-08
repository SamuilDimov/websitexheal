import assert from "node:assert/strict";
import { test, afterEach } from "node:test";
import { leadEmail, submitLead } from "../src/lib/leads.ts";

const originalFetch = globalThis.fetch;
Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { origin: "https://xheal.ai", pathname: "/clinics/submit" }, setTimeout, clearTimeout } });
Object.defineProperty(globalThis, "document", { configurable: true, value: { title: "Clinic request" } });
afterEach(() => { globalThis.fetch = originalFetch; });

test("HubSpot submits consent and accepts only the documented receipt", async () => {
  let payload: Record<string, unknown> = {};
  globalThis.fetch = async (_url, options) => { payload = JSON.parse(String(options?.body)); return Response.json({ inlineMessage: "Thank you" }); };
  await submitLead("newsletter", { email: "sample@example.com" }, { url: "https://api.hsforms.com/test", provider: "hubspot", subscriptionTypeId: 123 });
  assert.deepEqual(payload.fields, [{ objectTypeId: "0-1", name: "email", value: "sample@example.com" }]);
  assert.deepEqual(payload.context, { pageUri: "https://xheal.ai/clinics/submit", pageName: "Clinic request" });
  assert.match(JSON.stringify(payload.legalConsentOptions), /"subscriptionTypeId":123/);
});

test("HTML fallbacks, error receipts and transport failures are never success", async () => {
  const responses = [new Response("<html>Fallback</html>"), Response.json({}), Response.json({ errors: [{ message: "invalid field" }], inlineMessage: "Error" }), new Response(null, { status: 204 }), Response.json({ inlineMessage: "No" }, { status: 429 })];
  for (const response of responses) {
    globalThis.fetch = async () => response;
    await assert.rejects(submitLead("newsletter", { email: "sample@example.com" }, { url: "https://forms.example.com", provider: "hubspot" }));
  }
  globalThis.fetch = async () => { throw new Error("offline"); };
  await assert.rejects(submitLead("professional", { email: "sample@example.com" }, { url: "https://forms.example.com", provider: "endpoint" }));
});

test("custom endpoints require explicit acceptance and retain the practice field", async () => {
  let payload: Record<string, unknown> = {};
  globalThis.fetch = async (_url, options) => { payload = JSON.parse(String(options?.body)); return Response.json({ accepted: true }); };
  await submitLead("professional", { email: "sample@example.com", company: "Test Practice" }, { url: "https://forms.example.com", provider: "endpoint" });
  assert.equal(payload.practice, "Test Practice");
  assert.equal(payload.source, "professionals");
  globalThis.fetch = async () => Response.json({ success: true });
  await assert.rejects(submitLead("professional", { email: "sample@example.com" }, { url: "https://forms.example.com", provider: "endpoint" }));
});

test("email handoff carries the listing and never claims receipt", () => {
  const url = leadEmail("clinic", { email: "sample@example.com", message: "Listing: test-clinic\nCorrect the address" });
  assert.match(url, /^mailto:support@xheal.ai\?/);
  assert.match(decodeURIComponent(url), /Listing: test-clinic/);
});
