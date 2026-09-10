import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { marketingEvents: events });
    window.addEventListener("xheal:marketing", ((event: CustomEvent) => events.push(event.detail)) as EventListener);
  });
});

test("demo requests require practice, email and consent, allow no message, and submit once", async ({ page }) => {
  let requests = 0;
  let release: () => void = () => {};
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/demo", async route => {
    requests += 1;
    expect(route.request().postDataJSON()).toMatchObject({ practice: "Test Practice", email: "test@example.com", message: "", consent: true });
    await pending;
    await route.fulfill({ json: { accepted: true } });
  });
  await page.goto("/professionals#book-demo");
  const form = page.getByRole("form", { name: "Book a Demo" });
  const button = form.getByRole("button", { name: "Book a Demo" });
  await expect(form.getByText("Opens an email draft", { exact: false })).toHaveCount(0);
  await button.click();
  expect(requests).toBe(0);
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByRole("checkbox").check();
  await button.click();
  expect(requests).toBe(0);
  await form.getByLabel("Practice name", { exact: true }).fill("   ");
  await button.click();
  expect(requests).toBe(0);
  await form.getByLabel("Practice name", { exact: true }).fill("Test Practice");
  await form.getByRole("checkbox").uncheck();
  await button.click();
  expect(requests).toBe(0);
  await form.getByRole("checkbox").check();
  await button.click();
  await expect(form.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await form.dispatchEvent("submit");
  await expect.poll(() => requests).toBe(1);
  release();
  await expect(page.getByRole("status").filter({ hasText: "Your demo request was received." })).toContainText("We'll contact you to arrange a time.");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "professional" }]);
});

test("demo email failures retain the optional message and all details for retry", async ({ page }) => {
  const message = "We have two locations.\nCan you show us document sharing?";
  let requests = 0;
  await page.route("**/api/demo", async route => {
    requests += 1;
    expect(route.request().postDataJSON().message).toBe(message);
    await route.fulfill({ json: requests === 1 ? {} : { accepted: true } });
  });
  await page.goto("/professionals#book-demo");
  const form = page.getByRole("form", { name: "Book a Demo" });
  await form.getByLabel("Practice name", { exact: true }).fill("Test Practice");
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByLabel("Message (optional)", { exact: true }).fill(message);
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Book a Demo" }).click();
  await expect(form.getByRole("alert")).toContainText("We couldn’t confirm receipt");
  await expect(form.getByLabel("Practice name", { exact: true })).toHaveValue("Test Practice");
  await expect(form.getByLabel("Work email", { exact: true })).toHaveValue("test@example.com");
  await expect(form.getByLabel("Message (optional)", { exact: true })).toHaveValue(message);
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
  await form.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your demo request was received." })).toBeVisible();
  expect(requests).toBe(2);
});

test("local demo preview does not claim an email was sent or record a lead", async ({ page }) => {
  await page.route("**/api/demo", route => route.fulfill({ json: { accepted: true, localPreview: true } }));
  await page.goto("/professionals#book-demo");
  const form = page.getByRole("form", { name: "Book a Demo" });
  await form.getByLabel("Practice name", { exact: true }).fill("Test Practice");
  await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Book a Demo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "No email was sent." })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
});
