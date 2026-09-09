import { expect, test } from "@playwright/test";

const featurePaths = [
  "/flare-up-trigger-patterns", "/chat-with-your-health", "/health-awareness",
  "/health-timeline", "/specialist-ready-reports", "/log-life-events",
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

test("the mobile insight row can reach its last card without page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const last = page.getByRole("tab", { name: "3 / 3" });
  await last.click();
  await expect(last).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#signals-row > li").last()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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

  test("all features and native FAQs work without hydration", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#features h3")).toHaveCount(9);
    const question = page.locator("#faq details").first();
    await question.locator("summary").click();
    await expect(question).toHaveAttribute("open", "");
    await expect(question.locator("p")).toBeVisible();
    const source = page.locator("#example-record");
    await source.locator("summary").click();
    await expect(source).toHaveAttribute("open", "");
    await expect(source.locator("p")).toContainText("Fictional source extract");
    await expect(page.getByRole("article", { name: "Illustrative appointment summary" })).toContainText("What I want to discuss");
  });
});

test("mobile first action precedes the poster and example events contain only allowlisted values", async ({ page, context }) => {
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
  await hero.getByRole("link", { name: "See an example summary" }).click();
  await page.locator("#example-note summary").click();
  await expect(page.locator("#example-note")).toHaveAttribute("open", "");
  await expect(store).toHaveAttribute("href", "https://apps.apple.com/us/app/xheal/id6748074977");
  await expect(store).toHaveAttribute("target", "_blank");
  // WebKit can hand App Store URLs to a native handler rather than expose a
  // browser popup. This test measures link intent, not an install or app launch.
  await store.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents.length)).toBe(3);
  const events = await page.evaluate(() => (window as unknown as { marketingEvents: unknown[] }).marketingEvents);
  expect(events).toEqual([
    { event: "task_link_clicked", action: "summary-example", surface: "hero" },
    { event: "summary_source_opened", source: "note" },
    { event: "app_store_clicked", surface: "hero" },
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
