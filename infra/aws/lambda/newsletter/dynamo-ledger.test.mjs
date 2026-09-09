import test from "node:test";
import assert from "node:assert/strict";
import { createDynamoLedger } from "./dynamo-ledger.mjs";

test("an existing claim is read consistently, while AWS outages fail closed", async () => {
  const calls = [];
  const ledger = createDynamoLedger("test-table", { async send(command) {
    calls.push(command);
    if (command.constructor.name === "PutItemCommand") throw Object.assign(new Error(), { name: "ConditionalCheckFailedException" });
    return { Item: { status: { S: "ACCEPTED" } } };
  } });
  assert.equal(await ledger.claim("identity", "owner"), "ACCEPTED");
  assert.equal(calls[0].input.ConditionExpression, "attribute_not_exists(pk)");
  assert.equal(calls[1].input.ConsistentRead, true);
  const unavailable = createDynamoLedger("test-table", { async send() { throw new Error("DynamoDB unavailable"); } });
  await assert.rejects(unavailable.claim("identity", "owner"), /unavailable/);
});

test("only the owning in-flight request may finish or release a claim", async () => {
  const calls = [];
  const ledger = createDynamoLedger("test-table", { async send(command) { calls.push(command.input); return {}; } });
  await ledger.accept("identity", "owner");
  await ledger.unknown("identity", "owner");
  await ledger.release("identity", "owner");
  for (const call of calls) {
    assert.match(call.ConditionExpression, /#owner = :owner AND #status = :pending/);
    assert.equal(call.ExpressionAttributeValues[":pending"].S, "SUBMITTING");
    assert.equal(call.ExpressionAttributeValues[":owner"].S, "owner");
  }
});
