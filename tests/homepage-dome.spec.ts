import { expect, test, type Locator } from "@playwright/test";
import sharp from "sharp";

async function domeFrame(dome: Locator) {
  return dome.evaluate((element) => {
    const canvas = element as HTMLCanvasElement;
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    let hash = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 8) painted++;
      hash = (Math.imul(hash, 31) + pixels[i]) >>> 0;
    }
    return { painted, hash };
  });
}

const views = ["/", "/professionals"].flatMap(path => [1440, 390].map(width => ({ path, width })));

for (const { path, width } of views) {
  test(`the particle dome flows through the closing and respects motion preference on ${path} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const dome = page.locator(".dot-dome");
    await expect(dome).toHaveCount(1);
    await expect.poll(async () => (await domeFrame(dome)).painted).toBe(0);

    await page.locator("#how-it-works").evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(async () => (await domeFrame(dome)).painted).toBeGreaterThan(1000);
    const first = await domeFrame(dome);

    await page.evaluate(() => window.scrollBy({ top: 280, behavior: "instant" }));
    await expect.poll(async () => (await domeFrame(dome)).hash).not.toBe(first.hash);

    // Reproduce the reported seam with the closing boundary partway down the
    // viewport. Compare the composed page against the same frame without the
    // dome: canvas-only assertions miss an opaque footer covering the effect.
    const beforeClosing = await domeFrame(dome);
    await page.locator("[data-dome-section='closing']").evaluate((element) => {
      window.scrollTo({ top: scrollY + element.getBoundingClientRect().top - 350, behavior: "instant" });
    });
    // WebKit can capture the previous canvas before dispatching the scroll
    // event. Wait for the new pose before comparing the composited frames.
    await expect.poll(async () => (await domeFrame(dome)).hash).not.toBe(beforeClosing.hash);
    // Sample the CSS-pixel bands below at the same scale on Retina WebKit.
    const { data: shown, info } = await sharp(await page.screenshot({ scale: "css" })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await dome.evaluate((element) => { (element as HTMLElement).style.opacity = "0"; });
    const hidden = await sharp(await page.screenshot({ scale: "css" })).removeAlpha().raw().toBuffer();
    await dome.evaluate((element) => { (element as HTMLElement).style.opacity = ""; });
    for (const [label, start, end] of [["above", 180, 330], ["below", 370, 650]] as const) {
      let changed = 0;
      for (let y = start; y < end; y++) {
        for (let x = 0; x < info.width; x++) {
          const i = (y * info.width + x) * info.channels;
          if (Math.max(...[0, 1, 2].map(channel => Math.abs(shown[i + channel] - hidden[i + channel]))) > 12) changed++;
        }
      }
      // Scale the signal to the sampled area: the 390px band is less than a
      // third of the desktop area. Linux paints 297 distinct pixels in its
      // quiet upper band, so a fixed 300-pixel cutoff rejected a visible dome.
      // Require >0.2% of the band to visibly differ; an opaque covering still
      // produces zero. The light practice band at 390px measures 0.15-0.2%
      // (less contrast than the old dark practice surface), so only that view
      // uses a 0.1% floor.
      const floor = path === "/professionals" && width === 390 ? 0.001 : 0.002;
      expect(changed / (info.width * (end - start)), `Visible particles ${label} the walkthrough/closing boundary`).toBeGreaterThan(floor);
    }

    // Changing the system preference in place resumes the idle rotation.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const moving = await domeFrame(dome);
    await expect.poll(async () => (await domeFrame(dome)).hash).not.toBe(moving.hash);

    await page.emulateMedia({ reducedMotion: "reduce" });
    // Use the browser's clock to advance a still frame without wall-time sleeps.
    await page.clock.install();
    await page.clock.runFor(100);
    const still = await domeFrame(dome);
    await page.clock.runFor(500);
    expect(await domeFrame(dome)).toEqual(still);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.clock.runFor(100);
    await expect.poll(async () => (await domeFrame(dome)).painted).toBe(0);
    await expect(page.locator("html")).toHaveAttribute("data-surface", "light");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
