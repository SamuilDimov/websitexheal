import { expect, test } from "@playwright/test";
import { providerGuideRoot, providerGuides } from "../src/data/provider-guides";

test("unlisted provider articles export with noindex, correct canonicals and reachable guide links", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = new Set([providerGuideRoot, ...providerGuides.map((guide) => `${providerGuideRoot}/${guide.category}/${guide.slug}`)]);
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html).toContain(`rel="canonical" href="https://xheal.ai${path}"`);
    expect(sitemap).not.toContain(`<loc>https://xheal.ai${path}</loc>`);
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    if (path !== providerGuideRoot) {
      expect(html).toContain('"@type":"TechArticle"');
      expect(html).toContain('"about":{"@id":"https://xheal.ai/professionals#workspace-app"}');
      expect(html).toContain("Before you begin");
      expect(html).not.toContain("For xHeal on iOS.");
    }
    for (const match of html.matchAll(/href="(\/professionals\/guides[^"?#]*)/g)) expect(paths.has(match[1]), `${path} links to ${match[1]}`).toBe(true);
  }
  expect((await request.get(`${providerGuideRoot}/patients/nonexistent`)).status()).toBe(404);
});

test("standalone starter journey links stay within the professional guides", async ({ page }) => {
  await page.goto(providerGuideRoot);
  await page.getByRole("link", { name: "I’m ready to see a patient", exact: false }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create a patient without an xHeal account");
  await page.getByRole("link", { name: "Connect their health picture →", exact: true }).click();
  await expect(page).toHaveURL(/\/professionals\/guides\/patients\/connect-patient$/);
  await expect(page.getByRole("navigation", { name: "Guide audience" })).toHaveCount(0);
});

test("public pages do not link to professional guides or expose the guide switch", async ({ request }) => {
  for (const path of ["/", "/guides", "/guides/getting-started/welcome", "/professionals", "/about"]) {
    const html = await (await request.get(path)).text();
    expect(html).not.toMatch(/href="\/(professionals?|providers)\/guide/);
    expect(html).not.toContain('aria-label="Guide audience"');
  }
  expect((await request.get("/providers/guides")).status()).toBe(404);
  expect((await request.get("/professional/guides")).status()).toBe(404);
});

test("guide URLs remove legacy audience parameters and keep unrelated query and hash", async ({ page }) => {
  for (const path of ["/guides", providerGuideRoot]) {
    await page.goto(`${path}?audience=practices&source=app#content`);
    await expect(page).toHaveURL(`${path}?source=app#content`);
    await expect(page.locator('a[href*="/guides?audience="], a[href*="/professionals/guides?audience="]')).toHaveCount(0);
  }
});

test("staging screenshots load with captions and full-size links", async ({ page, request }) => {
  for (const guide of providerGuides.filter((item) => item.screenshots?.length)) {
    await page.goto(`${providerGuideRoot}/${guide.category}/${guide.slug}`);
    for (const image of guide.screenshots ?? []) {
      const picture = page.getByRole("img", { name: image.alt, exact: true });
      await expect(picture).toBeVisible();
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
      await expect(page.getByText(image.caption, { exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: `Open full-size screenshot: ${image.alt}`, exact: true })).toHaveAttribute("href", image.src);
      const response = await request.get(image.src);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("image/webp");
    }
  }
});

test("mobile topic navigation opens, follows a provider article and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(providerGuideRoot);
  const toggle = page.getByRole("button", { name: "Toggle guide navigation", exact: true });
  const sidebar = page.locator("aside").filter({ has: page.getByRole("link", { name: "All provider guides", exact: true }) });
  await expect(sidebar).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(sidebar).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByRole("button", { name: "Add and connect patients", exact: true }).click();
  await page.locator("aside").getByRole("link", { name: "Understand patient sharing and access", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Understand patient sharing and access");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(sidebar).toBeHidden();
});
