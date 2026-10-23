import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Navigation also has to work with the static-device fallback. Live WebGL
  // startup is covered by device-animation.spec.ts, including slow CI GPUs.
  await page.route("**/models/*.glb", route => route.abort());
});

test("switches audiences and restores the correct header and closing", async ({ page }) => {
  await page.goto("/");
  const capsule = page.locator(".nav-capsule");
  await expect(capsule).toHaveAttribute("data-surface", "light");
  await expect(capsule.locator(".nav-logo")).not.toHaveCSS("filter", "none");
  await expect(capsule.getByRole("link", { name: /^(EN|BG)$/ })).toHaveCount(0);

  await page.locator("main + [data-nav-surface]").evaluate((element) => {
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top, behavior: "instant" });
  });
  await expect(capsule).toHaveAttribute("data-surface", "light");
  await expect(page.locator("[data-marketing-surface='footer']")).toHaveAttribute("data-surface", "light");
  await expect(page.locator(".page-wrapper")).toHaveCSS("background-color", "rgb(247, 248, 252)");

  await capsule.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL(/\/professionals$/);
  await expect(capsule).toHaveAttribute("data-surface", "dark");
  await expect(page.locator("[data-marketing-surface='footer']")).toHaveAttribute("data-surface", "dark");
  await expect(page.locator(".page-wrapper")).toHaveCSS("background-color", "rgb(0, 14, 27)");
  await expect(capsule.getByRole("link", { name: "Book a Demo", exact: true })).toBeVisible();
  await expect(page.locator("#closing-heading")).toHaveCount(0);
  await capsule.getByRole("link", { name: "Book a Demo", exact: true }).click();
  await expect(page.getByLabel("Work email", { exact: true })).toBeInViewport();

  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Stop guessing. Start knowing.");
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
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});

test("mobile menu autofocus preserves a section link already chosen by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#how-it-works");
  await expect(page.locator("#mobile-menu a[href='/#how-it-works']")).toHaveAttribute("aria-current", "location");

  // Choose a link as soon as the menu opens, before its deferred autofocus.
  // Waiting for that frame makes the former focus-stealing race deterministic.
  await page.evaluate(() => new Promise<void>((resolve) => {
    const menu = document.getElementById("mobile-menu")!;
    const observer = new MutationObserver(() => {
      if (menu.inert || !menu.classList.contains("is-open")) return;
      observer.disconnect();
      menu.querySelector<HTMLElement>("a[href='/#how-it-works']")!.focus({ preventScroll: true });
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    observer.observe(menu, { attributes: true, attributeFilter: ["class", "inert"] });
    document.querySelector<HTMLButtonElement>("button[aria-controls='mobile-menu']")!.click();
  }));

  const link = page.locator("#mobile-menu a[href='/#how-it-works']");
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await expect(page).toHaveURL("/#how-it-works");
  await expect.poll(() => page.locator("#how-it-works").evaluate(element => Math.round(element.getBoundingClientRect().top))).toBe(88);
});

test("key templates fit narrow and tablet viewports", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 768, 1024, 1200]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/professionals", "/blog", "/about", "/about?audience=practices", "/guides", "/chat-with-your-health"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} at ${width}px`).toBe(true);
      const nav = await page.locator(".nav-capsule").boundingBox();
      expect(nav!.x, `${path} header left at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(nav!.x + nav!.width, `${path} header right at ${width}px`).toBeLessThanOrEqual(width);
    }
  }
});

test("shared topics keep the practice view through navigation, reload and a new tab", async ({ page, context }) => {
  await page.goto("/professionals");
  const capsule = page.locator(".nav-capsule");
  await expect(capsule.locator(".nav-capsule__links a")).toHaveText(["Workspace", "How it works", "Pricing"]);
  await page.locator("footer").getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL("/about?audience=practices");
  await expect(capsule.getByRole("link", { name: "For practices", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(capsule.getByRole("link", { name: "xHeal", exact: true })).toHaveAttribute("href", "/professionals");
  await expect(page.locator("#closing-heading")).toHaveCount(0);
  await expect(page.locator("#practice-next-heading")).toHaveCount(1);
  await expect(page.locator("link[rel='canonical']")).toHaveCount(1);
  await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", "https://xheal.ai/about");
  await page.reload();
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await expect(capsule).toHaveAttribute("data-surface", "dark");

  await page.locator("footer").getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL("/blog?audience=practices");
  const article = page.locator("main a[href^='/blog/']").first();
  const href = (await article.getAttribute("href"))!;
  expect(href).toContain("audience=practices");
  const otherTab = await context.newPage();
  await otherTab.goto(href);
  await expect(otherTab.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await expect(otherTab.locator(".nav-capsule").getByRole("link", { name: "Book a Demo", exact: true })).toBeVisible();
  await otherTab.close();

  await article.click();
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await expect(page.getByRole("link", { name: "Explore Provider Workspace" })).toHaveAttribute("href", "/professionals#how-it-works");
  await page.locator("footer").getByRole("link", { name: "Guides", exact: true }).click();
  await expect(page).toHaveURL("/guides");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
  await expect(page.locator("main a[href^='/guides/']").first()).not.toHaveAttribute("href", /audience=practices/);
  await page.goto("/professionals");
  await page.locator("footer").getByRole("link", { name: "Pricing", exact: true }).click();
  await expect(page).toHaveURL("/professionals#pricing");
  await expect(page.locator("#pro-pricing-heading")).toBeInViewport();
  await capsule.getByRole("link", { name: "xHeal", exact: true }).click();
  await expect(page).toHaveURL("/professionals");
});

test("switching a shared page preserves topic, query and anchor across history", async ({ page }) => {
  await page.goto("/about?ref=team&audience=practices#team");
  const capsule = page.locator(".nav-capsule");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page).toHaveURL("/about?ref=team#team");
  await expect(page.locator("#team-heading")).toBeInViewport();
  await expect(capsule.getByRole("link", { name: "For you", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#closing-heading")).toHaveCount(1);
  await expect(page.locator("#practice-next-heading")).toHaveCount(0);
  await expect(capsule.locator(".nav-capsule__links a")).toHaveText(["Features", "How it works", "Find providers"]);
  await page.goBack();
  await expect(page).toHaveURL("/about?ref=team&audience=practices#team");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await page.goForward();
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
  await page.goto("/about?audience=unrecognized");
  await expect(capsule.getByRole("link", { name: "For you", exact: true })).toHaveAttribute("aria-current", "page");
});

test("How it works links and the legacy practice anchor remain accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const capsule = page.locator(".nav-capsule");
  await capsule.getByRole("link", { name: "How it works", exact: true }).click();
  await expect(page.locator("#how-heading")).toBeInViewport();
  await expect(page.locator(".how-step h3")).toHaveCount(3);
  await expect(capsule.getByRole("link", { name: "For practices", exact: true })).toHaveAttribute("href", "/professionals");
  await capsule.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL("/professionals");
  await expect(page.locator("h1")).toBeInViewport();
  await capsule.getByRole("link", { name: "How it works", exact: true }).click();
  await expect(page.locator("#shared-context-heading")).toBeInViewport();
  await expect(page.locator("#how-it-works h3")).toHaveCount(3);
  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("h1")).toBeInViewport();
  await page.goto("/professionals#shared-context");
  await expect(page.locator("#shared-context-heading")).toBeInViewport();
  await page.goto("/professionals#early-access");
  await expect(page.locator("#pro-closing-heading")).toHaveText("Book a Demo");
  await expect(page.locator("#pro-closing-heading")).toBeInViewport();
});

test("compact navigation exposes the same topics and switches About in place", async ({ page }) => {
  for (const width of [390, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/professionals");
    const menu = page.locator("#mobile-menu");
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await expect(menu.locator(".nav-sheet__links a")).toHaveText(["Workspace", "How it works", "Pricing"]);
    await page.keyboard.press("Escape");
    await page.locator("footer").getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL("/about?audience=practices");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await menu.getByRole("link", { name: "For you", exact: true }).click();
    await expect(page).toHaveURL("/about");
    await expect(menu).toBeHidden();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  }
});

test("consumer menus lead to providers and practice menus lead to pricing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const menu = page.locator(width < 1200 ? "#mobile-menu" : ".nav-capsule");
    for (const path of ["/", "/professionals"]) {
      await page.goto(path);
      if (width < 1200) await page.getByRole("button", { name: "Toggle menu" }).click();
      const isPro = path === "/professionals";
      const link = menu.getByRole("link", { name: isPro ? "Pricing" : "Find providers", exact: true, includeHidden: true });
      const destination = isPro ? "/professionals#pricing" : "/clinics";
      await expect(menu.getByRole("link", { name: isPro ? "Find providers" : "Pricing", exact: true, includeHidden: true })).toHaveCount(0);
      await expect(link).toHaveAttribute("href", destination);
      await link.click();
      await expect(page).toHaveURL(destination);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", isPro ? "practices" : "you");
      await expect(link).toHaveAttribute("aria-current", isPro ? "location" : "page");
      if (isPro) {
        await expect(page.locator("#pro-pricing-heading")).toBeInViewport();
        await expect(page.locator("footer a[href^='/clinics']:not([href^='/clinics/submit'])")).toHaveCount(0);
      } else {
        await expect(page.locator(".dot-dome")).toHaveCount(0);
      }
      if (width < 1200) {
        await expect(menu).toBeHidden();
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      }
    }
  }
});
