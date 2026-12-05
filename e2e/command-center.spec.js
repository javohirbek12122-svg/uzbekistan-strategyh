import { test, expect } from "@playwright/test";

test("Command Center loads with the local operator interface and module links", async ({ page }) => {
  await page.goto("/#command-center");
  await expect(page.locator("#command-center-title")).toBeVisible();
  await expect(page.locator(".cc-stage")).toBeVisible();
  await expect(page.getByRole("link", { name: /50 loyiha/i }).first()).toHaveAttribute("href", "#projects");
  await expect(page.getByRole("link", { name: /ProofLab/i }).first()).toHaveAttribute("href", "#prooflab");
  await expect(page.getByText("GENERAL AI AGENT")).toBeVisible();
  await expect(page.getByText(/Ulanmagan/)).toBeVisible();
});

test("recognized text commands navigate to a real TALQERIN module", async ({ page }) => {
  await page.goto("/#command-center");
  await page.getByRole("textbox", { name: "Buyruq yoki yangi vazifa" }).fill("ProofLabni och");
  await page.getByRole("button", { name: "Buyruqni bajarish" }).click();
  await expect(page).toHaveURL(/#prooflab$/);
  await expect(page.locator("#prooflab-title")).toBeVisible();
});

test("unmapped commands are stored locally and can be completed or removed", async ({ page }) => {
  await page.goto("/#command-center");
  const taskText = "Hamkorlar uchrashuviga qisqa reja tayyorlash";
  await page.getByRole("textbox", { name: "Buyruq yoki yangi vazifa" }).fill(taskText);
  await page.getByRole("button", { name: "Buyruqni bajarish" }).click();
  await expect(page.getByText(taskText)).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("talqerin-command-center-tasks-v1"))).toContain(taskText);
  await page.getByRole("button", { name: "Vazifani bajarilgan deb belgilash" }).click();
  await expect(page.getByText(/BAJARILDI/)).toBeVisible();
  await page.getByRole("button", { name: "Vazifani o‘chirish" }).click();
  await expect(page.getByText(taskText)).toHaveCount(0);
});

test("Command Center has no horizontal overflow on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#command-center");
  await expect(page.locator(".cc-orb-button")).toBeVisible();
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(size.page).toBeLessThanOrEqual(size.viewport + 1);
});
