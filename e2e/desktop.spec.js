import { test, expect } from "@playwright/test";

test("desktop landing page hydrates and renders the hero", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.locator(".hero-title")).toBeVisible();
  await expect(page.locator(".hero-description")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Asosiy navigatsiya" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Loyihani boshlash" })).toHaveAttribute("href", "#contact");

  await page.waitForFunction(() => {
    const scene = document.querySelector(".hero-scene");
    return Boolean(scene && (scene.dataset.renderer || scene.classList.contains("scene-webgl-unavailable")));
  }, null, { timeout: 20_000 });

  expect(pageErrors).toEqual([]);
});

test("keyboard users can skip to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.locator(".skip-link");
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});
