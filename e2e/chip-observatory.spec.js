import { test, expect } from "@playwright/test";

async function expectNoOverflow(page, label) {
  const sizes = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  expect(sizes.document, label + " document overflow").toBeLessThanOrEqual(sizes.viewport + 1);
  expect(sizes.body, label + " body overflow").toBeLessThanOrEqual(sizes.viewport + 1);
}

test("Technology Observatory exposes three chip views and the full 12-stage learning walkthrough", async ({ page }) => {
  await page.goto("/#technology-observatory");
  const nav = page.getByRole("navigation", { name: "Asosiy navigatsiya" });
  await nav.locator(".nav-dropdown").nth(2).locator("summary").click();
  await expect(nav.getByRole("link", { name: /Chip Lab/ })).toHaveAttribute("href", "#technology-observatory");
  const section = page.getByTestId("chip-observatory");
  await expect(section).toBeVisible();
  await expect(page.locator("#chip-observatory-title")).toContainText("Mikrochip");
  await expect(section.getByRole("button", { name: /3D yig‘ma/ })).toBeVisible();
  await expect(section.getByRole("button", { name: /Wafer xaritasi/ })).toBeVisible();
  await expect(section.getByRole("button", { name: /Qatlam kesimi/ })).toBeVisible();

  await section.getByRole("button", { name: /Wafer xaritasi/ }).click();
  await expect(section.getByRole("button", { name: /Wafer xaritasi/ })).toHaveAttribute("aria-pressed", "true");
  await section.getByRole("button", { name: /Qatlam kesimi/ }).click();
  await expect(section.getByRole("button", { name: /Qatlam kesimi/ })).toHaveAttribute("aria-pressed", "true");
  await section.getByRole("button", { name: /3D yig‘ma/ }).click();
  await expect(section.getByRole("button", { name: /3D yig‘ma/ })).toHaveAttribute("aria-pressed", "true");

  await section.getByRole("button", { name: /Ishlab chiqarish jarayonini kuzatish/ }).click();
  const dialog = page.getByRole("dialog", { name: /Mikrochip ishlab chiqarish/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "8");
  await expect(dialog.locator(".chip-stage-detail h3")).toContainText("Arxitektura");

  const stageSidebar = dialog.getByRole("complementary", { name: "Ishlab chiqarish bosqichlari" });
  await stageSidebar.getByRole("button", { name: /^02-bosqich:/ }).click();
  await expect(dialog.locator(".chip-stage-detail h3")).toContainText("EDA");
  await expect(dialog.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "17");

  await stageSidebar.getByRole("button", { name: /^07-bosqich:/ }).click();
  await expect(dialog.locator(".chip-stage-detail h3")).toContainText("Rivojlantirish va o‘yish");
  await expect(dialog.locator(".chip-detail-card").first()).toContainText("Fotorezist");
  await dialog.getByRole("button", { name: /Keyingi bosqich/ }).click();
  await expect(dialog.locator(".chip-stage-detail h3")).toContainText("Legirlash");

  await dialog.getByRole("button", { name: /Jarayon oynasini yopish/ }).click();
  await expect(dialog).toBeHidden();
});

test("Technology Observatory remains inside mobile, tablet and desktop viewports", async ({ page }) => {
  await page.goto("/#technology-observatory");
  const section = page.getByTestId("chip-observatory");
  for (const width of [320, 360, 390, 768, 900, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(section).toBeVisible();
    await expectNoOverflow(page, "chip observatory at " + width + "px");
    const title = page.locator("#chip-observatory-title");
    const rect = await title.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect.x).toBeGreaterThanOrEqual(-1);
    expect(rect.x + rect.width).toBeLessThanOrEqual(width + 1);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await section.getByRole("button", { name: /Ishlab chiqarish jarayonini kuzatish/ }).click();
  const dialog = page.getByRole("dialog", { name: /Mikrochip ishlab chiqarish/ });
  await expect(dialog).toBeVisible();
  await expectNoOverflow(page, "chip observatory dialog mobile");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("Technology Observatory falls back and releases its WebGL canvas when the context is lost", async ({ page }) => {
  await page.goto("/#technology-observatory");
  const section = page.getByTestId("chip-observatory");
  await expect(section).toBeVisible();

  const canvas = section.locator("canvas.chip-scene-canvas");
  const fallback = section.locator(".chip-scene-fallback");
  await expect.poll(async () => (await canvas.count()) + (await fallback.count())).toBeGreaterThan(0);
  const hasCanvas = await canvas.count();

  if (hasCanvas) {
    await canvas.evaluate((element) => {
      element.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    });
  }

  await expect(fallback).toBeVisible();
  await expect(section.locator("canvas.chip-scene-canvas")).toHaveCount(0);
  await expectNoOverflow(page, "chip observatory WebGL fallback");
});

test("Technology Observatory 3D model supports keyboard rotation and reset", async ({ page }) => {
  await page.goto("/#technology-observatory");
  const section = page.getByTestId("chip-observatory");
  await expect(section).toBeVisible();
  const model = section.locator(".chip-scene-host");
  test.skip(!(await model.count()), "WebGL is unavailable in this browser environment.");
  await expect(model).toHaveAttribute("tabindex", "0");
  await expect(model).toHaveAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown Home");
  await model.focus();
  await page.keyboard.press("ArrowRight");
  await expect(model).toHaveAttribute("data-last-keyboard-control", "ArrowRight");
  await page.keyboard.press("ArrowUp");
  await expect(model).toHaveAttribute("data-last-keyboard-control", "ArrowUp");
  await page.keyboard.press("Home");
  await expect(model).toHaveAttribute("data-last-keyboard-control", "Home");
});

test("Technology Observatory pauses rendering for reduced motion and cross-section mode", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#technology-observatory");
  const section = page.getByTestId("chip-observatory");
  await expect(section).toBeVisible();
  const model = section.locator(".chip-scene-host");
  test.skip(!(await model.count()), "WebGL is unavailable in this browser environment.");
  await model.scrollIntoViewIfNeeded();
  await expect(model).toHaveAttribute("data-animation-state", "paused");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(model).toHaveAttribute("data-animation-state", "running");

  await section.getByRole("button", { name: /Qatlam kesimi/ }).click();
  await expect(model).toHaveAttribute("data-animation-state", "paused");

  await section.getByRole("button", { name: /3D yig‘ma/ }).click();
  await expect(model).toHaveAttribute("data-animation-state", "running");
});
