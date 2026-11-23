import { expect, test } from "@playwright/test";

test("mobile first paint keeps device posters and avoids 3D assets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const models: string[] = [];
  page.on("request", (request) => { if (/\/models\/.*\.glb/.test(request.url())) models.push(request.url()); });
  for (const path of ["/", "/professionals", "/blog/the-doctor-visit-cheat-sheet"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    // Exercise footer visibility too: its device should remain a poster on mobile.
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-device] canvas")).toHaveCount(0);
  }
  expect(models).toEqual([]);
  await page.goto("/blog/the-doctor-visit-cheat-sheet");
  await expect(page.getByRole("img", { name: await page.locator("h1").innerText(), exact: true })).toHaveAttribute("srcset", /(?:optimized\/blog-doctor-visit|cms-media\/doctor_visit).*384\.webp 384w/);
});
