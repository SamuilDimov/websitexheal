import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep real scrolling and motion preferences, but use the device fallback.
  // Software-GPU shader startup can block CI's main thread for several seconds;
  // device-animation.spec.ts exercises the live models and their handoff.
  await page.route("**/models/*.glb", route => route.abort());
});

for (const mobile of [false, true]) {
  const view = mobile ? "mobile" : "desktop";

  test(`selected section links scroll back to their target on ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: mobile ? "reduce" : "no-preference" });
    const navigation = page.locator(mobile ? "#mobile-menu" : ".nav-capsule");
    const openMenu = async () => {
      if (mobile) await page.getByRole("button", { name: "Toggle menu" }).click();
    };

    for (const path of ["/professionals", "/"]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const sections = path === "/professionals"
        ? ["workspace", "how-it-works", "pricing", "book-demo"]
        : ["features", "how-it-works"];

      for (const id of sections) {
        const href = `${path}#${id}`;
        const link = navigation.locator(`a[href="${href}"]:not(.aud-switch__opt)`);
        const target = page.locator(`#${id}`);
        const targetTop = () => target.evaluate((element) => Math.round(element.getBoundingClientRect().top));

        await openMenu();
        await link.click();
        await expect(page).toHaveURL(href);
        await expect.poll(targetTop).toBe(88);
        const historyLength = await page.evaluate(() => history.length);

        // Scrolling does not change the URL: both mouse and keyboard activation
        // must return to the anchor even when it is already the selected link.
        for (const offset of [650, -350]) {
          await target.evaluate((element, distance) => {
            window.scrollTo({ top: scrollY + element.getBoundingClientRect().top + distance, behavior: "instant" });
          }, offset);
          await expect.poll(targetTop).not.toBe(88);
          if (id !== "book-demo") await expect(link).toHaveAttribute("aria-current", "location");

          await openMenu();
          if (offset > 0) await link.click();
          else await link.press("Enter");

          if (mobile) {
            await expect(navigation).toBeHidden();
            await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
            await expect(page.locator("main")).not.toHaveAttribute("inert", "");
          }
          await expect.poll(targetTop).toBe(88);
          await expect(page).toHaveURL(href);
          expect(await page.evaluate(() => history.length)).toBe(historyLength);
        }
      }
    }
  });

  test(`switching landing-page audiences starts at the top on ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const navigation = page.locator(mobile ? "#mobile-menu" : ".nav-capsule");
    const openMenu = async () => {
      if (mobile) await page.getByRole("button", { name: "Toggle menu" }).click();
    };

    for (const [consumerSection, practiceSection] of [["features", "workspace"], ["how-it-works", "how-it-works"]]) {
      await page.goto(`/#${consumerSection}`);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
      await openMenu();
      await navigation.getByRole("link", { name: "For practices", exact: true }).click();
      await expect(page).toHaveURL("/professionals");
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator("h1")).toBeInViewport();

      await page.goto(`/professionals#${practiceSection}`);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
      await openMenu();
      await navigation.getByRole("link", { name: "For you", exact: true }).click();
      await expect(page).toHaveURL("/");
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator("h1")).toBeInViewport();
      if (mobile) {
        await expect(navigation).toBeHidden();
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      }
    }
  });
}
