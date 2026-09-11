import { createHash, randomUUID } from "node:crypto";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { demoEmail } from "./index.mjs";

export function createSesSubmit({ ledger, client = new SESv2Client({ maxAttempts: 1 }), formatEmail = demoEmail } = {}) {
  return async details => {
    const email = formatEmail(details);
    const key = createHash("sha256").update(JSON.stringify(email)).digest("hex");
    const owner = randomUUID();
    const status = await ledger.claim(key, owner);
    if (status === "ACCEPTED") return { alreadyAccepted: true };
    if (status !== "CLAIMED") throw new Error("Email request is already being processed");
    let receipt;
    try {
      receipt = await client.send(new SendEmailCommand({
        FromEmailAddress: email.from,
        Destination: { ToAddresses: [email.to] },
        ReplyToAddresses: [email.reply_to],
        Content: { Simple: {
          Subject: { Data: email.subject, Charset: "UTF-8" },
          Body: { Text: { Data: email.text, Charset: "UTF-8" } },
        } },
      }), { abortSignal: AbortSignal.timeout(8000) });
    } catch (error) {
      // SES has no idempotency key. Retry only definite rejections; an uncertain
      // transport outcome is retained for reconciliation instead of resending.
      const code = error?.$metadata?.httpStatusCode;
      if (code >= 400 && code < 500) await ledger.release(key, owner);
      else await ledger.unknown(key, owner);
      throw error;
    }
    if (typeof receipt?.MessageId !== "string" || !receipt.MessageId.trim()) {
      await ledger.unknown(key, owner);
      throw new Error("Email receipt not confirmed");
    }
    await ledger.accept(key, owner, receipt.MessageId);
    return { alreadyAccepted: false };
  };
}
