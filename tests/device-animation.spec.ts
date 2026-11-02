import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp from "sharp";

async function controlAnimationClock(page: Page) {
  // GPU preparation and screenshots take variable wall time on software-rendered
  // CI. Freeze animation time while measuring, then advance in sub-500ms steps
  // so GSAP's lag smoothing cannot stretch a two-second turn into a minute.
  const time = new Date("2026-09-09T00:00:00Z");
  await page.clock.install({ time });
  // install() starts ticking immediately; pausing at its initial timestamp races
  // the next protocol command on a busy machine. Freeze in the future while the
  // page is still blank, before any application animation/timer is registered.
  await page.clock.pauseAt(new Date(time.getTime() + 60_000));
}

async function advanceToPhase(page: Page, slot: Locator, phase: string, timeout = 30_000) {
  await expect.poll(async () => {
    await page.clock.fastForward(200);
    return slot.locator("[data-device-phase]").getAttribute("data-device-phase");
  }, { timeout, intervals: [100] }).toBe(phase);
}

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
  await controlAnimationClock(page);
  await page.addInitScript(() => {
    window.requestIdleCallback = () => 0;
    window.cancelIdleCallback = () => {};
  });
  await page.goto("/");
  const slot = page.locator(".hero-phone-slot");
  await advanceToPhase(page, slot, "entering");
  await expect(slot).toHaveAttribute("data-device-ready", "true", { timeout: 15_000 });
  const initial = await slot.boundingBox();
  expect(initial).not.toBeNull();
  const first = await page.screenshot({ clip: initial! });
  await page.clock.fastForward(350);
  const second = await page.screenshot({ clip: initial! });
  expect((await phonePixelChange(first, second)).changed).toBeGreaterThan(100);
  await advanceToPhase(page, slot, "settled");
  const rest = await page.screenshot({ clip: initial! });
  await page.mouse.move(1380, 300);
  await page.clock.fastForward(350);
  const tilted = await page.screenshot({ clip: initial! });
  expect((await phonePixelChange(rest, tilted)).changed).toBeGreaterThan(100);
  expect(await slot.boundingBox()).toEqual(initial);
  await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "0");
  await expect(slot.locator("canvas")).toHaveCount(1);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test.describe("screen fidelity", () => {
  test.use({ deviceScaleFactor: 2 });

  test("the 3D display preserves screenshot colors at rest and under pointer tilt", async ({ page }) => {
    // DPR=2 renders four times as many pixels. GitHub's software GPU needs more
    // wall time; the controlled animation duration and pixel tolerances stay fixed.
    test.slow();
    await controlAnimationClock(page);
    const colors = [[245, 245, 245], [0, 13, 25], [72, 91, 255], [0, 204, 152], [128, 128, 128]];
    const image = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="2180">${colors.map((color, i) =>
      `<rect y="${i * 436}" width="1024" height="436" fill="rgb(${color.join(",")})"/>`,
    ).join("")}</svg>`)).png().toBuffer();
    await page.route("**/images/screens-hero.webp", (route) => route.fulfill({ contentType: "image/png", body: image }));
    await page.goto("/");
    const slot = page.locator("#hero [data-device]");
    await advanceToPhase(page, slot, "settled", 90_000);
    const clip = (await slot.boundingBox())!;
    for (const pose of ["rest", "tilted"]) {
      if (pose === "tilted") {
        await page.mouse.move(1380, 80);
        await page.clock.fastForward(400);
      }
      const { data, info } = await sharp(await page.screenshot({ clip, scale: "device" })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const [i, color] of colors.entries()) {
        const x = Math.floor(info.width / 2);
        const y = Math.floor(info.height * (0.2 + i * 0.15));
        const offset = (y * info.width + x) * info.channels;
        for (let channel = 0; channel < 3; channel++) {
          expect(Math.abs(data[offset + channel] - color[channel]), `${pose}, swatch ${i}, channel ${channel}`).toBeLessThanOrEqual(3);
        }
      }
    }
  });
});

test("the walkthrough phone keeps its position when the live model replaces the poster", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/models/phone.glb", async (route) => {
    await held;
    await route.continue();
  });
  const phoneTop = async (image: Buffer) => {
    const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const x = Math.floor(info.width / 2);
    for (let y = 0; y < info.height; y++) {
      const offset = (y * info.width + x) * info.channels;
      if (Math.max(data[offset], data[offset + 1], data[offset + 2]) < 100) return y;
    }
    throw new Error("No phone pixels rendered in the reserved slot");
  };
  try {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator(".how-step").first().evaluate((step) => step.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(page.locator(".how-step").first()).toHaveAttribute("data-active", "true");
    const slot = page.locator(".how-device [data-device]");
    await expect.poll(() => slot.locator(".phone-frame img").evaluate((image) => {
      const poster = image as HTMLImageElement;
      return poster.complete && poster.naturalWidth > 0;
    })).toBe(true);
    await expect(slot.locator("[data-device-poster]")).toHaveCSS("opacity", "1");
    const clip = (await slot.boundingBox())!;
    const before = await phoneTop(await page.screenshot({ clip, scale: "css" }));
    release();
    await page.waitForFunction(() => document.querySelector(".how-device [data-device]")?.getAttribute("data-device-ready") === "true");
    const handoff = await phoneTop(await page.screenshot({ clip, scale: "css" }));
    expect(Math.abs(handoff - before)).toBeLessThan(8);
    await expect(slot.locator("[data-device-phase]")).toHaveAttribute("data-device-phase", "settled");
    const settled = await phoneTop(await page.screenshot({ clip, scale: "css" }));
    expect(Math.abs(settled - before)).toBeLessThan(8);
    expect(await slot.boundingBox()).toEqual(clip);
  } finally {
    release();
  }
});

for (const timing of ["while loading", "during the turn"]) {
  test(`scrolling ${timing} does not leave a jump waiting for the next scroll`, async ({ page }) => {
    await controlAnimationClock(page);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const slot = page.locator("#hero [data-device]");
    if (timing === "during the turn") {
      await advanceToPhase(page, slot, "entering");
    }
    await page.evaluate(() => window.scrollTo({ top: 350, behavior: "instant" }));
    await advanceToPhase(page, slot, "settled");
    const bounds = (await slot.boundingBox())!;
    const clip = { x: bounds.x, y: 100, width: bounds.width, height: 400 };
    const before = await page.screenshot({ clip });
    await page.evaluate(() => window.scrollTo({ top: 351, behavior: "instant" }));
    await page.clock.fastForward(150);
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
  await page.locator("#features a[href='/specialist-ready-reports#example-summary']").click();
  await expect(page.locator("#example-summary-heading")).toBeInViewport();
});

test("a lost graphics context falls back and can initialize cleanly again", async ({ page }) => {
  await controlAnimationClock(page);
  await page.goto("/");
  const slot = page.locator("#hero [data-device]");
  await advanceToPhase(page, slot, "settled");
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
  await advanceToPhase(page, slot, "settled");
  await expect(slot.locator("canvas")).toHaveCount(1);
});

test("the practice hero hands off to the laptop without overlapping the still", async ({ page }) => {
  // This deliberately samples 30 real rendered frames (not a mocked clock).
  // Software GPU runners need more than the default minute for shader startup
  // plus those frames; retain the complete overlap and final-state assertions.
  test.slow();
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

test("the practice hero keeps the laptop slot blank while the model loads", async ({ page }) => {
  // A finished still that vanishes when the laptop starts below the frame reads
  // as a glitch. Hold the model download so the loading state can be observed.
  await page.route("**/models/laptop.glb", () => {});
  await page.goto("/professionals");
  const device = page.locator("#pro-hero [data-device]");
  await expect(device).toHaveAttribute("data-device-state", "loading");
  await expect(device.locator("[data-device-poster]")).toHaveCSS("opacity", "0");
});

test("the laptop canvas leaves room to turn without moving its resting slot", async ({ page }) => {
  await page.goto("/professionals");
  const device = page.locator("#pro-hero [data-device]");
  await expect(device).toHaveAttribute("data-device-ready", "true", { timeout: 15_000 });
  const slot = await device.boundingBox();
  const live = await device.locator("[data-device-live]").boundingBox();
  expect(slot).not.toBeNull();
  expect(live).not.toBeNull();
  expect(live!.width).toBeGreaterThan(slot!.width * 1.3);
  expect(live!.x + live!.width / 2).toBeCloseTo(slot!.x + slot!.width / 2, 0);
  expect(live!.height).toBeCloseTo(slot!.height, 0);
  await expect(device.locator("[data-device-live]")).toHaveCSS("pointer-events", "none");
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
