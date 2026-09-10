import { expect, test } from "@playwright/test";

const featurePaths = [
  "/flare-up-trigger-patterns", "/chat-with-your-health", "/health-awareness",
  "/health-timeline", "/specialist-ready-reports#example-summary", "/log-life-events",
  "/workouts", "/nutrition", "/mindfulness",
];

test("the bento leads to every feature and supports return navigation", async ({ page }) => {
  await page.goto("/");
  const bento = page.locator("#features");
  for (const path of featurePaths) {
    await expect(bento.locator(`a[href='${path}']`)).toHaveCount(1);
  }
  await bento.locator("a[href='/chat-with-your-health']").click();
  await expect(page).toHaveURL(/\/chat-with-your-health$/);
  await expect(page.locator("h1")).toBeVisible();
  await page.goBack();
  await expect(bento.getByRole("heading", { level: 3 })).toHaveCount(9);
});

test.describe("server-rendered experience", () => {
  test.use({ javaScriptEnabled: false });

  test("both audiences have real product visuals before JavaScript", async ({ page }) => {
    for (const [path, hero] of [["/", "#hero"], ["/professionals", "#pro-hero"]]) {
      await page.goto(path);
      const poster = page.locator(`${hero} img[data-device-poster]`);
      await expect(poster).toBeVisible();
      await expect(poster).toHaveCSS("opacity", "1");
      expect(await poster.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(poster).not.toHaveAttribute("alt", "");
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("features and the example report remain accessible without hydration", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#features h3")).toHaveCount(9);
    await expect(page.locator(".how-step h3")).toHaveCount(3);
    await page.locator("#features a[href='/specialist-ready-reports#example-summary']").click();
    await expect(page).toHaveURL(/\/specialist-ready-reports#example-summary$/);
    await expect(page.locator("#example-summary-heading")).toBeInViewport();
  });
});

test("mobile first action precedes the poster and navigation events contain only allowlisted values", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const events: unknown[] = [];
    Object.assign(window, { marketingEvents: events });
    window.addEventListener("xheal:marketing", ((event: CustomEvent) => events.push(event.detail)) as EventListener);
  });
  await context.route("https://apps.apple.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<h1>Test App Store destination</h1>" }));
  await page.goto("/?ignored=private-example");
  const hero = page.locator("#hero");
  const store = hero.getByRole("link", { name: "Download on the App Store" });
  const action = (await store.boundingBox())!;
  const device = (await hero.locator("[data-device]").boundingBox())!;
  expect(action.y + action.height).toBeLessThan(device.y);
  await expect(store).toHaveAttribute("href", "https://apps.apple.com/us/app/xheal/id6748074977");
  await expect(store).toHaveAttribute("target", "_blank");
  // WebKit can hand App Store URLs to a native handler rather than expose a
  // browser popup. This test measures link intent, not an install or app launch.
  await store.click();
  await page.locator("#features a[href='/specialist-ready-reports#example-summary']").click();
  await expect(page.locator("#example-summary-heading")).toBeInViewport();
  await expect.poll(() => page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents.length)).toBe(2);
  const events = await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents);
  expect(events).toEqual([
    { event: "app_store_clicked", surface: "hero" },
    { event: "task_link_clicked", action: "summary-example", surface: "other" },
  ]);
});

test("the home hero remains visible when 3D downloads are blocked", async ({ page }) => {
  await page.route("**/models/*.glb", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#hero [data-device]")).toHaveAttribute("data-device-state", "fallback");
  const phone = page.locator("#hero [data-device-poster]");
  await expect(phone).toBeVisible();
  await expect(phone).toHaveCSS("opacity", "1");
  expect(await phone.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("#hero").getByRole("link", { name: "Download on the App Store" })).toBeVisible();
});
