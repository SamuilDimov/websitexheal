import { DynamoDBClient, PutItemCommand, GetItemCommand, UpdateItemCommand, DeleteItemCommand } from "@aws-sdk/client-dynamodb";

export function createDemoLedger(table, client = new DynamoDBClient({})) {
  if (!table) throw new Error("Demo ledger is not configured");
  const keyOf = key => ({ pk: { S: key } });
  const owned = (key, owner) => ({
    TableName: table, Key: keyOf(key), ConditionExpression: "#owner = :owner AND #status = :pending",
    ExpressionAttributeNames: { "#owner": "owner", "#status": "status" },
    ExpressionAttributeValues: { ":owner": { S: owner }, ":pending": { S: "SUBMITTING" } },
  });
  const setStatus = status => async (key, owner, messageId) => {
    const params = owned(key, owner);
    await client.send(new UpdateItemCommand({
      ...params, UpdateExpression: `SET #status = :status${messageId ? ", messageId = :messageId" : ""}`,
      ExpressionAttributeValues: { ...params.ExpressionAttributeValues, ":status": { S: status }, ...(messageId ? { ":messageId": { S: messageId } } : {}) },
    }));
  };
  return {
    async claim(key, owner) {
      const now = Math.floor(Date.now() / 1000);
      try {
        await client.send(new PutItemCommand({
          TableName: table,
          Item: { ...keyOf(key), owner: { S: owner }, status: { S: "SUBMITTING" }, expiresAt: { N: String(now + 86400) } },
          ConditionExpression: "attribute_not_exists(pk) OR expiresAt < :now",
          ExpressionAttributeValues: { ":now": { N: String(now) } },
        }));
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
