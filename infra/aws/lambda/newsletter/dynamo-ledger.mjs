import { DynamoDBClient, PutItemCommand, GetItemCommand, UpdateItemCommand, DeleteItemCommand } from "@aws-sdk/client-dynamodb";

export function createDynamoLedger(table, client = new DynamoDBClient({})) {
  if (!table) throw new Error("Newsletter ledger is not configured");
  const keyOf = (key) => ({ pk: { S: key } });
  const owned = (key, owner) => ({
    TableName: table, Key: keyOf(key), ConditionExpression: "#owner = :owner AND #status = :pending",
    ExpressionAttributeNames: { "#owner": "owner", "#status": "status" },
    ExpressionAttributeValues: { ":owner": { S: owner }, ":pending": { S: "SUBMITTING" } },
  });
  const setStatus = (status) => async (key, owner) => {
    const params = owned(key, owner);
    await client.send(new UpdateItemCommand({ ...params, UpdateExpression: "SET #status = :status, updatedAt = :at", ExpressionAttributeValues: { ...params.ExpressionAttributeValues, ":status": { S: status }, ":at": { S: new Date().toISOString() } } }));
  };
  return {
    async claim(key, owner) {
      try {
        await client.send(new PutItemCommand({ TableName: table, Item: { ...keyOf(key), owner: { S: owner }, status: { S: "SUBMITTING" }, createdAt: { S: new Date().toISOString() } }, ConditionExpression: "attribute_not_exists(pk)" }));
        return "CLAIMED";
      } catch (error) {
        if (error.name !== "ConditionalCheckFailedException") throw error;
        const result = await client.send(new GetItemCommand({ TableName: table, Key: keyOf(key), ConsistentRead: true }));
        return result.Item?.status?.S ?? "BUSY";
      }
    },
    accept: setStatus("ACCEPTED"), unknown: setStatus("UNKNOWN"),
    async release(key, owner) { await client.send(new DeleteItemCommand(owned(key, owner))); },
  };
}
