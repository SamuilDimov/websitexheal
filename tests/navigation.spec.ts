import { expect, test } from "@playwright/test";
import { providerShowcase } from "./fixtures/provider-site";

// The minimal provider site has no practice Features menu.
const practiceTopics = providerShowcase ? ["Features", "Blog"] : ["Blog"];

test.beforeEach(async ({ page }) => {
  // Navigation also has to work with the static-device fallback. Live WebGL
  // startup is covered by device-animation.spec.ts, including slow CI GPUs.
  await page.route("**/models/*.glb", route => route.abort());
});

test("both audiences are light by default and switch with the correct header and closing", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  const capsule = page.locator(".nav-capsule");
  const footer = page.locator("[data-marketing-surface='footer']");
  await expect(html).toHaveAttribute("data-surface", "light");
  await expect(capsule.locator(".nav-logo")).not.toHaveCSS("filter", "none");
  await expect(capsule.getByRole("link", { name: /^(EN|BG)$/ })).toHaveCount(0);

  await footer.evaluate((element) => {
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top, behavior: "instant" });
  });
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(247, 248, 252)");

  await capsule.getByRole("link", { name: "For practices", exact: true }).click();
  await expect(page).toHaveURL(/\/professionals$/);
  await expect(html).toHaveAttribute("data-surface", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(247, 248, 252)");
  await expect(capsule.locator(".nav-logo")).not.toHaveCSS("filter", "none");
  await expect(capsule.getByRole("link", { name: "Book a Demo", exact: true })).toBeVisible();
  await expect(page.locator("#closing-heading")).toHaveCount(0);
  await capsule.getByRole("link", { name: "Book a Demo", exact: true }).click();
  await expect(page.getByLabel("Work email", { exact: true })).toBeInViewport();

  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Stop guessing. Start knowing.");
  await expect(html).toHaveAttribute("data-surface", "light");
  await expect(page.locator("#closing-heading")).toHaveCount(1);
});

test("the theme switch applies to every page, persists across reloads and loads without a light flash", async ({ page }) => {
  await page.goto("/professionals");
  const html = page.locator("html");
  const toggle = page.locator(".nav-capsule").getByRole("button", { name: "Switch to dark theme" });
  await toggle.click();
  await expect(html).toHaveAttribute("data-surface", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(0, 14, 27)");
  await expect(page.locator(".nav-capsule .nav-logo")).toHaveCSS("filter", "none");
  await expect(page.locator(".nav-capsule").getByRole("button", { name: "Switch to light theme" })).toBeVisible();

  // The saved choice is applied by the head script, before hydration.
  await page.route("**/_next/static/chunks/**/*.js", route => route.abort());
  await page.goto("/about");
  await expect(html).toHaveAttribute("data-surface", "dark");
  await page.unroute("**/_next/static/chunks/**/*.js");

  await page.goto("/");
  await expect(html).toHaveAttribute("data-surface", "dark");
  await expect(page.locator(".hero-panel h1")).not.toHaveCSS("color", "rgb(20, 25, 51)");
  await page.locator(".nav-capsule").getByRole("button", { name: "Switch to light theme" }).click();
  await expect(html).toHaveAttribute("data-surface", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-surface", "light");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.locator("#mobile-menu").getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveAttribute("data-surface", "dark");
  await expect(page.locator("#mobile-menu")).toBeVisible();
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
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Toggle menu" })).toBeFocused();

  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});

test("mobile menu autofocus preserves a topic link already chosen by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  // Choose a link as soon as the menu opens, before its deferred autofocus.
  // Waiting for that frame makes the former focus-stealing race deterministic.
  await page.evaluate(() => new Promise<void>((resolve) => {
    const menu = document.getElementById("mobile-menu")!;
    const observer = new MutationObserver(() => {
      if (menu.inert || !menu.classList.contains("is-open")) return;
      observer.disconnect();
      menu.querySelector<HTMLElement>(".nav-sheet__links a[href='/blog']")!.focus({ preventScroll: true });
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    });
    observer.observe(menu, { attributes: true, attributeFilter: ["class", "inert"] });
    document.querySelector<HTMLButtonElement>("button[aria-controls='mobile-menu']")!.click();
  }));

  const link = page.locator("#mobile-menu .nav-sheet__links a[href='/blog']");
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await expect(page).toHaveURL("/blog");
  await expect(link).toHaveAttribute("aria-current", "page");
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
  await expect(capsule.locator(".nav-capsule__links > li > :is(a, button)")).toHaveText(practiceTopics);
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
  await expect(capsule.getByRole("link", { name: "Book a Demo", exact: true })).toBeVisible();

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
  await expect(page.locator("main").getByRole("link", { name: "Explore Provider Workspace" })).toHaveAttribute("href", "/professionals#how-it-works");
  await page.locator("footer").getByRole("link", { name: "Guides", exact: true }).click();
  await expect(page).toHaveURL("/guides");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
  await expect(page.locator("main a[href^='/guides/']").first()).not.toHaveAttribute("href", /audience=practices/);
  await page.goto("/professionals");
  if (providerShowcase) {
    await page.locator("footer").getByRole("link", { name: "xHeal AI", exact: true }).click();
    await expect(page).toHaveURL("/professionals/xheal-ai");
  } else {
    await page.goto("/about?audience=practices");
  }
  await capsule.getByRole("link", { name: "xHeal", exact: true }).click();
  await expect(page).toHaveURL("/professionals");
});

test("switching from a shared page opens the other landing page and restores it from history", async ({ page }) => {
  await page.goto("/about?ref=team&audience=practices#team");
  const capsule = page.locator(".nav-capsule");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await capsule.getByRole("link", { name: "For you", exact: true }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("h1")).toHaveText("Stop guessing. Start knowing.");
  await expect(capsule.getByRole("link", { name: "For you", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(capsule.locator(".nav-capsule__links > li > :is(a, button)")).toHaveText(["Features", "Blog"]);
  await page.goBack();
  await expect(page).toHaveURL("/about?ref=team&audience=practices#team");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await page.goForward();
  await expect(page).toHaveURL("/");
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "you");
  await page.goto("/about?audience=unrecognized");
  await expect(capsule.getByRole("link", { name: "For you", exact: true })).toHaveAttribute("aria-current", "page");
});

test("How it works sections and the legacy practice anchors remain addressable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#how-it-works");
  await expect(page.locator("#how-heading")).toBeInViewport();
  await expect(page.locator(".how-step h3")).toHaveCount(3);
  await page.goto("/professionals#how-it-works");
  await expect(page.locator(providerShowcase ? "#shared-context-heading" : "#pro-benefits-heading")).toBeInViewport();
  await expect(page.locator("#how-it-works h3")).toHaveCount(3);
  if (providerShowcase) {
    await page.goto("/professionals#shared-context");
    await expect(page.locator("#shared-context-heading")).toBeInViewport();
  }
  await page.goto("/professionals#early-access");
  await expect(page.locator("#pro-closing-heading")).toHaveText("Book a Demo");
  await expect(page.locator("#pro-closing-heading")).toBeInViewport();
});

test("compact navigation exposes the same topics and switches to the consumer landing page", async ({ page }) => {
  for (const width of [390, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/professionals");
    const menu = page.locator("#mobile-menu");
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await expect(menu.locator(".nav-sheet__links > li > :is(a, button)")).toHaveText(practiceTopics);
    await page.keyboard.press("Escape");
    await page.locator("footer").getByRole("link", { name: "About", exact: true }).click();
    await expect(page).toHaveURL("/about?audience=practices");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await menu.getByRole("link", { name: "For you", exact: true }).click();
    await expect(page).toHaveURL("/");
    await expect(menu).toBeHidden();
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("main")).not.toHaveAttribute("inert", "");
  }
});

test("Blog keeps each audience's view and Find providers lives in the consumer footer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const menu = page.locator(width < 1200 ? "#mobile-menu" : ".nav-capsule");
    for (const path of ["/", "/professionals"]) {
      await page.goto(path);
      const isPro = path === "/professionals";
      await expect(page.locator("header, #mobile-menu").getByRole("link", { name: "Find providers", exact: true, includeHidden: true })).toHaveCount(0);
      const providers = page.locator("footer").getByRole("link", { name: "Find providers", exact: true });
      if (isPro) {
        await expect(page.locator("footer a[href^='/clinics']:not([href^='/clinics/submit'])")).toHaveCount(0);
      } else {
        await expect(providers).toHaveAttribute("href", "/clinics");
      }

      if (width < 1200) await page.getByRole("button", { name: "Toggle menu" }).click();
      const link = menu.getByRole("link", { name: "Blog", exact: true, includeHidden: true });
      const destination = isPro ? "/blog?audience=practices" : "/blog";
      await expect(link).toHaveAttribute("href", destination);
      await link.click();
      await expect(page).toHaveURL(destination);
      await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", isPro ? "practices" : "you");
      await expect(link).toHaveAttribute("aria-current", "page");
      if (width < 1200) {
        await expect(menu).toBeHidden();
        await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      }
    }
  }
});
