import { createHash, randomUUID } from "node:crypto";

export const HUBSPOT = Object.freeze({
  portalId: "243431966",
  formId: "5e0f75b5-f518-46ae-b13c-f74fd1bbec1d",
  subscriptionId: 1085540606,
});
export const HUBSPOT_ENDPOINT = `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT.portalId}/${HUBSPOT.formId}`;

export function submissionKey(signup) {
  return createHash("sha256").update(`${HUBSPOT.formId}:${signup.email}`).digest("hex");
}

export function hubspotPayload(signup) {
  const consentText = signup.locale === "bg"
    ? "Съгласен/на съм да получавам бюлетина на xHeal. Мога да се отпиша по всяко време."
    : "I agree to receive the xHeal newsletter. I can unsubscribe at any time.";
  return {
    fields: [
      { objectTypeId: "0-1", name: "email", value: signup.email },
      { objectTypeId: "0-1", name: "firstname", value: signup.firstName },
      { objectTypeId: "0-1", name: "lastname", value: signup.lastName },
      ...(signup.topics.length ? [{ objectTypeId: "0-1", name: "health_journey_segment", value: [...signup.topics].sort().join(";") }] : []),
    ],
    context: { pageUri: signup.locale === "bg" ? "https://xheal.ai/bg" : "https://xheal.ai/", pageName: "xHeal newsletter signup" },
    legalConsentOptions: {
      consent: {
        consentToProcess: true,
        text: signup.locale === "bg"
          ? "С абонирането си се съгласявам с Общите условия и Политиката за поверителност и да получавам бюлетина."
          : "By subscribing, I agree to the Terms & Conditions and Privacy Policy and to receive the newsletter.",
        communications: [{ value: true, subscriptionTypeId: HUBSPOT.subscriptionId, text: consentText }],
      },
    },
  };
}

// No HubSpot private-app token is necessary for this public Forms endpoint.
// A durable ledger is mandatory: the existing workflow permits re-enrollment.
export function createHubspotSubmit({ ledger, fetchImpl = fetch, endpoint = HUBSPOT_ENDPOINT }) {
  return async (signup) => {
    const key = submissionKey(signup);
    const owner = randomUUID();
    const state = await ledger.claim(key, owner);
    if (state === "ACCEPTED") return { alreadyAccepted: true };
    if (state !== "CLAIMED") throw new Error("Submission pending reconciliation");
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: "POST", redirect: "error",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(hubspotPayload(signup)),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      // May have been accepted upstream: never automatically replay a timeout.
      await ledger.unknown(key, owner);
      throw new Error("HubSpot acceptance unknown");
    }
    if (!response.ok) {
      if ([400, 401, 403, 404, 413, 415, 422, 429].includes(response.status)) {
        await ledger.release(key, owner); // Explicit rejection: a future retry is safe.
      } else {
        await ledger.unknown(key, owner);
      }
      throw new Error(`HubSpot rejected submission: ${response.status}`);
    }
    // If this update fails, the existing claim blocks replay until reconciliation.
    await ledger.accept(key, owner);
    return { alreadyAccepted: false };
  };
}
