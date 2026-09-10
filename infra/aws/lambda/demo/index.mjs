import { timingSafeEqual } from "node:crypto";

export const MAX_BODY_BYTES = 16384;

function response(statusCode, body) {
  return {
    statusCode,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(body),
  };
}

function validToken(actual, expected) {
  if (typeof actual !== "string" || !actual || !expected) return false;
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function parseDemoRequest(event) {
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body ?? "", "base64").toString("utf8")
    : event.body ?? "";
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw new Error("Invalid demo request");
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid demo request");
  if (typeof data.practice !== "string" || !data.practice.trim() || data.practice.length > 160
    || /[\u0000-\u001f\u007f]/.test(data.practice)
    || typeof data.email !== "string" || data.email.length > 254
    || /[\u0000-\u001f\u007f]/.test(data.email)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    || (data.message !== undefined && (typeof data.message !== "string" || data.message.length > 2000
      || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(data.message)))
    || data.consent !== true || data.company_url) {
    throw new Error("Invalid demo request");
  }
  return { practice: data.practice.trim(), email: data.email.trim(), message: (data.message ?? "").trim() };
}

export function demoEmail({ practice, email, message }) {
  return {
    from: "xHeal <hello@xheal.ai>",
    to: "support@xheal.ai",
    reply_to: email,
    subject: `New demo request: ${practice}`,
    text: [
      "New Provider Workspace demo request",
      `Practice: ${practice}`,
      `Work email: ${email}`,
      "",
      "Message:",
      message || "No message provided.",
      "",
      "The requester agreed that xHeal may use these details to respond to their demo request.",
      "Reply to this email to arrange a demo time.",
    ].join("\n"),
  };
}

// The same handler runs behind CloudFront in production and the local preview.
export function createDemoHandler({ originToken, submit, localPreview = false } = {}) {
  return async (event) => {
    if (!validToken(event.headers?.["x-xheal-origin-token"], originToken)) {
      return response(404, { error: "Not found" });
    }
    if (event.requestContext?.http?.method !== "POST") return response(405, { error: "Method not allowed" });
    if (event.headers?.["content-type"]?.split(";")[0].trim() !== "application/json") {
      return response(415, { error: "Expected JSON" });
    }
    let details;
    try { details = parseDemoRequest(event); }
    catch { return response(400, { error: "Invalid demo request" }); }
    if (!submit) return response(503, { error: "Demo requests unavailable" });
    try {
      const result = await submit(details);
      return response(200, { accepted: true, ...(result?.alreadyAccepted ? { alreadyAccepted: true } : {}), ...(localPreview ? { localPreview: true } : {}) });
    } catch (error) {
      console.error(JSON.stringify({ event: "demo_submission_failed", type: error?.name ?? "Error" }));
      return response(503, { error: "Demo requests unavailable" });
    }
  };
}

export async function handler(event) {
  let submit;
  if (process.env.DEMO_PROVIDER === "ses" && process.env.DEMO_LEDGER_TABLE) {
    const [{ createSesSubmit }, { createDemoLedger }] = await Promise.all([import("./ses.mjs"), import("./dynamo-ledger.mjs")]);
    submit = createSesSubmit({ ledger: createDemoLedger(process.env.DEMO_LEDGER_TABLE) });
  }
  return createDemoHandler({ originToken: process.env.ORIGIN_TOKEN, submit })(event);
}
