import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep real scrolling and motion preferences, but use the device fallback.
  // Software-GPU shader startup can block CI's main thread for several seconds;
  // device-animation.spec.ts exercises the live models and their handoff.
  await page.route("**/models/*.glb", route => route.abort());
});

for (const mobile of [false, true]) {
  const view = mobile ? "mobile" : "desktop";

  test(`header topics are pages, not landing-page sections, on ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 });
    const navigation = page.locator(mobile ? "#mobile-menu .nav-sheet__links" : ".nav-capsule__links");
    for (const path of ["/", "/professionals", "/about", "/chat-with-your-health", "/blog?audience=practices"]) {
      await page.goto(path);
      const hrefs = await navigation.locator("a").evaluateAll(links => links.map(link => link.getAttribute("href")));
      expect(hrefs.length, path).toBeGreaterThan(0);
      for (const href of hrefs) {
        expect(href, `${path} header link`).not.toContain("#");
        expect(href, `${path} header link`).not.toMatch(/^\/professionals\/guides/);
      }
      const footerHrefs = await page.locator("footer a").evaluateAll(links => links.map(link => link.getAttribute("href")));
      expect(footerHrefs.length, path).toBeGreaterThan(0);
      for (const href of footerHrefs) expect(href, `${path} footer link`).not.toContain("#");
    }
  });

  test(`the selected demo anchor scrolls back to its target on ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const navigation = page.locator(mobile ? "#mobile-menu" : ".nav-capsule");
    const openMenu = async () => {
      if (mobile) await page.getByRole("button", { name: "Toggle menu" }).click();
    };
    await page.goto("/professionals");
    await page.evaluate(() => document.fonts.ready);
    const href = "/professionals#book-demo";
    const link = navigation.getByRole("link", { name: "Book a Demo", exact: true });
    const targetTop = () => page.locator("#book-demo").evaluate((element) => Math.round(element.getBoundingClientRect().top));

    await openMenu();
    await link.click();
    await expect(page).toHaveURL(href);
    await expect.poll(async () => Math.abs((await targetTop()) - 88), { timeout: 15_000 }).toBeLessThanOrEqual(1);
    const historyLength = await page.evaluate(() => history.length);

    // Scrolling does not change the URL: activating the same link again
    // must return to the anchor without adding history.
    await page.mouse.move(20, 450);
    await page.mouse.wheel(0, -900);
    await expect.poll(async () => Math.abs((await targetTop()) - 88)).toBeGreaterThan(50);
    await openMenu();
    await link.press("Enter");
    if (mobile) {
      await expect(page.locator("#mobile-menu")).toBeHidden();
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    }
    await expect.poll(async () => Math.abs((await targetTop()) - 88), { timeout: 15_000 }).toBeLessThanOrEqual(1);
    await expect(page).toHaveURL(href);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  });

  test(`switching audiences opens the other landing page at the top on ${view}`, async ({ page }) => {
    await page.setViewportSize({ width: mobile ? 390 : 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const navigation = page.locator(mobile ? "#mobile-menu" : ".nav-capsule");
    const openMenu = async () => {
      if (mobile) await page.getByRole("button", { name: "Toggle menu" }).click();
    };

    // Feature and shared pages used to be re-themed in place: the practice
    // switch kept consumer content and only turned the page dark.
    for (const start of ["/#how-it-works", "/chat-with-your-health", "/about?ref=team#team"]) {
      await page.goto(start);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
      await openMenu();
      await navigation.getByRole("link", { name: "For practices", exact: true }).click();
      await expect(page).toHaveURL("/professionals");
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator("h1")).toBeInViewport();
    }

    for (const start of ["/professionals#pricing", "/about?audience=practices", "/blog?audience=practices"]) {
      await page.goto(start);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
      await openMenu();
      await navigation.getByRole("link", { name: "For you", exact: true }).click();
      await expect(page).toHaveURL("/");
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page.locator("h1")).toBeInViewport();
      if (mobile) {
        await expect(navigation).toBeHidden();
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      }
    }

    await page.goBack();
    await expect(page).toHaveURL("/blog?audience=practices");
    await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  });
}
