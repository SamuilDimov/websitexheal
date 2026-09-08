import { expect, test } from "@playwright/test";

test("switches audiences and restores the correct header and closing", async ({ page }) => {
  await page.goto("/");
  const capsule = page.locator(".nav-capsule");
  await expect(capsule).toHaveAttribute("data-surface", "light");
  await expect(capsule.locator(".nav-logo")).not.toHaveCSS("filter", "none");
  await expect(capsule.getByRole("link", { name: /^(EN|BG)$/ })).toHaveCount(0);

  await page.locator("main + [data-nav-surface]").evaluate((element) => {
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top, behavior: "instant" });
  });
  await expect(capsule).toHaveAttribute("data-surface", "dark");

  await capsule.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL(/\/professionals$/);
  await expect(capsule).toHaveAttribute("data-surface", "dark");
  await expect(capsule.getByRole("link", { name: "Early access", exact: true })).toBeVisible();
  await expect(page.locator("#closing-heading")).toHaveCount(0);
  await capsule.getByRole("link", { name: "Early access", exact: true }).click();
  await expect(page.getByLabel("Work email", { exact: true })).toBeInViewport();

  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("See how your health fits together.");
  await expect(capsule).toHaveAttribute("data-surface", "light");
  await expect(page.locator("#closing-heading")).toHaveCount(1);
});

test("mobile navigation switches audiences, closes with Escape, and unlocks on resize", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("#mobile-menu");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL(/\/professionals$/);
  await expect(menu).toBeHidden();
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");

  await page.getByRole("button", { name: "Toggle menu" }).click();
  await expect(menu).toHaveAttribute("data-surface", "dark");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Toggle menu" })).toBeFocused();

  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});

test("key templates fit narrow and tablet viewports", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/professionals", "/blog", "/about", "/guides", "/chat-with-your-health"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} at ${width}px`).toBe(true);
      const nav = await page.locator(".nav-capsule").boundingBox();
      expect(nav!.x, `${path} header left at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(nav!.x + nav!.width, `${path} header right at ${width}px`).toBeLessThanOrEqual(width);
    }
  }
});
