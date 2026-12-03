import { test, expect } from "@playwright/test";

test("the home page explains TALQERIN's mission and three-pillar model", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero-kicker")).toContainText("INDEPENDENT DIGITAL INNOVATION STUDIO");
  await expect(page.locator(".hero-title")).toContainText("IMPACT");
  await expect(page.locator(".hero-description")).toContainText("real muammolarni");

  const strategy = page.locator("#strategy");
  await expect(strategy).toBeVisible();
  await expect(strategy.locator(".strategy-pillar")).toHaveCount(3);
  await expect(strategy).toContainText("STUDIO");
  await expect(strategy).toContainText("LAB");
  await expect(strategy).toContainText("PRODUCTS");
  await expect(strategy).toContainText("PILOT-LED");

  await expect(page.locator("#services .service-row")).toHaveCount(4);
  await expect(page.locator("#projects")).toContainText("REFERENCE, NOT AFFILIATION");
  await expect(page.locator("#faq")).toContainText("Yo‘q. Konsept va tadqiqot ishlari alohida belgilangan.");
});

test("the hybrid strategy section stacks cleanly on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#strategy");
  await expect(page.locator("#strategy .strategy-pillar")).toHaveCount(3);
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});
