import { expect, test } from "@playwright/test";

test("editorial cards filter by category and open an article", async ({ page }) => {
  await page.goto("/blog");
  const cards = page.locator("main a.surface-card-feature");
  const total = await cards.count();
  expect(total).toBeGreaterThan(1);
  await expect(cards.first().getByRole("heading", { level: 2 })).toBeVisible();
  await page.getByRole("button", { name: "Product Updates", exact: true }).click();
  await expect.poll(() => cards.count()).toBeLessThan(total);
  expect(await cards.count()).toBeGreaterThan(0);
  const title = await cards.first().locator("h2").innerText();
  const href = await cards.first().getAttribute("href");
  await cards.first().click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator("h1")).toHaveText(title);
});

test("the featured editorial card stacks cleanly on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/blog");
  const card = page.locator("main a.surface-card-feature").first();
  const image = await card.locator("img").first().boundingBox();
  const title = await card.locator("h2").boundingBox();
  expect(title!.y).toBeGreaterThanOrEqual(image!.y + image!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
