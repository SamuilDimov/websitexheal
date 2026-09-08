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
