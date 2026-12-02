import { test, expect } from "@playwright/test";

test("mobile menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/");
  const menuButton = page.getByRole("button", { name: "Menyuni ochish" });
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(page.getByRole("button", { name: "Menyuni yopish" })).toHaveAttribute("aria-expanded", "true");

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).getByRole("link", { name: "Studio" }).click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.getByRole("button", { name: "Menyuni ochish" })).toHaveAttribute("aria-expanded", "false");
});

test("mobile layout has no horizontal page overflow", async ({ page }) => {
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test("contact form exposes required fields without submitting", async ({ page }) => {
  await page.goto("/");
  const form = page.locator(".contact-form");
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="name"]')).toHaveAttribute("required", "");
  await expect(form.locator('input[name="email"]')).toHaveAttribute("required", "");
  await expect(form.locator('input[name="email"]')).toHaveAttribute("minLength", "5");
  await expect(form.locator('input[name="email"]')).toHaveAttribute("maxLength", "180");
  await expect(form.locator('input[name="name"]')).toHaveAttribute("minLength", "2");
  await expect(form.locator('input[name="name"]')).toHaveAttribute("maxLength", "90");
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute("required", "");
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute("minLength", "10");
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute("maxLength", "3000");
  expect(await form.locator('input[name="name"]').evaluate((element) => element.validity.valueMissing)).toBe(true);
});

test("production PWA worker is registered", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(async () => {
    if (!("serviceWorker" in navigator)) return false;
    return Boolean(await navigator.serviceWorker.getRegistration());
  }, null, { timeout: 15_000 });
  const registered = await page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration()));
  expect(registered).toBe(true);
});
