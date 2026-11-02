import { expect, test } from "@playwright/test";
import { providerShowcase } from "./fixtures/provider-site";

const FEATURES = [
  "Chat with Your Health",
  "Health Timeline",
  "Specialist-Ready Reports",
  "Health Awareness Score",
  "Flare-Up Trigger Patterns",
  "Log Life Events",
  "Nutrition",
  "Workouts & Recovery",
  "Mindfulness & Wellbeing",
];

const PRACTICE_FEATURES = [
  "Client records",
  "Client-controlled sharing",
  "Services & online booking",
  "Appointments",
  "Sessions & notes",
  "Care programmes & follow-up",
  "xHeal AI",
  "Messages",
  "Practice analytics",
  "Team & roles",
];
const PRACTICE_SLUGS = [
  "client-records",
  "health-data-sharing",
  "online-booking",
  "appointments",
  "session-notes",
  "care-programmes",
  "xheal-ai",
  "messages",
  "practice-analytics",
  "team-and-roles",
];

test.beforeEach(async ({ page }) => {
  await page.route("**/models/*.glb", route => route.abort());
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("desktop Features menu opens, closes and leads to feature pages", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  const capsule = page.locator(".nav-capsule");
  const trigger = capsule.getByRole("button", { name: "Features", exact: true });
  const panel = capsule.locator(".nav-features__panel");

  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(panel).toBeHidden();

  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel.getByRole("link")).toHaveText(FEATURES);

  // Escape closes and returns focus; outside interaction also closes.
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.mouse.click(20, 700);
  await expect(panel).toBeHidden();

  // Every entry is a real page; navigation closes the menu and marks it current.
  for (const link of await panel.getByRole("link").all()) {
    expect(await link.getAttribute("href")).toMatch(/^\/[a-z-]+$/);
  }
  await trigger.click();
  await panel.getByRole("link", { name: "Nutrition", exact: true }).click();
  await expect(page).toHaveURL("/nutrition");
  await expect(panel).toBeHidden();
  await expect(trigger).toHaveAttribute("data-current", "true");
  await expect(panel.getByRole("link", { name: "Nutrition", exact: true, includeHidden: true })).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");

  // The practice view lists Provider Workspace features instead; the minimal
  // provider site has none to list.
  await capsule.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL("/professionals");
  if (!providerShowcase) {
    await expect(trigger).toHaveCount(0);
    await expect(capsule.locator(".nav-features__panel")).toHaveCount(0);
    return;
  }
  await trigger.click();
  await expect(panel.getByRole("link")).toHaveText(PRACTICE_FEATURES);
  await expect(panel.getByRole("link", { name: "Nutrition", exact: true })).toHaveCount(0);
});

test("practice feature pages keep the practice view and lead to a demo", async ({ page }) => {
  test.skip(!providerShowcase, "Feature pages are part of the full provider site.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/professionals");
  const capsule = page.locator(".nav-capsule");
  const trigger = capsule.getByRole("button", { name: "Features", exact: true });
  await trigger.click();
  await capsule.locator(".nav-features__panel").getByRole("link", { name: "xHeal AI", exact: true }).click();
  await expect(page).toHaveURL("/professionals/xheal-ai");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toBeInViewport();
  await expect(trigger).toHaveAttribute("data-current", "true");
  await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", "https://xheal.ai/professionals/xheal-ai");
  // No visible breadcrumb or eyebrow; the trail stays in structured data.
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
  expect((await page.locator("script[type='application/ld+json']").allTextContents()).join("")).toContain("\"BreadcrumbList\"");

  // Related features move between pages without leaving the practice view.
  await page.getByRole("region", { name: "More of Provider Workspace" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/professionals\/[a-z-]+$/);
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");

  await page.locator("main").getByRole("link", { name: "Book a Demo", exact: true }).first().click();
  await expect(page).toHaveURL("/professionals#book-demo");
  await expect(page.getByLabel("Work email", { exact: true })).toBeInViewport();
});

for (const theme of ["light", "dark"] as const) {
  test(`every practice feature page renders without errors or overflow on a phone in the ${theme} theme`, async ({ page }) => {
    test.skip(!providerShowcase, "Feature pages are part of the full provider site.");
    await page.setViewportSize({ width: 390, height: 844 });
    if (theme === "dark") await page.addInitScript(() => localStorage.setItem("xheal-theme", "dark"));
    // React reports hydration mismatches through console.error, not pageerror.
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    for (const slug of PRACTICE_SLUGS) {
      const response = await page.goto(`/professionals/${slug}`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.locator("html"), slug).toHaveAttribute("data-surface", theme);
      await expect(page.locator("h1"), slug).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug} overflow`).toBe(true);
      // Let link prefetches finish: WebKit reports a fetch aborted by the next
      // goto as a page error, which is the test's doing, not the page's.
      await page.waitForLoadState("networkidle");
    }
    expect(errors).toEqual([]);
    expect((await page.goto("/professionals/not-a-feature"))?.status()).toBe(404);
  });
}

test("the desktop Features menu closes when keyboard focus leaves it", async ({ page, browserName }) => {
  // WebKit's default Tab order skips links (Safari's "Press Tab to highlight").
  test.skip(browserName === "webkit", "Tab does not move between links in WebKit by default");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/about");
  const trigger = page.locator(".nav-capsule").getByRole("button", { name: "Features", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  for (let i = 0; i < 9; i++) await page.keyboard.press("Tab");
  await expect(page.locator(".nav-features__item").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("mobile Features group expands inside the menu and closes it on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("#mobile-menu");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const toggle = menu.getByRole("button", { name: "Features", exact: true });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(menu.locator(".nav-sheet__sublist")).toBeHidden();

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(menu.locator(".nav-sheet__sublist").getByRole("link")).toHaveText(FEATURES);
  await menu.getByRole("link", { name: "Health Timeline", exact: true }).click();
  await expect(page).toHaveURL("/health-timeline");
  await expect(menu).toBeHidden();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
});

test("the minimal provider site sends practice feature URLs to the practice page", async ({ page }) => {
  test.skip(providerShowcase, "The full provider site publishes feature pages.");
  for (const slug of PRACTICE_SLUGS) {
    await page.goto(`/professionals/${slug}`);
    await expect(page).toHaveURL("/professionals");
  }
});
