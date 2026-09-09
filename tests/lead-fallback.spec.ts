import { expect, test } from "@playwright/test";

test("an unconfigured request opens an explicit email draft without recording acceptance", async ({ page }) => {
  await page.goto("/clinics/submit?listing=holosophy-london");
  const form = page.getByRole("form", { name: "Send listing request" });
  // Configured deployment builds exercise the receipt path in test:forms.
  test.skip(await form.getByRole("button", { name: "Email listing request" }).count() === 0, "This build has a configured form destination.");
  await form.getByLabel("Email", { exact: true }).fill("test@example.com");
  await form.getByRole("textbox", { name: "Your request" }).fill("Please correct this profile.");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Email listing request" }).click();
  await expect(form.getByRole("status")).toContainText("Your request has not been sent by this website.");
  const draft = await form.getByRole("link", { name: "Open the email draft" }).getAttribute("href");
  expect(decodeURIComponent(draft!)).toContain("Listing: holosophy-london");
  expect(page.url()).not.toContain("test@example.com");
});

test.describe("no-JavaScript form fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("provides an email action and never puts personal details in query strings", async ({ page }) => {
    await page.goto("/clinics/submit");
    const form = page.getByRole("form", { name: "Send listing request" });
    await expect(form.getByRole("button")).toBeDisabled();
    await expect(form.getByRole("link", { name: "email support@xheal.ai", exact: true })).toHaveAttribute("href", "mailto:support@xheal.ai");
    await expect(form).toHaveAttribute("method", "post");
  });
});
