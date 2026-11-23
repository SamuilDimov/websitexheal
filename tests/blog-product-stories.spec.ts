import { expect, test } from "@playwright/test";
import { providerShowcase } from "./fixtures/provider-site";

// The Provider Workspace article is published only with the full provider site.
const slugs = [
  ...(providerShowcase ? ["xheal-provider-workspace"] : []),
  "xheal-at-health-optimisation-summit",
  "xheal-at-sacred-vitality",
];
// Card previews and the product walkthrough show Provider Workspace screens,
// so only the full provider site publishes them.
const fullOnly = "Published only with the full provider site.";

test("imported English product stories are published with local media and xHeal metadata", async ({ page, request }) => {
  const sitemap = await request.get("/sitemap.xml");
  const sitemapText = await sitemap.text();
  for (const slug of slugs) {
    const response = await page.goto(`/blog/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText(/xHeal/);
    await expect(page.locator("main")).not.toContainText(/applauselab/i);
    await expect(page).toHaveTitle(/xHeal Blog/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://xheal.ai/blog/${slug}`);
    await expect(page.locator('[data-article-media]').first()).toBeVisible();
    expect(sitemapText).toContain(`https://xheal.ai/blog/${slug}`);
    const assets = await page.locator("main img, main video, main source").evaluateAll((elements) => elements.flatMap((element) => {
      const src = element.getAttribute("src");
      const poster = element.getAttribute("poster");
      return [src, poster].filter((value): value is string => Boolean(value));
    }));
    for (const asset of new Set(assets)) expect((await request.get(asset)).ok(), asset).toBe(true);
  }
});

test("the removed xHeal introduction is absent from the blog and sitemap", async ({ page, request }) => {
  await page.goto("/blog");
  await expect(page.locator('a[href="/blog/introducing-xheal-v2"]')).toHaveCount(0);
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).not.toContain("/blog/introducing-xheal-v2");
  expect((await request.get("/blog/introducing-xheal-v2")).status()).toBe(404);
});

test("Sacred Vitality card has a fitted video preview without overlay buttons", async ({ page }) => {
  test.skip(!providerShowcase, fullOnly);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/blog");
  const preview = page.locator("video[data-blog-preview]").first();
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
  await expect(preview).toHaveJSProperty("muted", true);
  await expect(preview).toHaveJSProperty("loop", true);
  await expect(preview).toHaveCSS("object-fit", "contain");
  await expect(preview).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByRole("button", { name: /preview/i })).toHaveCount(0);
  await page.getByRole("link").filter({ has: page.getByRole("heading", { name: /Around 80 Demos/ }) }).first().click();
  await expect(page).toHaveURL(/\/blog\/xheal-at-sacred-vitality$/);
});

for (const { slug, video } of [
  { slug: "xheal-provider-workspace", video: "/images/products/xheal-provider-workspace-demo.mp4" },
]) {
  test(`${slug} has a playing card preview and an autoplaying article video`, async ({ page }) => {
    test.skip(!providerShowcase, "The article is part of the full provider site.");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/blog");
    const card = page.locator(`main a[href="/blog/${slug}"]`).first();
    const preview = card.locator("video[data-blog-preview]");
    await card.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute("src", video);
    await expect.poll(() => preview.evaluate((element: HTMLVideoElement) => !element.paused && element.currentTime > 0)).toBe(true);
    await expect(preview).toHaveCSS("object-fit", "contain");
    await expect(preview).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(card.locator("img").first()).not.toHaveAttribute("src", /blog-default-cover/);
    await card.getByRole("heading").click();
    await expect(page).toHaveURL(new RegExp(`/blog/${slug}$`));
    const player = page.locator("[data-article-media] video").first();
    await expect(player).toHaveAttribute("controls", "");
    await player.scrollIntoViewIfNeeded();
    await expect.poll(() => player.evaluate((element: HTMLVideoElement) => !element.paused && element.currentTime > 0)).toBe(true);
  });
}

test("reduced motion keeps card previews still", async ({ page }) => {
  test.skip(!providerShowcase, fullOnly);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/blog");
  const preview = page.locator("video[data-blog-preview]").first();
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).not.toHaveAttribute("src");
  await expect(preview).toHaveJSProperty("paused", true);
  await expect(page.getByRole("button", { name: /preview/i })).toHaveCount(0);
});

test("card previews pause offscreen and resume when visible", async ({ page }) => {
  test.skip(!providerShowcase, fullOnly);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/blog");
  const preview = page.locator("video[data-blog-preview]").first();
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await page.locator("footer").last().scrollIntoViewIfNeeded();
  await expect(preview).toHaveJSProperty("paused", true);
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
});

test("data saver does not automatically load the card video", async ({ page }) => {
  test.skip(!providerShowcase, fullOnly);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
  });
  await page.goto("/blog");
  const preview = page.locator("video[data-blog-preview]").first();
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).not.toHaveAttribute("src");
  await expect(preview).toHaveJSProperty("paused", true);
});

test("the v2 release uses the framed-phone photo instead of a card video", async ({ page }) => {
  await page.goto("/blog");
  const card = page.locator('main a[href="/blog/xheal-v2-launches-ios-eu-us"]').first();
  await expect(card.locator("img").first()).toHaveAttribute("src", /xheal[-_]v2[-_]release[-_]phone/);
  await expect(card.locator("video")).toHaveCount(0);
  await card.getByRole("heading").click();
  await expect(page.getByRole("img", { name: /xHeal V2 running inside an iPhone frame/ })).toBeVisible();
});

test("the Google Play announcement is published nine days after Sacred Vitality", async ({ page, request }) => {
  await page.goto("/blog/xheal-now-on-google-play");
  await expect(page.locator("h1")).toHaveText("xHeal Is Now Live on Google Play");
  await expect(page.locator("main")).toContainText("Oct 16, 2026");
  await expect(page.locator("main")).not.toContainText(/applauselab/i);
  const store = page.getByRole("link", { name: "Download xHeal on Google Play", exact: true });
  await expect(store).toHaveAttribute("href", "https://play.google.com/store/apps/details?id=ai.xheal");
  await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute("content", "2026-10-16T06:00:00.000Z");
  expect((await (await request.get("/sitemap.xml")).text())).toContain("https://xheal.ai/blog/xheal-now-on-google-play");
  await page.goto("/blog");
  await expect(page.locator('main a[href="/blog/xheal-now-on-google-play"]')).toBeVisible();
});

test("Sacred Vitality autoplays its walkthrough and mixed-media gallery videos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/blog/xheal-at-sacred-vitality");
  const walkthrough = page.locator('[data-article-media="walkthrough"] video');
  if (providerShowcase) {
    await walkthrough.scrollIntoViewIfNeeded();
    await expect(walkthrough).toHaveAttribute("controls", "");
    await expect(walkthrough).toHaveJSProperty("muted", true);
    await expect.poll(() => walkthrough.evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
  } else {
    await expect(walkthrough).toHaveCount(0);
  }

  const gallery = page.getByRole("region", { name: "Photos and videos from Sacred Vitality" });
  await gallery.scrollIntoViewIfNeeded();
  const next = gallery.getByRole("button", { name: /^Next/ });
  const previous = gallery.getByRole("button", { name: /^Previous/ });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(gallery.getByRole("img")).toHaveAttribute("src", /meeting-at-the-event/);
  await next.click();
  await expect(gallery.locator("video")).toHaveAccessibleName("The xHeal display at Sacred Vitality");
  await expect.poll(() => gallery.locator("video").evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
  await next.click();
  await expect(next).toBeDisabled();
  await expect(gallery.locator("video")).toHaveAccessibleName("Conversations on the exhibitor floor at Sacred Vitality");
  await expect.poll(() => gallery.locator("video").evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
  await previous.focus();
  await page.keyboard.press("Enter");
  await expect(gallery.locator("video")).toHaveAccessibleName("The xHeal display at Sacred Vitality");
});

test("the Summit has two independent galleries and the provider demo plays", async ({ page }) => {
  await page.goto("/blog/xheal-at-health-optimisation-summit");
  const galleries = page.locator("[data-article-media]");
  await expect(galleries).toHaveCount(2);
  await galleries.first().getByRole("button", { name: /^Next/ }).click();
  await expect(galleries.first().getByRole("img")).toHaveAttribute("src", /summit-booth/);
  await expect(galleries.last().getByRole("img")).toHaveAttribute("src", /summit-altheome/);
  if (!providerShowcase) return;
  await page.goto("/blog/xheal-provider-workspace");
  const demo = page.locator('[data-article-media="demo"] video');
  await demo.scrollIntoViewIfNeeded();
  await expect.poll(() => demo.evaluate((video: HTMLVideoElement) => !video.paused && video.currentTime > 0)).toBe(true);
});

test("article videos pause offscreen, respect a reader pause, and stay still for reduced motion", async ({ page }) => {
  test.skip(!providerShowcase, fullOnly);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/blog/xheal-provider-workspace");
  const demo = page.locator('[data-article-media="demo"] video');
  await demo.scrollIntoViewIfNeeded();
  await expect.poll(() => demo.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await page.locator("footer").last().scrollIntoViewIfNeeded();
  await expect(demo).toHaveJSProperty("paused", true);
  await demo.scrollIntoViewIfNeeded();
  await expect.poll(() => demo.evaluate((video: HTMLVideoElement) => !video.paused)).toBe(true);
  await demo.evaluate((video: HTMLVideoElement) => video.pause());
  await page.waitForTimeout(700);
  await expect(demo).toHaveJSProperty("paused", true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await demo.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await expect(demo).toHaveJSProperty("paused", true);
});

test("new stories and video cards fit mobile without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/blog", "/blog/xheal-now-on-google-play", ...slugs.map((slug) => `/blog/${slug}`)]) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
  }
});
