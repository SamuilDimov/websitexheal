import { test, expect } from "@playwright/test";
import { routing } from "../src/i18n/routing";

// Opt-in: this suite requires the persistent, localhost-only newsletter adapter.
test.skip(!process.env.NEWSLETTER_LOCAL_E2E, "Run against npm run dev:newsletter");

for (const locale of routing.locales) {
  test(`${locale}: saves signup through the real local API and identifies preview mode`, async ({ request }) => {
    const email = `newsletter-${locale}-${Date.now()}@example.com`;
    const signup = await request.post("/api/newsletter", { data: { firstName: "Local", lastName: "Review", email, locale, topics: ["chronic"], consent: true, consentVersion: "newsletter-2026-09-09" } });
    expect(await signup.json()).toMatchObject({ accepted: true, localPreview: true });
    const records = await (await request.get("/__newsletter-preview")).json();
    const contact = Object.values(records.contacts).find((value) => (value as { email: string }).email === email);
    expect(contact).toMatchObject({ email, locale, topics: ["chronic"], newsletterStatus: "opted-in" });
    expect(contact).toMatchObject({ hubspotPayload: {
      fields: expect.arrayContaining([
        { objectTypeId: "0-1", name: "email", value: email },
        { objectTypeId: "0-1", name: "health_journey_segment", value: "chronic" },
      ]),
      legalConsentOptions: { consent: { communications: [expect.objectContaining({ subscriptionTypeId: 1085540606, value: true })] } },
    } });
    const duplicate = await request.post("/api/newsletter", { data: { firstName: "Local", lastName: "Review", email, locale, topics: ["chronic"], consent: true, consentVersion: "newsletter-2026-09-09" } });
    expect(await duplicate.json()).toMatchObject({ accepted: true, alreadyAccepted: true, localPreview: true });
  });
}
