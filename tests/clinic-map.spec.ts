import { expect, test } from "@playwright/test";

test("search, selection, Back and connected-only empty states", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/clinics");
  await expect(page.locator("h1")).toHaveText("Find providers.");
  await expect(page.getByRole("button", { name: "Search", exact: true })).toBeInViewport();
  await expect(page.getByLabel("Provider type", { exact: true })).toBeHidden();
  await expect(page.locator(".clinic-result-bar")).toContainText("9 providers");
  await page.getByLabel("Search by provider, place or service").fill("London");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator(".clinic-result")).toHaveCount(4);
  expect(page.url()).not.toContain("London");
  await page.getByRole("button", { name: "Preview Holosophy", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Holosophy preview" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Holosophy preview" })).toBeFocused();
  await expect(page).toHaveURL(/selected=holosophy-london/);
  await page.keyboard.press("Escape");
  await expect(page.locator(".clinic-preview")).toHaveCount(0);
  await page.getByRole("button", { name: "More filters", exact: true }).click();
  await page.getByLabel("xHeal-connected only", { exact: true }).check();
  await expect(page.getByRole("heading", { name: "No providers found." })).toBeVisible();
  await page.goBack();
  await expect(page.locator(".clinic-result")).toHaveCount(4);
  await page.getByLabel("Country", { exact: true }).selectOption("germany");
  await expect(page.locator(".clinic-result")).toHaveCount(1);
  await expect(page.locator(".clinic-result")).toContainText("YEARS");
  await page.reload();
  await expect(page.locator(".clinic-result")).toHaveCount(1);
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("germany");
  await page.getByRole("button", { name: "Clear filters", exact: true }).click();
  await expect(page.locator(".clinic-result")).toHaveCount(9);
  await expect(page.getByLabel("Search by provider, place or service")).toHaveValue("");
  await expect(page).toHaveURL("/clinics");
});

test("unconnected profile has sourced contact details and preserves correction identity", async ({ page }) => {
  await page.goto("/clinics/providers/holosophy-london?audience=practices");
  await expect(page.locator("h1")).toHaveText("Holosophy");
  await expect(page.getByRole("heading", { name: "Contact this provider directly." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Share your health picture" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Visit provider website" })).toHaveAttribute("href", "https://holosophy.co.uk/");
  await page.getByRole("link", { name: "Update this listing" }).click();
  await expect(page).toHaveURL(/listing=holosophy-london/);
  await expect(page).toHaveURL(/audience=practices/);
  await expect(page.getByLabel("Provider or practice name", { exact: true })).toHaveValue("Holosophy");
  await expect(page.getByLabel("Official website", { exact: true })).toHaveValue("https://holosophy.co.uk/");
});

test("switching audiences retains clinic filters and the selected provider", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.goto("/clinics?audience=practices&country=united-kingdom&selected=holosophy-london");
  await expect(page.locator(".clinic-preview")).toContainText("Holosophy");
  await expect(page.locator(".clinic-result")).toHaveCount(4);
  await page.locator(".nav-capsule").getByRole("link", { name: "For you", exact: true }).click();
  await expect(page).toHaveURL("/clinics?country=united-kingdom&selected=holosophy-london");
  await expect(page.getByLabel("Country", { exact: true })).toHaveValue("united-kingdom");
  await expect(page.locator(".clinic-preview")).toContainText("Holosophy");
  await expect(page.locator(".clinic-result")).toHaveCount(4);
  await page.goBack();
  await expect(page.locator(".page-wrapper")).toHaveAttribute("data-audience", "practices");
  await expect(page.locator(".clinic-preview")).toContainText("Holosophy");
  await page.getByLabel("Country", { exact: true }).selectOption("germany");
  await expect(page).toHaveURL(/audience=practices/);
  await expect(page.locator(".clinic-result")).toHaveCount(1);
});

test("filters expose available services and recover from a connected-only empty view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/clinics?country=germany");
  await expect(page.locator(".clinic-result-bar")).toContainText("1 provider");
  const services = page.getByLabel("Service", { exact: true });
  await expect(services.locator('option[value="Red light therapy"]')).toHaveJSProperty("disabled", true);
  await expect(services.locator('option[value="Health screening"]')).toHaveText("Health screening (1)");
  await services.selectOption("Health screening");
  await page.getByRole("button", { name: "More filters", exact: true }).click();
  await page.getByLabel("xHeal-connected only", { exact: true }).check();
  await expect(page.getByRole("heading", { name: "No providers found." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "More filters (1)", exact: true })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("xHeal-connected only", { exact: true })).toBeChecked();
  await page.getByRole("button", { name: "Show all providers", exact: true }).click();
  await expect(page.locator(".clinic-result")).toHaveCount(1);
  await expect(services).toHaveValue("Health screening");
  await page.getByLabel("Country", { exact: true }).selectOption("united-kingdom");
  await expect(page.locator(".clinic-result-bar")).toContainText("1 provider");
  await expect(services.locator('option[value="Red light therapy"]')).toHaveJSProperty("disabled", false);
  await services.selectOption("Red light therapy");
  await expect(page.locator(".clinic-result")).toHaveCount(2);
});

test("map failure and denied geolocation retain useful discovery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", { value: { getCurrentPosition: (_success: unknown, failure: (error: unknown) => void) => failure({ code: 1 }) } });
  });
  await page.goto("/clinics");
  await page.getByRole("button", { name: "Use my location" }).click();
  await expect(page.getByText("Location wasn't available.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Map", exact: true }).click();
  await expect(page.getByText("The map couldn’t load.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Browse the list" }).click();
  await expect(page.locator(".clinic-result")).toHaveCount(9);
  await expect(page.locator(".clinic-result").first()).toBeVisible();
});

test("map initializes with clustered source and supports area search after pan", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/styles/positron", (route) => route.fulfill({ json: { version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": "#eef0f7" } }] } }));
  await page.goto("/clinics");
  const canvas = page.locator(".clinic-map-canvas");
  await expect(canvas).toHaveAttribute("data-map-ready", "true");
  await page.getByRole("button", { name: "Preview Holosophy", exact: true }).click();
  await expect(page.locator(".clinic-result[data-selected='true']")).toContainText("Holosophy");
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + 130, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Search this area", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Search this area", exact: true }).click();
  await expect(page).toHaveURL(/bounds=/);
  await expect(page.locator(".clinic-preview")).toContainText("Holosophy");
});

test("catalogue loading failures have a retry and preserve filters", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let fail = true;
  await page.route("**/data/clinics/germany.json", (route) => fail ? route.fulfill({ status: 503, body: "Unavailable" }) : route.continue());
  await page.goto("/clinics?country=germany");
  await expect(page.locator(".clinic-notice[role='alert']")).toContainText("Some listings couldn’t be loaded");
  fail = false;
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(page.locator(".clinic-notice[role='alert']")).toHaveCount(0);
  await expect(page.locator(".clinic-result-bar")).toContainText("1 provider");
});

test("clinic templates fit phone, tablet and desktop widths", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (route) => route.abort());
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/clinics", "/clinics/providers/holosophy-london", "/clinics/submit"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} at ${width}px`).toBe(true);
      if (path === "/clinics") expect((await page.getByLabel("Country", { exact: true }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  }
});

test.describe("clinic pages without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("lists and profiles are usable HTML; sparse pages stay out of the sitemap", async ({ page, request }) => {
    await page.goto("/clinics/united-kingdom/london");
    await expect(page.locator(".clinic-result")).toHaveCount(4);
    await page.locator(".clinic-results").getByRole("link", { name: "Holosophy", exact: true }).click();
    await expect(page.getByRole("link", { name: "Visit provider website" })).toBeVisible();
    await page.goto("/clinics/bulgaria/sofia");
    await expect(page.locator("meta[name='robots']")).toHaveAttribute("content", /noindex/);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/clinics/united-kingdom/london</loc>");
    expect(sitemap).not.toContain("/clinics/bulgaria/sofia</loc>");
    expect((await request.get("/clinics/providers/not-a-real-clinic")).status()).toBe(404);
  });
});
