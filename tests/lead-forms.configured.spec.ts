import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { marketingEvents: events });
    window.addEventListener("xheal:marketing", ((event: CustomEvent) => events.push(event.detail)) as EventListener);
  });
});

test("newsletter needs consent, prevents duplicate submission and confirms only server acceptance", async ({ page }) => {
  let requests = 0;
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/newsletter", async (route) => {
    requests += 1;
    const payload = route.request().postDataJSON();
    expect(payload).toMatchObject({ email: "test@example.com", consent: true, consentVersion: "newsletter-2026-09-09" });
    await pending;
    await route.fulfill({ json: { accepted: true } });
  });
  await page.goto("/validation-handoff");
  const details = page.getByRole("form", { name: "Submit", exact: true });
  await details.getByRole("textbox").nth(0).fill("Test");
  await details.getByRole("textbox").nth(1).fill("Person");
  await details.getByRole("textbox").nth(2).fill("test@example.com");
  await details.getByRole("button", { name: "Submit", exact: true }).click();
  const form = page.getByRole("form", { name: "Subscribe", exact: true });
  await form.getByRole("button", { name: "Subscribe", exact: true }).click();
  expect(requests).toBe(0);
  await form.getByRole("checkbox").last().check();
  await form.getByRole("button", { name: "Subscribe", exact: true }).click();
  await expect(form.getByRole("button", { name: "Subscribing…" })).toBeDisabled();
  await form.dispatchEvent("submit");
  await expect.poll(() => requests).toBe(1);
  release();
  await expect(page.getByText("Your newsletter subscription has been saved.", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "newsletter" }]);
});

test("a malformed professional receipt preserves values and retry can succeed", async ({ page }) => {
  let requests = 0;
  await page.route("https://api.hsforms.com/**", async (route) => {
    requests += 1;
    expect(route.request().postDataJSON().fields).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "company", value: "Test Practice" }),
      expect.objectContaining({ name: "message", value: "Please show us the workspace." }),
    ]));
    await route.fulfill({ json: requests === 1 ? {} : { inlineMessage: "Accepted" } });
  });
  await page.goto("/professionals#book-demo");
  const form = page.getByRole("form", { name: "Book a Demo" });
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Practice name", { exact: false }).fill("Test Practice");
  await form.getByLabel("Message (optional)", { exact: true }).fill("Please show us the workspace.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Book a Demo" }).click();
  await expect(form.getByRole("alert")).toContainText("We couldn’t confirm receipt");
  await expect(form.getByLabel("Work email", { exact: true })).toHaveValue("test@example.com");
  await expect(form.getByLabel("Practice name", { exact: false })).toHaveValue("Test Practice");
  await expect(form.getByLabel("Message (optional)", { exact: true })).toHaveValue("Please show us the workspace.");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
  await form.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your demo request was received." })).toContainText("We'll contact you to arrange a time.");
  expect(requests).toBe(2);
});

test("clinic requests retain the listing, recover after timeout and omit form data from events", async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  let message = "";
  await page.route("https://api.hsforms.com/**", async (route) => {
    requests += 1;
    message = route.request().postDataJSON().fields.find((field: { name: string }) => field.name === "message").value;
    if (requests > 1) await route.fulfill({ json: { inlineMessage: "Accepted" } });
  });
  await page.goto("/clinics/submit?listing=holosophy-london");
  const form = page.getByRole("form", { name: "Send listing request" });
  await expect(form.getByText("About listing: holosophy-london")).toBeVisible();
  await form.getByLabel("Email", { exact: true }).fill("test@example.com");
  await form.getByRole("combobox", { name: "What would you like to do?" }).selectOption("correction");
  await form.getByRole("textbox", { name: "Your request" }).fill("Please correct the business hours.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send listing request" }).click();
  await expect.poll(() => requests).toBe(1);
  await page.clock.fastForward(16000);
  await expect(form.getByRole("alert")).toContainText("We couldn’t confirm receipt");
  await expect(form.getByRole("textbox", { name: "Your request" })).toHaveValue("Please correct the business hours.");
  await form.getByRole("button", { name: "Send listing request" }).click();
  await expect(page.getByText("Your listing request was received.", { exact: true })).toBeVisible();
  expect(message).toBe("Listing: holosophy-london\nRequester: Member / visitor\nRequest: correction\nPlease correct the business hours.");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "clinic" }]);
});

test("a practice representative can request profile confirmation using the existing message field", async ({ page }) => {
  let fields: { name: string; value: string }[] = [];
  await page.route("https://api.hsforms.com/**", (route) => {
    fields = route.request().postDataJSON().fields;
    return route.fulfill({ json: { inlineMessage: "Accepted" } });
  });
  await page.goto("/clinics/submit?listing=holosophy-london&role=practice");
  const form = page.getByRole("form", { name: "Send listing request" });
  await expect(form.getByRole("radio", { name: "A practice representative" })).toBeChecked();
  await form.getByRole("radio", { name: "A member or visitor" }).check();
  await expect(form.getByRole("option", { name: "Request profile ownership verification" })).toHaveCount(0);
  await form.getByRole("radio", { name: "A practice representative" }).check();
  await form.getByRole("combobox").selectOption("claim");
  await form.getByLabel("Practice or business name").fill("Test Practice");
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Your request", { exact: true }).fill("Please review our public profile.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send listing request" }).click();
  await expect(page.getByText("Your listing request was received.", { exact: true })).toBeVisible();
  expect(fields.find((field) => field.name === "message")?.value).toBe("Listing: holosophy-london\nRequester: Practice representative\nRequest: claim\nPlease review our public profile.");
  expect(fields.map((field) => field.name).sort()).toEqual(["company", "email", "message"]);
});
