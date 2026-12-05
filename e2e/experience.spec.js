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
    ["#lab", "zoom"],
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


test("homepage private workspace exposes account access and pauses model replies", async ({ page }) => {
  await page.goto("/");
  const workspace = page.locator("#ai-assistant");
  await expect(workspace).toBeVisible();
  await expect(workspace).toContainText("PRIVATE CONVERSATION CONSOLE");
  await expect(workspace).toContainText("INTEGRATION PAUSED");
  await expect(workspace).toContainText("Yozishmalaringiz tarixga saqlanadi");
  await expect(workspace.getByRole("button", { name: /HISOB YARATISH/ }).first()).toBeVisible();
  await expect(workspace.locator("#home-ai-input")).toBeDisabled();
  await workspace.getByRole("button", { name: /HISOB YARATISH/ }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Email manzil")).toBeVisible();
  await expect(dialog.getByLabel("Parol")).toBeVisible();
});
