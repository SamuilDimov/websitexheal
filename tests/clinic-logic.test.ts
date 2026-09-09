import assert from "node:assert/strict";
import { test } from "node:test";
import { filterClinics, handoffUrl, isConnected, insideBounds, boundsOverlap, parseBounds, type ClinicSummary } from "../src/lib/clinics.ts";

const clinic: ClinicSummary = { id: "test", slug: "test-clinic", name: "Test Clinic", type: "clinic", city: "Zürich", citySlug: "zurich", country: "Switzerland", countrySlug: "switzerland", countryCode: "CH", services: ["Red light therapy"], summary: "Test record", address: "Test business address", coordinates: [8.54, 47.37], precision: "address", connection: null };

test("listed, connected and expired recipients cannot be confused", () => {
  assert.equal(isConnected(clinic), false);
  assert.equal(handoffUrl(clinic, "https://app.example.com"), null);
  const connected = { ...clinic, connection: { providerId: "provider/with special", checkedAt: new Date(Date.now() - 86400000).toISOString(), validUntil: new Date(Date.now() + 86400000).toISOString() } };
  assert.equal(isConnected(connected), true);
  assert.equal(handoffUrl(connected, "https://app.example.com"), "https://app.example.com/marketplace/provider%2Fwith%20special");
  assert.equal(handoffUrl(connected, "javascript:alert(1)"), null);
  assert.equal(handoffUrl(connected, "http://app.example.com"), null);
  assert.equal(isConnected(connected, Date.now() + 2 * 86400000), false);
  assert.equal(isConnected({ ...clinic, connection: { ...connected.connection, validUntil: "invalid" } }), false);
});

test("search combines place, service, type and connection filters", () => {
  const second = { ...clinic, id: "studio", name: "Recovery Studio", type: "biohacking" as const, services: ["Recovery"] };
  assert.deepEqual(filterClinics([clinic, second], { query: "zurich light", type: "clinic", country: "switzerland" }).map((c) => c.id), ["test"]);
  assert.equal(filterClinics([clinic], { connected: true }).length, 0);
  assert.equal(filterClinics([clinic, second], { service: "Recovery" })[0].id, "studio");
  assert.equal(filterClinics([clinic], { bounds: [-1, 50, 1, 52] }).length, 0);
});

test("map areas handle the antimeridian and reject malformed URLs", () => {
  assert.equal(insideBounds([179, 0], [170, -10, -170, 10]), true);
  assert.equal(insideBounds([-179, 0], [170, -10, -170, 10]), true);
  assert.equal(insideBounds([0, 0], [170, -10, -170, 10]), false);
  assert.equal(boundsOverlap([170, -10, -170, 10], [-179, -5, -175, 5]), true);
  assert.equal(boundsOverlap([170, -10, -170, 10], [0, -5, 10, 5]), false);
  for (const value of [null, "", "a,0,1,2", "-190,0,20,10", "0,30,10,20", "0,0,1"]) assert.equal(parseBounds(value), null);
  assert.deepEqual(parseBounds("170,-10,-170,10"), [170, -10, -170, 10]);
});
