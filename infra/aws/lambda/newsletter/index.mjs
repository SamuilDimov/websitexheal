import { timingSafeEqual } from "node:crypto";

const TOPICS = new Set(["chronic", "optimize", "understand"]);
export const CONSENT_VERSION = "newsletter-2026-09-09";

function response(statusCode, body) {
  return {
    statusCode,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(body),
  };
}

function validToken(actual, expected) {
  if (!actual || !expected) return false;
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function parseSignup(event) {
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body ?? "", "base64").toString("utf8")
    : event.body ?? "";
  if (Buffer.byteLength(raw) > 4096) throw new Error("Invalid signup");
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid signup");
  const name = (value) => typeof value === "string" && value.trim().length > 0
    && value.trim().length <= 100 && !/[\u0000-\u001f\u007f]/.test(value);
  if (!name(data.firstName) || !name(data.lastName)
    || typeof data.email !== "string" || data.email.trim().length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    || !Array.isArray(data.topics) || data.topics.length > 3
    || !data.topics.every((topic) => TOPICS.has(topic))
    || !["en", "bg"].includes(data.locale)
    || data.consent !== true || data.consentVersion !== CONSENT_VERSION) {
    throw new Error("Invalid signup");
  }
  return {
    firstName: data.firstName.trim(), lastName: data.lastName.trim(),
    email: data.email.trim().toLowerCase(), topics: [...new Set(data.topics)],
    locale: data.locale, consentVersion: CONSENT_VERSION,
    subscription: "newsletter", source: "website-footer",
  };
}

// submit must resolve only after a durable, idempotent subscription transaction.
// HubSpot is the active provider. ERPNext remains a deferred adapter.
export function createNewsletterHandler({ originToken, submit, localPreview = false } = {}) {
  return async (event) => {
    if (!validToken(event.headers?.["x-xheal-origin-token"], originToken)) {
      return response(404, { error: "Not found" });
    }
    if (event.requestContext?.http?.method !== "POST") {
      return response(405, { error: "Method not allowed" });
    }
    const contentType = event.headers?.["content-type"]?.split(";")[0].trim();
    if (contentType !== "application/json") return response(415, { error: "Expected JSON" });
    let signup;
    try { signup = parseSignup(event); }
    catch { return response(400, { error: "Invalid signup" }); }
    if (!submit) return response(503, { error: "Newsletter unavailable" });
    try {
      const result = await submit(signup);
      return response(200, { accepted: true, ...(result?.alreadyAccepted ? { alreadyAccepted: true } : {}), ...(localPreview ? { localPreview: true } : {}) });
    } catch (error) {
      console.error(JSON.stringify({ event: "newsletter_submission_failed", type: error.name }));
      return response(503, { error: "Newsletter unavailable" });
    }
  };
}

export async function handler(event) {
  let submit;
  if (process.env.NEWSLETTER_PROVIDER === "hubspot" && process.env.NEWSLETTER_LEDGER_TABLE) {
    const [{ createHubspotSubmit }, { createDynamoLedger }] = await Promise.all([import("./hubspot.mjs"), import("./dynamo-ledger.mjs")]);
    submit = createHubspotSubmit({ ledger: createDynamoLedger(process.env.NEWSLETTER_LEDGER_TABLE) });
  }
  return createNewsletterHandler({ originToken: process.env.ORIGIN_TOKEN, submit })(event);
}
