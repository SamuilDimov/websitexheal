import { expect, test } from "@playwright/test";

test("the home phone animates automatically while its layout stays stable", async ({ page }) => {
  await page.goto("/");
  const phone = page.locator("#hero [data-hero-phone]");
  await phone.evaluate((image) => (image as HTMLImageElement).decode());
  await page.locator("#hero h1").evaluate((heading) => Promise.all(heading.getAnimations().map((animation) => animation.finished)));
  const slot = page.locator(".hero-phone-slot");
  const motion = page.locator(".hero-phone");
  const initial = await slot.boundingBox();
  const heading = await page.locator("#hero h1").boundingBox();
  const transform = await motion.evaluate((element) => getComputedStyle(element).transform);
  await expect.poll(() => motion.evaluate((element) => getComputedStyle(element).transform)).not.toBe(transform);
  await page.mouse.move(1380, 300);
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" }));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  expect(await slot.boundingBox()).toEqual(initial);
  expect(await page.locator("#hero h1").boundingBox()).toEqual(heading);

  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(phone).toBeVisible();
    await expect(phone).toHaveCSS("transform", "none");
    await expect(phone).toHaveCSS("opacity", "1");
    await expect(page.locator("#hero canvas")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(motion).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-phone__tilt")).toHaveCSS("transform", "none");
});

test("the practice hero hands off to the laptop without overlapping the still", async ({ page }) => {
  await page.goto("/professionals");
  const frames = await page.evaluate(() => new Promise<{ live: number; overlapping: number }>((resolve) => {
    let live = 0;
    let overlapping = 0;
    const sample = () => {
      const poster = document.querySelector("#pro-hero [data-device-poster]");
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
  await expect(page.locator("#pro-hero [data-device-poster]")).toHaveCSS("opacity", "0");
  await expect(page.locator("#pro-hero canvas")).toHaveCount(1);
});

test("the laptop activates after resizing and follows motion preference changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/professionals");
  const device = page.locator("#pro-hero [data-device]");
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
