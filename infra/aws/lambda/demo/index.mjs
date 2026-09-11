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

function parseRequest(event, nameField, messageLimit) {
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body ?? "", "base64").toString("utf8")
    : event.body ?? "";
  if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw new Error("Invalid request");
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid request");
  if (typeof data[nameField] !== "string" || !data[nameField].trim() || data[nameField].length > 160
    || /[\u0000-\u001f\u007f]/.test(data[nameField])
    || typeof data.email !== "string" || data.email.length > 254
    || /[\u0000-\u001f\u007f]/.test(data.email)
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    || (data.message !== undefined && (typeof data.message !== "string" || data.message.length > messageLimit
      || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(data.message)))
    || data.consent !== true || data.company_url) {
    throw new Error("Invalid request");
  }
  return { ...data, [nameField]: data[nameField].trim(), email: data.email.trim(), message: (data.message ?? "").trim() };
}

export function parseDemoRequest(event) {
  const { practice, email, message } = parseRequest(event, "practice", 2000);
  return { practice, email, message };
}

export function parseProviderRequest(event) {
  // The message can include a listing reference before the 4,000-character note.
  const { company, email, website, message } = parseRequest(event, "company", 4160);
  if (typeof website !== "string" || website.length > 500 || /[\u0000-\u001f\u007f]/.test(website) || /\s/.test(website.trim())) {
    throw new Error("Invalid provider website");
  }
  const url = new URL(website.trim());
  if (!["https:", "http:"].includes(url.protocol) || !url.hostname || url.username || url.password) {
    throw new Error("Invalid provider website");
  }
  return { company, email, website: url.href, message };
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

export function providerEmail({ company, email, website, message }) {
  return {
    from: "xHeal <hello@xheal.ai>",
    to: "support@xheal.ai",
    reply_to: email,
    subject: `Provider listing request: ${company}`,
    text: [
      "New provider listing request",
      `Provider: ${company}`,
      `Official website: ${website}`,
      `Reply email: ${email}`,
      "",
      "Note:",
      message || "No note provided.",
      "",
      "The requester agreed that xHeal may use these details to respond to their request.",
      "Review the provider details before adding or updating the listing.",
    ].join("\n"),
  };
}

// The same handler runs behind CloudFront in production and the local preview.
function createRequestHandler({ originToken, submit, localPreview = false }, { parse, invalid, unavailable, failureEvent }) {
  return async (event) => {
    if (!validToken(event.headers?.["x-xheal-origin-token"], originToken)) {
      return response(404, { error: "Not found" });
    }
    if (event.requestContext?.http?.method !== "POST") return response(405, { error: "Method not allowed" });
    if (event.headers?.["content-type"]?.split(";")[0].trim() !== "application/json") {
      return response(415, { error: "Expected JSON" });
    }
    let details;
    try { details = parse(event); }
    catch { return response(400, { error: invalid }); }
    if (!submit) return response(503, { error: unavailable });
    try {
      const result = await submit(details);
      return response(200, { accepted: true, ...(result?.alreadyAccepted ? { alreadyAccepted: true } : {}), ...(localPreview ? { localPreview: true } : {}) });
    } catch (error) {
      console.error(JSON.stringify({ event: failureEvent, type: error?.name ?? "Error" }));
      return response(503, { error: unavailable });
    }
  };
}

export function createDemoHandler(options = {}) {
  return createRequestHandler(options, { parse: parseDemoRequest, invalid: "Invalid demo request", unavailable: "Demo requests unavailable", failureEvent: "demo_submission_failed" });
}

export function createProviderHandler(options = {}) {
  return createRequestHandler(options, { parse: parseProviderRequest, invalid: "Invalid provider request", unavailable: "Provider requests unavailable", failureEvent: "provider_submission_failed" });
}

export async function handler(event) {
  const isProviderRequest = event.rawPath === "/api/provider-request" || event.requestContext?.http?.path === "/api/provider-request";
  let submit;
  if (process.env.DEMO_PROVIDER === "ses" && process.env.DEMO_LEDGER_TABLE) {
    const [{ createSesSubmit }, { createDemoLedger }] = await Promise.all([import("./ses.mjs"), import("./dynamo-ledger.mjs")]);
    submit = createSesSubmit({ ledger: createDemoLedger(process.env.DEMO_LEDGER_TABLE), formatEmail: isProviderRequest ? providerEmail : demoEmail });
  }
  return (isProviderRequest ? createProviderHandler : createDemoHandler)({ originToken: process.env.ORIGIN_TOKEN, submit })(event);
}
