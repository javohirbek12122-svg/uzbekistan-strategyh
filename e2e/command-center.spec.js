import { test, expect } from "@playwright/test";

test("Command Center matches the ten-module operator layout", async ({ page }) => {
  await page.goto("/#command-center");
  await expect(page.locator("#command-center-title")).toBeVisible();
  await expect(page.locator(".cc-stage")).toBeVisible();
  await expect(page.locator(".cc-module-link")).toHaveCount(10);
  await expect(page.getByRole("navigation", { name: "Workspace modullari" }).getByRole("link")).toHaveCount(5);
  await expect(page.getByRole("navigation", { name: "Operations modullari" }).getByRole("link")).toHaveCount(5);
  await expect(page.getByRole("link", { name: /50 loyiha bo‘limini ochish/i })).toHaveAttribute("href", "#projects");
  await expect(page.getByRole("link", { name: /Yangi brief bo‘limini ochish/i })).toHaveAttribute("href", "#brief");
  await expect(page.getByText("GENERAL AI AGENT")).toBeVisible();
  await expect(page.getByText(/generativ javob bermaydi/)).toBeVisible();
  await expect(page.locator(".cc-stage-footer")).toContainText("LACHLAN WANG");
});

test("recognized text commands navigate to a real TALQERIN module", async ({ page }) => {
  await page.goto("/#command-center");
  await page.getByRole("textbox", { name: "Buyruq yoki yangi vazifa" }).fill("ProofLabni och");
  await page.getByRole("button", { name: "Buyruqni bajarish" }).click();
  await expect(page).toHaveURL(/#prooflab$/);
  await expect(page.locator("#prooflab-title")).toBeVisible();
});

test("quick launch buttons open their matching modules immediately", async ({ page }) => {
  await page.goto("/#command-center");
  await page.getByRole("button", { name: "50 LOYIHA" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects")).toBeVisible();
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

test("Command Center has no horizontal overflow on desktop and mobile viewports", async ({ page }) => {
  for (const width of [1440, 1280, 1024, 900, 768, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#command-center");
    await expect(page.locator(".cc-orb-button")).toBeVisible();
    await expect(page.locator(".cc-module-link")).toHaveCount(10);
    const size = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth
    }));
    expect(size.page, "horizontal overflow at " + width + "px").toBeLessThanOrEqual(size.viewport + 1);
  }
});
