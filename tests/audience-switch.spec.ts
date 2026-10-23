import { expect, test } from "@playwright/test";

test("audience options retain their identity across repeated Guides round trips", async ({ page }) => {
  await page.route("**/models/*.glb", route => route.abort());
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const switches = page.locator(".aud-switch");
  await expect(switches).toHaveCount(2);
  await expect(switches.first()).toHaveAttribute("data-ready", "true");

  // Both the desktop capsule and mobile sheet persist across client navigation.
  // Their option identities belong to audiences, not changing destination URLs
  // (which can even coincide on audience-specific pages in production).
  const originalOptions = await switches.locator("a").elementHandles();
  expect(originalOptions).toHaveLength(4);

  for (let trip = 0; trip < 4; trip++) {
    await page.locator("footer").getByRole("link", { name: "Guides", exact: true }).click();
    await expect(page).toHaveURL("/guides");
    // Guides is consumer-only: both options share a destination. Their React
    // keys must remain distinct even when their hrefs are identical.
    for (const link of await switches.locator("a").all()) {
      await expect(link).toHaveAttribute("href", "/guides");
    }
    for (const option of originalOptions) {
      expect(await option.evaluate(node => node.isConnected), "Audience links should survive route changes").toBe(true);
    }
    await page.getByRole("banner").getByRole("link", { name: "xHeal", exact: true }).click();
    await expect(page).toHaveURL("/");
    for (const control of await switches.all()) {
      await expect(control.locator("a")).toHaveText(["For you", "For practices"]);
      await expect(control.locator("a[data-active='true']")).toHaveText("For you");
    }
    for (const option of originalOptions) {
      expect(await option.evaluate(node => node.isConnected)).toBe(true);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const menu = page.locator("#mobile-menu");
  await expect(menu).toBeVisible();
  await expect(menu.locator(".aud-switch a")).toHaveText(["For you", "For practices"]);
  await menu.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL("/professionals");
  await expect(menu).toBeHidden();
});
