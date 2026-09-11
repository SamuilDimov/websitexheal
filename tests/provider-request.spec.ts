import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { marketingEvents: events });
    window.addEventListener("xheal:marketing", ((event: CustomEvent) => events.push(event.detail)) as EventListener);
  });
});

test("provider details send in place with consent and prevent duplicate submissions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let requests = 0;
  let release: () => void = () => {};
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/provider-request", async route => {
    requests += 1;
    expect(route.request().postDataJSON()).toMatchObject({ company: "Test Provider", website: "https://provider.example.com", email: "test@example.com", consent: true, source: "clinic" });
    await pending;
    await route.fulfill({ json: { accepted: true } });
  });
  await page.goto("/clinics/submit");
  const form = page.getByRole("form", { name: "Send provider details" });
  const button = form.getByRole("button", { name: "Send provider details" });
  await button.click();
  expect(requests).toBe(0);
  await form.getByLabel("Provider or practice name", { exact: true }).fill("Test Provider");
  await form.getByLabel("Your email", { exact: true }).fill("test@example.com");
  await button.click();
  expect(requests).toBe(0);
  await form.getByLabel("Official website", { exact: true }).fill("provider.example.com");
  await button.click();
  expect(requests).toBe(0);
  await form.getByRole("checkbox").check();
  await button.click();
  await expect(form.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await expect(form.getByLabel("Official website", { exact: true })).toBeDisabled();
  await form.dispatchEvent("submit");
  await expect.poll(() => requests).toBe(1);
  release();
  await expect(page.getByRole("status")).toContainText("Your provider details were received.");
  await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("status")).toBeFocused();
  await expect(page).toHaveURL("/clinics/submit");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "lead_request_accepted", form_type: "clinic" }]);
});

test("listing requests keep prefilled details on failure and do not count an accepted retry twice", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/provider-request", async route => {
    requests += 1;
    expect(route.request().postDataJSON()).toMatchObject({ company: "Holosophy", website: "https://holosophy.co.uk/", message: "Listing: holosophy-london\nPlease correct this profile.", consent: true });
    await route.fulfill({ json: requests === 1 ? {} : { accepted: true, alreadyAccepted: true } });
  });
  await page.goto("/clinics/submit?listing=holosophy-london&role=practice");
  const form = page.getByRole("form", { name: "Send provider details" });
  await expect(form.getByLabel("Provider or practice name", { exact: true })).toHaveValue("Holosophy");
  await expect(form.getByLabel("Official website", { exact: true })).toHaveValue("https://holosophy.co.uk/");
  await form.getByLabel("Your email", { exact: true }).fill("test@example.com");
  await form.getByRole("textbox", { name: "Note (optional)" }).fill("Please correct this profile.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send provider details" }).click();
  await expect(form.getByRole("alert")).toContainText("We couldn’t confirm receipt");
  await expect(form.getByLabel("Your email", { exact: true })).toHaveValue("test@example.com");
  await expect(form.getByLabel("Note (optional)")).toHaveValue("Please correct this profile.");
  await form.getByRole("button", { name: "Send provider details" }).click();
  await expect(page.getByRole("status")).toContainText("Your provider details were received.");
  expect(requests).toBe(2);
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
  expect(page.url()).not.toContain("test@example.com");
});

test.describe("no-JavaScript provider fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("provides an email action and never puts personal details in query strings", async ({ page }) => {
    await page.goto("/clinics/submit");
    const form = page.getByRole("form", { name: "Send provider details" });
    await expect(form.getByRole("button")).toBeDisabled();
    await expect(form.getByRole("link", { name: "email support@xheal.ai", exact: true })).toHaveAttribute("href", "mailto:support@xheal.ai");
    await expect(form).toHaveAttribute("method", "post");
  });
});
