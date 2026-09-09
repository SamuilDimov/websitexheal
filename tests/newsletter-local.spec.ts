import { test, expect } from "@playwright/test";
import { routing } from "../src/i18n/routing";

// Opt-in: this suite requires the persistent, localhost-only newsletter adapter.
test.skip(!process.env.NEWSLETTER_LOCAL_E2E, "Run against npm run dev:newsletter");

for (const locale of routing.locales) {
  test(`${locale}: saves signup through the real local API and identifies preview mode`, async ({ page, request }) => {
    const email = `newsletter-${locale}-${Date.now()}@example.com`;
    await page.goto(`/${locale}`);
    const section = page.locator("#sign-up");
    await section.getByRole("textbox").nth(0).fill("Local");
    await section.getByRole("textbox").nth(1).fill("Review");
    await section.getByRole("textbox").nth(2).fill(email);
    await section.getByRole("button", { name: locale === "en" ? "Submit" : "Изпрати", exact: true }).click();
    await section.getByRole("checkbox").first().check();
    await section.getByRole("checkbox").last().check();
    await section.getByRole("button", { name: locale === "en" ? "Subscribe" : "Абонирай се", exact: true }).click();
    await expect(section).toContainText(locale === "en" ? "Local test saved" : "Локалният тест е запазен");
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

test("failed submission preserves form and allows retry without false success", async ({ page }) => {
  await page.goto("/en");
  const section = page.locator("#sign-up");
  await section.getByRole("textbox").nth(0).fill("Retry");
  await section.getByRole("textbox").nth(1).fill("Test");
  await section.getByRole("textbox").nth(2).fill(`retry-${Date.now()}@example.com`);
  await section.getByRole("button", { name: "Submit", exact: true }).click();
  await section.getByRole("checkbox").last().check();
  await page.route("**/api/newsletter", route => route.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  await section.getByRole("button", { name: "Subscribe", exact: true }).click();
  await expect(section.getByRole("alert")).toContainText("couldn't confirm");
  await expect(section).not.toContainText("Welcome to xHeal!");
  await page.unroute("**/api/newsletter");
  await section.getByRole("button", { name: "Subscribe", exact: true }).click();
  await expect(section).toContainText("Local test saved");
});
