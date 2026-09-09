import { expect, test } from "@playwright/test";
import sharp from "sharp";

async function phonePixelChange(first: Buffer, second: Buffer) {
  const a = await sharp(first).removeAlpha().raw().toBuffer();
  const b = await sharp(second).removeAlpha().raw().toBuffer();
  expect(a.length).toBe(b.length);
  let changed = 0;
  let dark = 0;
  for (let i = 0; i < a.length; i += 3) {
    // Ignore the pale background and follow the actual rendered phone.
    const darkA = Math.max(a[i], a[i + 1], a[i + 2]) < 100;
    const darkB = Math.max(b[i], b[i + 1], b[i + 2]) < 100;
    if (darkA || darkB) dark++;
    if (darkA !== darkB) changed++;
  }
  return { changed, dark };
}

test("the original 3D turn plays without input and responds to the pointer in a fixed slot", async ({ page }) => {
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 0;
    window.cancelIdleCallback = () => {};
  });
  await page.goto("/");
  const slot = page.locator(".hero-phone-slot");
  await expect(slot).toHaveAttribute("data-device-ready", "true", { timeout: 15_000 });
  const initial = await slot.boundingBox();
  expect(initial).not.toBeNull();
  const first = await page.screenshot({ clip: initial! });
  await page.waitForTimeout(350);
  const second = await page.screenshot({ clip: initial! });
  expect((await phonePixelChange(first, second)).changed).toBeGreaterThan(100);
  await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "settled");
  const rest = await page.screenshot({ clip: initial! });
  await page.mouse.move(1380, 300);
  await page.waitForTimeout(350);
  const tilted = await page.screenshot({ clip: initial! });
  expect((await phonePixelChange(rest, tilted)).changed).toBeGreaterThan(100);
  expect(await slot.boundingBox()).toEqual(initial);
  await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "0");
  await expect(slot.locator("canvas")).toHaveCount(1);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const timing of ["while loading", "during the turn"]) {
  test(`scrolling ${timing} does not leave a jump waiting for the next scroll`, async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const slot = page.locator("#hero [data-device]");
    if (timing === "during the turn") {
      await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "entering", { timeout: 15_000 });
    }
    await page.evaluate(() => window.scrollTo({ top: 350, behavior: "instant" }));
    await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "settled", { timeout: 15_000 });
    const bounds = (await slot.boundingBox())!;
    const clip = { x: bounds.x, y: 100, width: bounds.width, height: 400 };
    const before = await page.screenshot({ clip });
    await page.evaluate(() => window.scrollTo({ top: 351, behavior: "instant" }));
    await page.waitForTimeout(150);
    const after = await page.screenshot({ clip });
    const difference = await phonePixelChange(before, after);
    expect(difference.dark).toBeGreaterThan(1000);
    // A one-pixel scroll previously repositioned over half the phone's pixels.
    expect(difference.changed / difference.dark).toBeLessThan(0.08);
  });
}

test("a stalled model resolves to the still without a late entrance", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/models/phone.glb", async (route) => {
    await held;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const slot = page.locator("#hero [data-device]");
    await expect(slot).toHaveAttribute("data-device-state", "fallback", { timeout: 15_000 });
    await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "1");
    const response = page.waitForResponse("**/models/phone.glb");
    release();
    await response;
    await expect(slot.locator("canvas")).toHaveCount(0);
    await expect(slot).toHaveAttribute("data-device-state", "fallback");
    await expect(page.locator("#hero").getByRole("link", { name: "Download on the App Store" })).toBeVisible();
  } finally {
    release();
  }
});

test("a failed animation chunk keeps the page usable", async ({ page }) => {
  let blocked = false;
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes("WebGLRenderer")) {
      blocked = true;
      await route.abort();
    } else {
      await route.fulfill({ response });
    }
  });
  await page.goto("/");
  const slot = page.locator("#hero [data-device]");
  await expect(slot).toHaveAttribute("data-device-state", "fallback", { timeout: 15_000 });
  expect(blocked).toBe(true);
  await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "1");
  await page.locator("#hero").getByRole("link", { name: "See an example summary" }).click();
  await expect(page.getByRole("article", { name: "Illustrative appointment summary" })).toBeVisible();
});

test("a lost graphics context falls back and can initialize cleanly again", async ({ page }) => {
  await page.goto("/");
  const slot = page.locator("#hero [data-device]");
  await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "settled", { timeout: 15_000 });
  const lost = await slot.locator("canvas").evaluate((canvas) => {
    const extension = (canvas as HTMLCanvasElement).getContext("webgl2")?.getExtension("WEBGL_lose_context");
    extension?.loseContext();
    return Boolean(extension);
  });
  expect(lost).toBe(true);
  await expect(slot).toHaveAttribute("data-device-state", "fallback");
  await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "1");
  await expect(slot.locator("canvas")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(slot).toHaveAttribute("data-device-state", "pending");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "settled", { timeout: 15_000 });
  await expect(slot.locator("canvas")).toHaveCount(1);
});

test("the practice hero hands off to the laptop without overlapping the still", async ({ page }) => {
  await page.goto("/professionals");
  const frames = await page.evaluate(() => new Promise<{ live: number; overlapping: number }>((resolve) => {
    let live = 0;
    let overlapping = 0;
    const sample = () => {
      const poster = document.querySelector("#pro-hero [data-device-poster]");
      const model = poster?.parentElement?.querySelector("[data-device-live]");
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
