import { test, expect } from "@playwright/test";

test("G‘oyadan amaliyotga shows the two TALQERIN projects and two global references", async ({ page }) => {
  await page.goto("/#work");
  const section = page.locator("#work");
  await expect(section).toBeVisible();
  await expect(section.locator(".project-card")).toHaveCount(4);

  for (const id of ["parkent-emarket", "yoshlar-ishi", "github", "notion"]) {
    await expect(section.locator('[data-project-id="' + id + '"]')).toBeVisible();
  }

  await expect(section.locator('[data-project-id="parkent-emarket"]')).toContainText("OWN PROJECT");
  await expect(section.locator('[data-project-id="yoshlar-ishi"]')).toContainText("OWN PROJECT");
  await expect(section.locator('[data-project-id="github"]')).toContainText("GLOBAL REFERENCE");
  await expect(section.locator('[data-project-id="notion"]')).toContainText("GLOBAL REFERENCE");

  await section.locator('[data-project-id="parkent-emarket"] .project-open').click();
  const dialog = page.locator(".project-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#project-dialog-title")).toHaveText("Parkent E‑Market");
  await expect(dialog.getByRole("link", { name: /KOD BAZASINI OCHISH/ })).toHaveAttribute(
    "href",
    "https://github.com/javohirbek12122-svg/uzbekistan-strategyhu"
  );
  await dialog.getByRole("button", { name: "Tafsilotlarni yopish" }).click();
  await expect(dialog).not.toBeVisible();

  await section.locator('[data-project-id="github"] .project-open').click();
  await expect(dialog.locator("#project-dialog-title")).toHaveText("GitHub");
  await expect(dialog.getByRole("link", { name: /GITHUB PLATFORMASINI OCHISH/ })).toHaveAttribute("href", "https://github.com/");
});

test("every main landing section reveals with its individual entry class", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator('#top[data-enter="hero"]');
  await expect(hero).toHaveClass(/is-entered/);

  const sections = [
    ["#studio", "soft-rise"],
    ["#strategy", "flip-up"],
    ["#services", "slide-left-soft"],
    ["#work", "rise"],
    ["#evidence", "slide-left"],
    ["#brief", "mask"],
    ["#process", "slide-right"],
    ["#faq", "tilt"],
    ["#contact", "rise-wide"]
  ];

  for (const [selector, variant] of sections) {
    const section = page.locator(selector + '[data-enter="' + variant + '"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveClass(/is-entered/);
  }

  await expect(page.locator('#pilot-workspace[data-enter="rise-wide"]')).toBeAttached();
  await expect(page.locator('#projects[data-enter="flip-up"]')).toBeAttached();
});

test("reduced-motion preference disables entrance animations without hiding sections", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator('#top[data-enter="hero"]');
  await expect(hero).toHaveClass(/is-entered/);
  await expect(hero).toHaveCSS("opacity", "1");
  await expect(hero).toHaveCSS("animation-name", "none");
});


test("homepage private workspace opens account access and clearly pauses model replies", async ({ page }) => {
  await page.goto("/#ai-assistant");
  const workspace = page.locator("#ai-assistant");
  await expect(workspace).toBeVisible();
  await expect(workspace).toContainText("PRIVATE CONVERSATION CONSOLE");
  await expect(workspace).toContainText("INTEGRATION PAUSED");
  await expect(workspace).toContainText("Yozishmalaringiz tarixga saqlanadi");
  await expect(workspace.locator("#home-ai-input")).toBeDisabled();
  const dialog = page.getByRole("dialog", { name: "Hisobingizga kiring" });
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await expect(dialog.getByLabel("Email manzil")).toBeVisible();
  await expect(dialog.getByLabel("Parol")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Hisob yaratish" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Parolni unutdingizmi?" })).toBeVisible();
});


test("AI login dialog is portaled above the page and is not clipped by the workspace frame", async ({ page }) => {
  await page.goto("/#ai-assistant");
  const dialog = page.getByRole("dialog", { name: "Hisobingizga kiring" });
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await expect(dialog.locator("xpath=ancestor::*[@class='home-ai-frame']")).toHaveCount(0);
  const backdrop = page.locator(".home-ai-modal-backdrop");
  const bounds = await backdrop.boundingBox();
  const viewport = page.viewportSize();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBe(0);
  expect(bounds.y).toBe(0);
  expect(bounds.width).toBe(viewport.width);
  expect(bounds.height).toBe(viewport.height);
});

test("homepage hero headline fits its copy column without clipping", async ({ page }) => {
  await page.goto("/");
  const secondLine = page.locator(".hero-title-line").nth(1);
  await expect(secondLine).toBeVisible();
  const dimensions = await secondLine.evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
});

test("procedural tree and visual atlas respond to user interaction", async ({ page }) => {
  await page.goto("/#algorithmic-tree");
  const tree = page.locator("#algorithmic-tree");
  await expect(tree).toBeVisible();
  await expect(tree.locator("canvas.living-tree-canvas")).toBeAttached();
  await expect(tree).toContainText("G‘oya ildiz otadi.");
  await expect(tree.getByRole("slider", { name: /O‘SISH DARAJASI/ })).toHaveValue("100");
  await tree.getByRole("button", { name: "SHABADA" }).click();
  await expect(tree.getByRole("button", { name: "SHABADA" })).toHaveAttribute("aria-pressed", "true");
  await tree.getByRole("button", { name: /YANGI URUG‘/ }).click();
  await expect(tree.locator(".living-tree-frame-bottom")).toContainText("Yangi algoritmik shakl");

  const atlas = page.locator("#living-atlas");
  await atlas.scrollIntoViewIfNeeded();
  await expect(atlas).toBeVisible();
  await expect(atlas.locator(".living-atlas-card")).toHaveCount(4);
  await expect(atlas.locator(".living-atlas-image")).toBeVisible();
  await expect(atlas.locator(".living-atlas-image")).toHaveAttribute("aria-label", /TALQERIN/);
  await expect(atlas.locator(".living-atlas-image")).toHaveCSS("background-image", /talqerin-visual-atlas\.webp/);
  await atlas.getByRole("tab", { name: /Ildizlarni bog‘laymiz/ }).click();
  await expect(atlas.getByRole("tab", { name: /Ildizlarni bog‘laymiz/ })).toHaveAttribute("aria-selected", "true");
  await expect(atlas.locator("#living-atlas-detail")).toContainText("TIZIM ARXITEKTURASI");
});


test("AI, Chip Lab and the algorithmic tree open as separate independent pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#ai-assistant")).toHaveCount(0);
  await expect(page.locator("#algorithmic-tree")).toHaveCount(0);
  await expect(page.getByTestId("chip-observatory")).toHaveCount(0);

  const nav = page.getByRole("navigation", { name: "Asosiy navigatsiya" });
  await expect(nav.locator(".nav-dropdown")).toHaveCount(5);
  const header = page.locator(".site-header");
  await expect(header).toHaveCSS("position", "sticky");
  await nav.locator(".nav-dropdown").nth(0).locator("summary").click();
  await expect(nav.locator("details[open]")).toHaveCount(1);
  await nav.locator(".nav-dropdown").nth(3).locator("summary").click();
  await expect(nav.locator("details[open]")).toHaveCount(1);
  await expect(nav.locator(".nav-dropdown").nth(3)).toHaveAttribute("open", "");
  await nav.locator(".nav-dropdown").nth(2).locator("summary").click();
  await nav.getByRole("link", { name: /Chip Lab/ }).click();
  await expect(page).toHaveURL(/#technology-observatory$/);
  await expect(page.getByTestId("chip-observatory")).toBeVisible();

  await nav.locator(".nav-dropdown").nth(2).locator("summary").click();
  await nav.getByRole("link", { name: /Algoritmik daraxt/ }).click();
  await expect(page).toHaveURL(/#algorithmic-tree$/);
  await expect(page.locator("#algorithmic-tree")).toBeVisible();
  await expect(page.locator("#living-atlas")).toBeVisible();

  await nav.locator(".nav-dropdown").nth(2).locator("summary").click();
  await nav.getByRole("link", { name: /AI yordamchi/ }).click();
  await expect(page).toHaveURL(/#ai-assistant$/);
  await expect(page.locator("#ai-assistant")).toBeVisible();
  await expect(page.locator("#ai-assistant")).toContainText("INTEGRATION PAUSED");
});


test("homepage lab portal cards open independent modules without embedding them in the hero", async ({ page }) => {
  await page.goto("/");
  const directory = page.locator(".lab-directory");
  await expect(directory).toBeVisible();
  await expect(directory.locator(".lab-portal-card")).toHaveCount(3);
  await expect(directory.locator("#lab-directory-title")).toContainText("O‘z sahifasida");
  const portalBottoms = directory.locator(".lab-portal-bottom");
  await expect(portalBottoms).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await expect(portalBottoms.nth(index)).toContainText("ALOHIDA SAHIFANI OCHISH");
  }

  const expected = [
    ["AI yordamchi", "#ai-assistant"],
    ["Chip Lab", "#technology-observatory"],
    ["Algoritmik daraxt", "#algorithmic-tree"]
  ];
  const cards = directory.locator(".lab-portal-card");
  for (const [index, [label, href]] of expected.entries()) {
    const card = cards.nth(index);
    await expect(card).toHaveAttribute("href", href);
    await expect(card.getByRole("heading", { name: label })).toBeVisible();
  }

  await expect(page.locator("#ai-assistant")).toHaveCount(0);
  await expect(page.locator("#technology-observatory")).toHaveCount(0);
  await expect(page.locator("#algorithmic-tree")).toHaveCount(0);

  for (const width of [320, 360, 390, 768, 900, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(directory).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, "lab portal overflow at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});
