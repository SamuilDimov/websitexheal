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

test("grid cards share one media size and the page uses the site header scale", async ({ page }) => {
  await page.goto("/blog");
  const fontSize = await page.locator("h1").evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(fontSize).toBeLessThanOrEqual(48);
  const media = page.locator("main .grid a.surface-card-feature > div:first-child");
  const sizes = await media.evaluateAll((elements) => elements.slice(0, 6).map((element) => {
    const { width, height } = element.getBoundingClientRect();
    return { width: Math.round(width), height: Math.round(height) };
  }));
  expect(sizes.length).toBeGreaterThanOrEqual(3);
  for (const size of sizes) {
    expect(size.width).toBe(sizes[0].width);
    expect(size.height).toBe(sizes[0].height);
    expect(Math.abs(size.width / size.height - 1.6)).toBeLessThan(0.02);
  }
});

test("blog cards end on the same edge as the closing phone section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const route of ["/blog", "/blog/xheal-at-sacred-vitality"]) {
    await page.goto(route);
    const edges = await page.evaluate(() => {
      const grid = [...document.querySelectorAll("main .grid")].filter((element) => element.querySelector("a.surface-card-feature")).at(-1);
      const closing = document.getElementById("closing-heading")?.closest(".x-container")?.firstElementChild;
      return [grid, closing].map((element) => {
        const box = element!.getBoundingClientRect();
        return [Math.round(box.left), Math.round(box.right)];
      });
    });
    expect(edges[0], route).toEqual(edges[1]);
  }
});

test("article pages use the full container with a working table of contents", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/blog/xheal-at-sacred-vitality");
  const edges = await page.evaluate(() => {
    const box = (element: Element | null | undefined) => {
      const rect = element!.getBoundingClientRect();
      return [Math.round(rect.left), Math.round(rect.right)];
    };
    return {
      cover: box(document.querySelector("main section img")),
      sidebar: box(document.querySelector('main aside[aria-label="In this article"]')),
      closing: box(document.getElementById("closing-heading")?.closest(".x-container")?.firstElementChild),
    };
  });
  expect(edges.cover).toEqual(edges.closing);
  expect(edges.sidebar[1]).toBe(edges.closing[1]);
  const toc = page.getByRole("navigation", { name: "In this article" });
  await toc.getByRole("link", { name: "Thank you, Sacred Vitality" }).click();
  await expect(page).toHaveURL(/#thank-you-sacred-vitality$/);
  await expect(page.getByRole("heading", { name: "Thank you, Sacred Vitality" })).toBeInViewport();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(toc).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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
