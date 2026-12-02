import { test, expect } from "@playwright/test";

test("mobile menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/");
  const menuButton = page.getByRole("button", { name: "Menyuni ochish" });
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(page.getByRole("button", { name: "Menyuni yopish" })).toHaveAttribute("aria-expanded", "true");

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).getByRole("link", { name: /Xizmatlar/ }).click();
  await expect(page).toHaveURL(/#services$/);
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

test("mobile brief builder can be completed and moved to the contact form", async ({ page }) => {
  await page.goto("/#brief");
  await page.getByRole("button", { name: /Digital identity/ }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();
  await page.getByRole("button", { name: /Brendni yangilash/ }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();
  await page.locator(".scope-option").filter({ hasText: "Visual design" }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();
  await page.getByRole("button", { name: /Muddat moslashuvchan/ }).click();
  await page.getByRole("button", { name: /BRIEF’NI KO‘RISH/ }).click();
  await expect(page.getByTestId("brief-result")).toContainText("Digital identity");
  await page.getByRole("button", { name: "Formaga qo‘shish" }).click();
  await expect(page.locator('select[name="project"]')).toHaveValue("Digital identity");
});

test("contact form exposes the database-compatible field limits", async ({ page }) => {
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
