import { test, expect } from "@playwright/test";

test("NOVA mission library preserves all 50 original tickets and uses unique reference hosts", async ({ page }) => {
  await page.goto("/#missions");
  const section = page.locator("#missions");
  await expect(section).toBeVisible();
  await expect(section.locator(".mission-card")).toHaveCount(50);
  await expect(section).toContainText("12 STARTAP · 38 AMALIY");

  const hosts = await section.locator(".mission-card").evaluateAll((cards) =>
    cards.map((card) => {
      const image = card.querySelector(".mission-logo img");
      return image ? new URL(image.src).searchParams.get("domain") : null;
    })
  );
  expect(hosts.every(Boolean)).toBe(true);
  expect(new Set(hosts).size).toBe(50);
});

test("each mission opens on its own shareable page with its original brief and reference site", async ({ page }) => {
  await page.goto("/#missions/050");
  await expect(page).toHaveURL(/#missions\/050$/);
  await expect(page.locator("#mission-page-title")).toHaveText("Interaktiv krossvord");
  await expect(page.locator(".mission-goal")).toContainText("krossvord");
  await expect(page.locator(".mission-reference-brand")).toContainText("Crossword Labs");
  await expect(page.locator(".mission-reference-link")).toHaveAttribute("href", "https://crosswordlabs.com/");

  await page.getByRole("link", { name: /50 ta biletga qaytish/ }).click();
  await expect(page).toHaveURL(/#missions$/);
  await expect(page.locator("#missions .mission-card")).toHaveCount(50);
});

test("mission detail page is responsive and shows region or access caveats", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#missions/016");
  await expect(page.locator("#mission-page-title")).toHaveText("Chiqindini qayta ishlashga topshirish");
  await expect(page.locator(".mission-availability-note")).toContainText("Shimoliy Amerika");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});
