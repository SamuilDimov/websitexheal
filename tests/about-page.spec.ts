import { expect, test } from "@playwright/test";

test("the milestone rail exposes the full company history on desktop and mobile", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/about");
    const events = page.locator(".timeline__item");
    await expect(events).toHaveCount(22);
    await events.last().scrollIntoViewIfNeeded();
    await expect(events.last().getByRole("heading")).toBeVisible();
    expect(await events.locator(".timeline__date").allTextContents()).not.toContain("");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test.describe("static About content", () => {
  test.use({ javaScriptEnabled: false });
  test("both purposes, the team and history are readable before hydration", async ({ page }) => {
    await page.goto("/about?audience=practices");
    await expect(page.locator("h1")).toHaveText("About xHeal");
    await expect(page.getByRole("heading", { name: "Keep your story together." })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Start with the context." })).toBeVisible();
    await expect(page.locator("#team-heading")).toBeVisible();
    await expect(page.locator(".timeline__item")).toHaveCount(22);
    await expect(page.getByRole("link", { name: "See the practice workflow" })).toHaveAttribute("href", "/professionals#how-it-works");
  });
});
