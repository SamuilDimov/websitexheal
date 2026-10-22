import { expect, test } from "@playwright/test";

const APP_STORE = "https://apps.apple.com/us/app/xheal/id6748074977";
const PLAY = "https://play.google.com/store/apps/details?id=ai.xheal";

const devices = [
  {
    name: "iPhone",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    viewport: { width: 390, height: 844 },
    store: APP_STORE,
  },
  {
    name: "Android",
    userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
    viewport: { width: 412, height: 915 },
    store: PLAY,
  },
  {
    name: "desktop",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    viewport: { width: 1440, height: 900 },
    store: APP_STORE,
  },
];

for (const device of devices) {
  test.describe(`on ${device.name}`, () => {
    test.use({ userAgent: device.userAgent, viewport: device.viewport });

    test("get-the-app links open the device's store; both badges stay available", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator(".nav-capsule__cta")).toHaveAttribute("href", device.store);
      await expect(page.getByRole("link", { name: "Download on the App Store" }).first()).toHaveAttribute("href", APP_STORE);
      await expect(page.getByRole("link", { name: "Get it on Google Play" }).first()).toHaveAttribute("href", PLAY);
    });
  });
}

test("each store badge in the closing section carries its own QR code on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByAltText("QR code linking to xHeal on the App Store")).toBeVisible();
  await expect(page.getByAltText("QR code linking to xHeal on Google Play")).toBeVisible();
});
