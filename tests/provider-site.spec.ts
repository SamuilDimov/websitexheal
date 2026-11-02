import { expect, test } from "@playwright/test";
import { providerShowcase } from "./fixtures/provider-site";

test.describe("minimal provider site", () => {
  test.skip(providerShowcase, "Runs against a PROVIDER_SITE_MODE=minimal export.");

  test("the practice page shows only the Analytics screen on the hero laptop", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(new URL(request.url()).pathname));
    await page.goto("/professionals");
    await expect(page.locator("h1")).toHaveText("Make every visit build on the last.");
    await expect(page.locator("#how-it-works h3")).toHaveText(["Client-led sharing", "Better-prepared visits", "Alongside your current tools"]);
    await expect(page.getByLabel("Work email", { exact: true })).toBeVisible();

    const main = page.locator("main");
    await expect(main.locator("#pro-hero [data-device]")).toHaveCount(1);
    // No screen switcher and no other product media.
    await expect(main.locator(".pro-screens, video")).toHaveCount(0);
    for (const src of await main.locator("img").evaluateAll((images) => images.map((image) => (image as HTMLImageElement).currentSrc || image.getAttribute("src")))) {
      if (/professionals/.test(src ?? "")) expect(src).toMatch(/professionals-?\/?(laptop-poster|screen-analytics)/);
      expect(src).not.toMatch(/provider-workspace|guides\/provider/);
    }
    for (const href of await page.locator("a[href]").evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
      expect(href).not.toMatch(/^\/professionals\/|^\/blog\/xheal-provider-workspace/);
    }
    await page.waitForLoadState("networkidle");
    const showcase = requests.filter((path) => /\/(images|videos)\/(professionals|guides\/provider|optimized\/professionals)|provider-workspace/.test(path));
    for (const path of showcase) expect(path).toMatch(/laptop-poster|screen-analytics/);
  });

  test("anchors other pages link to land on their nearest section", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/professionals#pricing");
    await expect(page.getByText("Plans and pricing are covered during the demo.")).toBeInViewport();
    await page.goto("/professionals#book-demo");
    await expect(page.locator("#pro-closing-heading")).toBeInViewport();
  });

  test("retired provider URLs and media are gone", async ({ page, request }) => {
    for (const path of ["/professionals/guides", "/professionals/guides/patients/sharing-and-access", "/professionals/client-records", "/blog/xheal-provider-workspace"]) {
      await page.goto(path);
      await expect(page).toHaveURL("/professionals");
    }
    for (const path of ["/images/professionals/screen-appointments.webp", "/videos/professionals/inbox.mp4", "/images/guides/provider/workspace.webp", "/images/products/xheal-provider-workspace-demo.mp4", "/images/blog/xheal-provider-workspace.jpg"]) {
      expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
    }
  });

  test("the blog leaves out the Provider Workspace article and links to the practice page instead", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.locator("main a[href^='/blog/']").first()).toBeVisible();
    await expect(page.locator("a[href*='xheal-provider-workspace']")).toHaveCount(0);
    await page.goto("/blog/xheal-at-health-optimisation-summit");
    await expect(page.locator("main a[href='/professionals']").first()).toBeVisible();
    await expect(page.locator("a[href*='xheal-provider-workspace']")).toHaveCount(0);
  });
});

test.describe("full provider site", () => {
  test.skip(!providerShowcase, "Runs against a PROVIDER_SITE_MODE=full export.");

  test("publishes the feature pages, the launch article and retired guides still redirect", async ({ page }) => {
    await page.goto("/professionals");
    await expect(page.locator("#pro-hero [data-device]")).toHaveCount(1);
    expect((await page.goto("/professionals/xheal-ai"))?.status()).toBe(200);
    expect((await page.goto("/blog/xheal-provider-workspace"))?.status()).toBe(200);
    await page.goto("/professionals/guides");
    await expect(page).toHaveURL("/professionals");
  });
});
