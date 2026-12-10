import { test, expect } from "@playwright/test";

async function waitForHero3D(page) {
  await expect(page.locator(".earth-control-dock")).toBeVisible({ timeout: 20_000 });
}

test("mobile header sign-in opens the email account flow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const entry = page.getByRole("link", { name: "Kirish" });
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(page).toHaveURL(/#ai-assistant$/);
  await expect(page.getByRole("dialog", { name: "Hisobingizga kiring" })).toBeVisible({ timeout: 15_000 });
});

test("mobile menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/");
  const menuButton = page.locator(".menu-toggle");
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");

  const nav = page.getByRole("navigation", { name: "Asosiy navigatsiya" });
  await nav.locator(".nav-dropdown").nth(0).locator("summary").click();
  await nav.getByRole("link", { name: /Xizmatlar/ }).click();
  await expect(page).toHaveURL(/#services$/);
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
});

test("sticky header and opened navigation align at phone, tablet and compact desktop widths", async ({ page }) => {
  for (const width of [390, 768, 900]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const header = page.locator(".site-header");
    const toggle = page.locator(".menu-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    const layout = await page.evaluate(() => {
      const header = document.querySelector(".site-header");
      const nav = document.querySelector("#main-navigation");
      return {
        headerHeight: Number.parseFloat(getComputedStyle(header).height),
        menuTop: Number.parseFloat(getComputedStyle(nav).top)
      };
    });
    expect(layout.menuTop, "navigation top matches the header height at " + width + "px")
      .toBe(layout.headerHeight);
  }
});

test("mobile hero automatically loads its low-power 3D Earth scene", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const scene = page.locator(".hero-scene");
  await expect(scene).toBeVisible();
  await expect(page.locator(".earth-control-dock")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".scene-deferred-button")).toHaveCount(0);
  await expect(scene).toHaveAttribute("data-graphics-profile", "low-power");
  await expect(scene).toHaveAttribute("data-render-max-fps", "20");
  await expect(page.locator(".hero-canvas")).toBeVisible();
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

test("production PWA worker is registered and its manifest matches TALQERIN", async ({ page }) => {
  await page.goto("/");

  const manifestResponse = await page.request.get(new URL("manifest.webmanifest", page.url()).href);
  expect(manifestResponse.ok()).toBe(true);
  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe("TALQERIN — Mustaqil raqamli innovatsiya studiyasi");
  expect(manifest.short_name).toBe("TALQERIN");
  expect(manifest.description).toContain("mustaqil raqamli innovatsiya studiyasi");
  expect(manifest.start_url).toBe("./");
  expect(manifest.scope).toBe("./");

  const workerResponse = await page.request.get(new URL("sw.js", page.url()).href);
  expect(workerResponse.ok()).toBe(true);
  expect(await workerResponse.text()).toMatch(/talqerin-static-v[0-9]+/);

  await page.waitForFunction(async () => {
    if (!("serviceWorker" in navigator)) return false;
    return Boolean(await navigator.serviceWorker.getRegistration());
  }, null, { timeout: 15_000 });
  const registered = await page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration()));
  expect(registered).toBe(true);
});


test("mobile globe dock exposes the selected place and stays inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const scene = page.locator(".hero-scene");
  await expect(scene).toBeVisible();
  await waitForHero3D(page);
  await expect(scene.locator(".earth-control-dock")).toBeVisible();
  await expect(scene.locator(".earth-dock-copy strong")).toContainText("O‘zbekiston");
  await expect(scene).toHaveAttribute("data-earth-texture-status", /nasa-blue-marble|procedural-fallback/, { timeout: 20_000 });
  await expect(scene.locator(".earth-hud, .earth-observatory-panel, .hero-poster-fallback, .hero-math-network, .hero-equation-field")).toHaveCount(0);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test("mobile Uzbekistan flag shortcut and minimal Earth controls remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menuButton = page.locator(".menu-toggle");
  await menuButton.click();
  const flag = page.getByRole("button", { name: "O‘zbekiston haqida tasodifiy ma’lumot" }).first();
  await flag.click();
  await expect(page.getByRole("dialog", { name: "O‘zbekiston haqida ma’lumot" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const scene = page.locator(".hero-scene");
  await waitForHero3D(page);
  await expect(scene.locator(".earth-control-dock")).toBeVisible();
  await expect(scene.getByRole("button", { name: /NASA MODIS kunlik tasviri/ })).toBeVisible();
});


test("all three 100-item editorial spaces paginate and fit the mobile viewport", async ({ page }) => {
  const cardSelectors = {
    media: ".space-media-card",
    articles: ".space-article-card",
    library: ".space-library-card"
  };

  for (const route of ["media", "articles", "library"]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/#" + route);
    await expect(page.locator('[data-space="' + route + '"]')).toBeVisible();
    await expect(page.locator(cardSelectors[route])).toHaveCount(12);
    await expect(page.locator(".space-results-count")).toContainText("12 / 100");

    await page.getByRole("button", { name: /Yana 12 ta ko‘rsatish/ }).click();
    await expect(page.locator(cardSelectors[route])).toHaveCount(24);

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
  }

  await page.locator(".menu-toggle").click();
  await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "true");
  const headerBox = await page.locator(".site-header").boundingBox();
  const menuBox = await page.locator("#main-navigation").boundingBox();
  expect(menuBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(3).locator("summary").click();
  await page.locator('.main-nav a[href="#media"]').click();
  await expect(page).toHaveURL(/#media$/);
  await expect(page.locator('[data-space="media"]')).toBeVisible();
  await expect(page.locator(".menu-toggle")).toHaveAttribute("aria-expanded", "false");
});

test("layout remains horizontally contained on narrow phones and tablet widths", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 360, 390, 430, 820, 900, 960, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, "horizontal overflow at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);

    if (width >= 801 && width <= 1080) {
      await expect(page.locator(".menu-toggle")).toBeVisible();
    }
  }
});

test("ProofLab remains usable on a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#prooflab");
  await expect(page.locator('[data-space="prooflab"]')).toBeVisible();
  await page.getByRole("button", { name: /Namunaviy tajribani yuklash/ }).click();
  await page.getByRole("button", { name: /Tajriba natijasini hisoblash/ }).click();
  await expect(page.locator("#prooflab-results")).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);

  await page.locator(".menu-toggle").click();
  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(3).locator("summary").click();
  await page.locator('.main-nav a[href="#media"]').click();
  await expect(page).toHaveURL(/#media$/);
});


test("living tree and visual atlas remain available on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#algorithmic-tree");
  const tree = page.locator("#algorithmic-tree");
  await expect(tree).toBeVisible();
  await expect(tree.locator(".living-tree-stage")).toBeVisible();
  await expect(tree.getByRole("slider", { name: /O‘SISH DARAJASI/ })).toBeVisible();
  await tree.getByRole("button", { name: "MAYIN" }).click();
  await expect(tree.getByRole("button", { name: "MAYIN" })).toHaveAttribute("aria-pressed", "true");

  const atlas = page.locator("#living-atlas");
  await atlas.scrollIntoViewIfNeeded();
  await expect(atlas.locator(".living-atlas-card")).toHaveCount(4);
  await atlas.getByRole("tab", { name: /Natijani o‘lchaymiz/ }).click();
  await expect(atlas.locator("#living-atlas-detail")).toContainText("O‘LCHANADIGAN TA’SIR");

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});
