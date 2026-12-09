import { test, expect } from "@playwright/test";

test("TALQERIN Lab project library preserves all 50 original projects and uses unique reference hosts", async ({ page }) => {
  await page.goto("/#projects");
  const section = page.locator("#projects");
  await expect(section).toBeVisible();
  await expect(section.locator(".project-card")).toHaveCount(12);
  await expect(section.locator(".projects-results")).toContainText("12 / 50");
  await expect(section).toContainText("12 STARTAP · 38 AMALIY");

  for (let index = 0; index < 5; index += 1) {
    const more = page.getByRole("button", { name: /Yana \d+ ta ko‘rsatish/ });
    if (!(await more.count())) break;
    await more.click();
  }
  await expect(section.locator(".project-card")).toHaveCount(50);

  const hosts = await section.locator(".project-card").evaluateAll((cards) =>
    cards.map((card) => {
      const image = card.querySelector(".project-logo img");
      return image ? new URL(image.src).searchParams.get("domain") : null;
    })
  );
  expect(hosts.every(Boolean)).toBe(true);
  expect(new Set(hosts).size).toBe(50);
});

test("each project opens on its own shareable page with its original brief and reference site", async ({ page }) => {
  await page.goto("/#projects/050");
  await expect(page).toHaveURL(/#projects\/050$/);
  await expect(page.locator("#project-page-title")).toHaveText("Interaktiv krossvord");
  await expect(page.locator(".project-goal")).toContainText("krossvord");
  await expect(page.locator(".project-reference-brand")).toContainText("Crossword Labs");
  await expect(page.locator(".project-reference-link")).toHaveAttribute("href", "https://crosswordlabs.com/");

  await page.getByRole("link", { name: /TALQERIN LAB’GA QAYTISH/ }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects .project-card")).toHaveCount(12);
  await expect(page.locator("#projects .projects-results")).toContainText("12 / 50");
});

test("project detail page is responsive and shows region or access caveats", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#projects/016");
  await expect(page.locator("#project-page-title")).toHaveText("Chiqindini qayta ishlashga topshirish");
  await expect(page.locator(".project-availability-note")).toContainText("Shimoliy Amerika");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test("project catalogue filters reset pagination and expose the selected state", async ({ page }) => {
  await page.goto("/#projects");
  const section = page.locator("#projects");
  await expect(section.locator(".project-card")).toHaveCount(12);

  await page.getByRole("button", { name: /Yana 12 ta ko‘rsatish/ }).click();
  await expect(section.locator(".project-card")).toHaveCount(24);

  const startupFilter = section.getByRole("button", { name: "Startap", exact: true });
  await startupFilter.click();
  await expect(startupFilter).toHaveAttribute("aria-pressed", "true");
  await expect(section.locator(".project-card")).toHaveCount(12);
  await expect(section.locator(".projects-results")).toContainText("12 / 12");

  await section.getByRole("button", { name: "Hammasi", exact: true }).click();
  await section.locator(".projects-search input").fill("Crossword Labs");
  await expect(section.locator(".project-card")).toHaveCount(1);
  await expect(section.locator(".project-card").first()).toContainText("Interaktiv krossvord");
  await expect(section.locator(".projects-results")).toContainText("01 / 01");
});


test("home navigation resolves deferred pilot and project sections", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(4).locator("summary").click();
  await page.locator('.nav-dropdown-panel a[href="#pilot-workspace"]').click();
  await expect(page).toHaveURL(/#pilot-workspace$/);
  await expect(page.locator("#pilot-workspace .pilot-workspace")).toBeVisible();
  await expect(page.locator("#pilot-workspace .pilot-readiness")).toBeVisible();

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(1).locator("summary").click();
  await page.locator('.nav-dropdown-panel a[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects .projects-section")).toBeVisible();
  await expect(page.locator("#projects .project-card")).toHaveCount(12);
});
