import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-09-09T12:00:00Z") });
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { marketingEvents: events });
    window.addEventListener("xheal:marketing", ((event: CustomEvent) => events.push(event.detail)) as EventListener);
  });
});

test("the confirmed recipient opens separately and explains signed-out continuation", async ({ page, context }) => {
  await context.route("https://app.example.test/**", (route) => route.fulfill({ contentType: "text/html", body: "<h1>Fictional app sign-in</h1>" }));
  await page.goto("/validation-handoff");
  const panel = page.getByTestId("connected");
  const link = panel.getByRole("link", { name: "Share your health picture" });
  await expect(link).toHaveAttribute("href", "https://app.example.test/marketplace/provider-fixture");
  await expect(panel).toContainText("Opening the link does not share your information.");
  const popupPromise = page.waitForEvent("popup");
  await link.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL("https://app.example.test/marketplace/provider-fixture");
  await expect(page).toHaveURL(/\/validation-handoff$/);
  await expect(panel.getByRole("status")).toContainText("If sign-in takes you away from this provider, return here and select “Share your health picture” again.");
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([{ event: "clinic_action_clicked", listing_slug: "connected-fixture", action: "sharing" }]);
  await popup.close();
});

test("expired, unconfigured and unconnected recipients keep direct-contact recovery", async ({ page }) => {
  await page.goto("/validation-handoff");
  await expect(page.getByTestId("expired")).toContainText("needs to be rechecked");
  await expect(page.getByTestId("unavailable")).toContainText("temporarily unavailable");
  await expect(page.getByTestId("unconnected")).toContainText("Health sharing through xHeal is not available for this listing.");
  for (const name of ["expired", "unavailable", "unconnected"]) await expect(page.getByTestId(name).getByRole("link", { name: "Share your health picture" })).toHaveCount(0);
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
});

test("expiry is checked on click even before a timer or focus refresh", async ({ page, context }) => {
  await page.goto("/validation-handoff");
  const panel = page.getByTestId("connected");
  const link = panel.getByRole("link", { name: "Share your health picture" });
  await expect(link).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-10-01T00:00:00Z"));
  await link.click();
  await expect(panel).toContainText("needs to be rechecked");
  await expect(link).toHaveCount(0);
  expect(context.pages()).toHaveLength(1);
  expect(await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents)).toEqual([]);
});

test("returning to a tab refreshes connection availability", async ({ page }) => {
  await page.goto("/validation-handoff");
  const panel = page.getByTestId("connected");
  await expect(panel.getByRole("link", { name: "Share your health picture" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-10-01T00:00:00Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(panel).toContainText("needs to be rechecked");
});
