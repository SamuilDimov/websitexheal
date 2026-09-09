import { expect, test } from "@playwright/test";

test("the hero hands off to the animated phone without overlapping the still", async ({ page }) => {
  await page.goto("/");
  const frames = await page.evaluate(() => new Promise<{ live: number; overlapping: number }>((resolve) => {
    let live = 0;
    let overlapping = 0;
    const sample = () => {
      const poster = document.querySelector("#hero [data-device-poster]");
      const model = poster?.nextElementSibling;
      if (poster && model?.querySelector("canvas")) {
        const posterOpacity = Number(getComputedStyle(poster).opacity);
        const modelOpacity = Number(getComputedStyle(model).opacity);
        if (modelOpacity > 0) live++;
        if (posterOpacity > 0 && modelOpacity > 0) overlapping++;
      }
      // Sample beyond the former 200ms crossfade at normal display refresh rates.
      if (live >= 30) resolve({ live, overlapping });
      else requestAnimationFrame(sample);
    };
    sample();
  }));
  expect(frames.overlapping).toBe(0);
  await expect(page.locator("#hero [data-device-poster]")).toHaveCSS("opacity", "0");
  await expect(page.locator("#hero canvas")).toHaveCount(1);
});

test("the phone activates after resizing and follows motion preference changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const device = page.locator("#hero [data-device]");
  const poster = device.locator("[data-device-poster]");
  await expect(poster).toHaveCSS("opacity", "1");
  await expect(device.locator("canvas")).toHaveCount(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(device).toHaveAttribute("data-device-ready", "true", { timeout: 15_000 });
  await expect(poster).toHaveCSS("opacity", "0");
  await expect(device.locator("canvas")).toHaveCount(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(poster).toHaveCSS("opacity", "1");
  await expect(device.locator("canvas")).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(device).toHaveAttribute("data-device-ready", "true", { timeout: 15_000 });
  await expect(poster).toHaveCSS("opacity", "0");
  await expect(device.locator("canvas")).toHaveCount(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(poster).toHaveCSS("opacity", "1");
  await expect(device.locator("canvas")).toHaveCount(0);
});
