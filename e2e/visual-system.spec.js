import { test, expect } from "@playwright/test";

const viewportWidths = [320, 360, 390, 768, 900, 1024, 1180, 1280, 1440];

async function expectNoHorizontalOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth
  }));
  expect(dimensions.document, label + ": document overflows at " + dimensions.viewport + "px")
    .toBeLessThanOrEqual(dimensions.viewport + 1);
  expect(dimensions.body, label + ": body overflows at " + dimensions.viewport + "px")
    .toBeLessThanOrEqual(dimensions.viewport + 1);
}

test("shared visual system keeps landing page inside nine desktop, tablet and mobile widths", async ({ page }) => {
  await page.goto("/");
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalOverflow(page, "home");
    const title = page.locator(".hero-title");
    await expect(title).toBeVisible();
    const titleBox = await title.boundingBox();
    expect(titleBox, "hero title has no layout box at " + width + "px").not.toBeNull();
    expect(titleBox.x, "hero title begins outside viewport at " + width + "px").toBeGreaterThanOrEqual(-1);
    expect(titleBox.x + titleBox.width, "hero title container exceeds viewport at " + width + "px").toBeLessThanOrEqual(width + 1);
    for (const line of await title.locator(".hero-title-line").all()) {
      const lineDimensions = await line.evaluate((element) => ({
        client: element.clientWidth,
        scroll: element.scrollWidth
      }));
      expect(
        lineDimensions.scroll,
        "hero title text clips its own line at " + width + "px"
      ).toBeLessThanOrEqual(lineDimensions.client + 1);
    }
  }
});

test("desktop header keeps full navigation without exposing compact toggle", async ({ page }) => {
  await page.goto("/");
  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole("navigation", { name: "Asosiy navigatsiya" })).toBeVisible();
    await expect(page.locator(".menu-toggle")).toBeHidden();
    await expectNoHorizontalOverflow(page, "wide header");
  }
});

for (const width of [1200, 1180, 1024, 900, 768, 390, 320]) {
  test("compact navigation opens, remains contained and closes with Escape at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const menu = page.locator(".menu-toggle");
    await expect(page.locator(".site-header")).toBeVisible();
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".main-nav.is-open")).toBeVisible();
    await expect(page.locator("#main-navigation a").first()).toBeFocused();
    await expectNoHorizontalOverflow(page, "compact header " + width);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();
  });
}

test("open compact navigation closes when the viewport returns to desktop", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  const menu = page.locator(".menu-toggle");
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".main-nav.is-open")).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeHidden();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("navigation", { name: "Asosiy navigatsiya" })).toBeVisible();

  await page.setViewportSize({ width: 768, height: 900 });
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});
const routeCases = [
  { hash: "#media", selector: '[data-space="media"]', heading: "#media-title" },
  { hash: "#articles", selector: '[data-space="articles"]', heading: "#articles-title" },
  { hash: "#library", selector: '[data-space="library"]', heading: "#library-title" },
  { hash: "#prooflab", selector: '[data-space="prooflab"]', heading: "#prooflab-title" },
  { hash: "#projects", selector: ".projects-section", heading: "#projects-title" },
  { hash: "#pilot-workspace", selector: '[data-testid="pilot-workspace"]', heading: "#pilot-workspace-title" }
];

for (const route of routeCases) {
  test("shared route layout remains contained at mobile and desktop widths: " + route.hash, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/" + route.hash);
    await expect(page.locator(route.selector)).toBeVisible();
    await expect(page.locator(route.heading)).toBeVisible();
    await expectNoHorizontalOverflow(page, route.hash);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expectNoHorizontalOverflow(page, route.hash);
    await expect(page.locator(route.heading)).toBeVisible();
  });
}

test("project detail and Workbench use contained layouts on narrow mobile screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#projects/001");
  await expect(page.locator("#project-page-title")).toBeVisible();
  await expectNoHorizontalOverflow(page, "project detail");
  await page.goto("/#studio/001");
  await expect(page.locator("#workbench-title")).toBeVisible();
  await expectNoHorizontalOverflow(page, "workbench");
});
