import assert from "node:assert/strict";
import test from "node:test";
import { createSesSubmit } from "./ses.mjs";

const details = { practice: "Test Practice", email: "practice@example.com", message: "Show us sharing.\nWe have two locations." };
function memoryLedger() {
  const records = new Map();
  return {
    records,
    async claim(key, owner) {
      if (records.has(key)) return records.get(key).status;
      records.set(key, { owner, status: "SUBMITTING" });
      return "CLAIMED";
    },
    async accept(key, owner, messageId) { assert.equal(records.get(key).owner, owner); records.set(key, { owner, status: "ACCEPTED", messageId }); },
    async unknown(key, owner) { assert.equal(records.get(key).owner, owner); records.set(key, { owner, status: "UNKNOWN" }); },
    async release(key, owner) { assert.equal(records.get(key).owner, owner); records.delete(key); },
  };
}

test("SES sends the complete request to support and stores the confirmed message ID", async () => {
  let payload;
  const ledger = memoryLedger();
  const submit = createSesSubmit({ ledger, client: { send: async command => { payload = command.input; return { MessageId: "ses-123" }; } } });
  assert.deepEqual(await submit(details), { alreadyAccepted: false });
  assert.deepEqual(payload.Destination, { ToAddresses: ["support@xheal.ai"] });
  assert.deepEqual(payload.ReplyToAddresses, [details.email]);
  assert.equal(payload.FromEmailAddress, "xHeal <hello@xheal.ai>");
  assert.equal(payload.Content.Simple.Subject.Data, "New demo request: Test Practice");
  assert.ok(payload.Content.Simple.Body.Text.Data.includes(details.message));
  assert.equal([...ledger.records.values()][0].messageId, "ses-123");
  assert.ok(!JSON.stringify([...ledger.records]).includes(details.email));
});

test("accepted retries and concurrent duplicates do not send another email", async () => {
  let calls = 0;
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const ledger = memoryLedger();
  const submit = createSesSubmit({ ledger, client: { send: async () => { calls += 1; await pending; return { MessageId: "ses-123" }; } } });
  const first = submit(details);
  await assert.rejects(submit(details), /already being processed/);
  release();
  await first;
  assert.deepEqual(await submit(details), { alreadyAccepted: true });
  assert.equal(calls, 1);
  await submit({ ...details, message: "Another request" });
  assert.equal(calls, 2);
});

test("definite SES rejections may retry, while uncertain outcomes are held for reconciliation", async () => {
  for (const definite of [true, false]) {
    let calls = 0;
    const ledger = memoryLedger();
    const submit = createSesSubmit({ ledger, client: { send: async () => {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error("Send failed"), definite ? { $metadata: { httpStatusCode: 429 } } : {});
      return { MessageId: "ses-123" };
    } } });
    await assert.rejects(submit(details));
    if (definite) { await submit(details); assert.equal(calls, 2); }
    else { await assert.rejects(submit(details)); assert.equal(calls, 1); }
  }
});

test("missing SES receipts never produce acceptance or a duplicate retry", async () => {
  for (const receipt of [undefined, {}, { MessageId: "" }]) {
    const ledger = memoryLedger();
    let calls = 0;
    const submit = createSesSubmit({ ledger, client: { send: async () => { calls += 1; return receipt; } } });
    await assert.rejects(submit(details), /receipt not confirmed/);
    await assert.rejects(submit(details), /already being processed/);
    assert.equal(calls, 1);
  }
});
