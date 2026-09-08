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
  await page.route("https://api.hsforms.com/**", async (route) => {
    requests += 1;
    const payload = route.request().postDataJSON();
    expect(payload.legalConsentOptions.consent.communications[0].subscriptionTypeId).toBe(123);
    await pending;
    await route.fulfill({ json: { inlineMessage: "Accepted" } });
  });
  await page.goto("/clinics/methodology");
  const form = page.getByRole("form", { name: "Subscribe", exact: true });
  await form.getByLabel("Email", { exact: true }).fill("test@example.com");
  await form.getByRole("button", { name: "Subscribe", exact: true }).click();
  expect(requests).toBe(0);
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Subscribe", exact: true }).click();
  await expect(form.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await form.dispatchEvent("submit");
  await expect.poll(() => requests).toBe(1);
  release();
  await expect(page.getByText("Your subscription request was received.", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "newsletter" }]);
});

test("a malformed professional receipt preserves values and retry can succeed", async ({ page }) => {
  let requests = 0;
  await page.route("https://api.hsforms.com/**", async (route) => {
    requests += 1;
    await route.fulfill({ json: requests === 1 ? {} : { inlineMessage: "Accepted" } });
  });
  await page.goto("/professionals#early-access");
  const form = page.getByRole("form", { name: "Request early access" });
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Practice or business name").fill("Test Practice");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Request early access" }).click();
  await expect(form.getByRole("alert")).toContainText("We couldn’t confirm receipt");
  await expect(form.getByLabel("Work email", { exact: true })).toHaveValue("test@example.com");
  await expect(form.getByLabel("Practice or business name")).toHaveValue("Test Practice");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
  await form.getByRole("button", { name: "Request early access" }).click();
  await expect(page.getByText("Thank you — your request has been received.", { exact: false })).toBeVisible();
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
  await expect(page.getByText("Thank you — your request has been received.", { exact: false })).toBeVisible();
  expect(message).toBe("Listing: holosophy-london\nRequester: Member / visitor\nRequest: correction\nPlease correct the business hours.");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "clinic" }]);
});

test("a practice representative can request profile confirmation using the existing message field", async ({ page }) => {
  let fields: { name: string; value: string }[] = [];
  await page.route("https://api.hsforms.com/**", (route) => {
    fields = route.request().postDataJSON().fields;
    return route.fulfill({ json: { inlineMessage: "Accepted" } });
  });
  await page.goto("/clinics/submit?listing=holosophy-london");
  const form = page.getByRole("form", { name: "Send listing request" });
  await expect(form.getByRole("option", { name: "Confirm a practice profile" })).toHaveCount(0);
  await form.getByRole("radio", { name: "A practice representative" }).check();
  await form.getByRole("combobox").selectOption("claim");
  await form.getByLabel("Practice or business name").fill("Test Practice");
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Your request", { exact: true }).fill("Please review our public profile.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send listing request" }).click();
  await expect(page.getByText("Thank you — your request has been received.", { exact: false })).toBeVisible();
  expect(fields.find((field) => field.name === "message")?.value).toBe("Listing: holosophy-london\nRequester: Practice representative\nRequest: claim\nPlease review our public profile.");
  expect(fields.map((field) => field.name).sort()).toEqual(["company", "email", "message"]);
});
