import { test, expect } from "@playwright/test";

async function waitForHero3D(page) {
  await expect(page.locator(".earth-control-dock")).toBeVisible({ timeout: 20_000 });
}

test("desktop landing page hydrates and renders the TALQERIN experience", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page).toHaveTitle(/TALQERIN/);
  await expect(page.locator(".hero-title")).toBeVisible();
  await expect(page.locator(".hero-description")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Asosiy navigatsiya" })).toBeVisible();
  const accountEntry = page.getByRole("link", { name: "Kirish" });
  await expect(accountEntry).toHaveAttribute("href", "#ai-assistant");
  await expect(page.locator(".hero-description")).toContainText("TALQERIN");
  await expect(page.locator(".hero-description")).toContainText("web-platformalar");
  await expect(page.locator(".hero-deliverables")).toContainText("AMALIY PILOTLAR");
  await expect(page.getByRole("link", { name: "Loyihani boshlash" })).toHaveAttribute("href", "#brief");
  await expect(page.getByRole("link", { name: "Ish namunalarini ko‘rish" })).toHaveAttribute("href", "#work");
  await expect(page.locator("#services .service-row")).toHaveCount(4);
  await expect(page.locator("#work .project-card")).toHaveCount(4);
  await expect(page.locator("#lab")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Move the variables/i })).toHaveCount(0);
  await waitForHero3D(page);

  await page.waitForFunction(() => {
    const scene = document.querySelector(".hero-scene");
    return Boolean(scene && (scene.dataset.renderer || scene.classList.contains("scene-webgl-unavailable")));
  }, null, { timeout: 20_000 });

  const scene = page.locator(".hero-scene");
  await expect(scene).toHaveAttribute("data-globe-scene", "minimal-earth");
  await expect(scene).toHaveAttribute("data-render-max-fps", /20|30/);
  await expect(scene).toHaveAttribute("data-earth-texture-status", /nasa-blue-marble|procedural-fallback/, { timeout: 20_000 });
  await expect(scene.locator(".earth-control-dock")).toBeVisible();
  await expect(scene.locator(".earth-hud, .earth-observatory-panel, .earth-panel-group, .hero-poster-fallback, .hero-math-fallback, .hero-math-network, .hero-equation-field")).toHaveCount(0);
  await expect(page.locator(".hero-art .art-label, .hero-art .art-cross")).toHaveCount(0);
  await expect(scene).toHaveCSS("border-width", "0px");
  await expect(scene).toHaveCSS("border-style", "none");
  await expect(page.locator(".hero-art")).toHaveCSS("box-shadow", "none");

  expect(pageErrors).toEqual([]);
});

test("header entry opens the existing secure sign-in and registration flow", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Kirish" }).click();
  await expect(page).toHaveURL(/#ai-assistant$/);
  const dialog = page.getByRole("dialog", { name: "Hisobingizga kiring" });
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await expect(dialog.getByLabel("Email manzil")).toBeVisible();
  await expect(dialog.getByLabel("Parol")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Hisob yaratish" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Parolni unutdingizmi?" })).toBeVisible();
  await dialog.getByRole("button", { name: "Hisob yaratish" }).click();
  await expect(page.getByRole("dialog", { name: "Yangi hisob yarating" })).toBeVisible();
});

test("keyboard users can skip to the main content", async ({ page }) => {
  await page.goto("/");
  const originalUrl = page.url();
  await page.keyboard.press("Tab");
  const skipLink = page.locator(".skip-link");
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main-content")).toBeFocused();
  await expect(page).toHaveURL(originalUrl);
});

test("portfolio filters separate TALQERIN projects from global references and opens project evidence", async ({ page }) => {
  await page.goto("/#work");
  const section = page.locator("#work");
  await section.getByRole("button", { name: "Bizning loyihalar" }).click();
  await expect(section.locator(".project-card")).toHaveCount(2);
  await expect(section.locator('[data-project-id="parkent-emarket"]')).toBeVisible();
  await expect(section.locator('[data-project-id="yoshlar-ishi"]')).toBeVisible();

  await section.locator('[data-project-id="parkent-emarket"] .project-open').click();
  const dialog = page.locator(".project-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Parkent E‑Market" })).toBeVisible();
  await expect(dialog).toContainText("Parkent hududi uchun qishloq xo‘jaligi mahsulotlarini");
  await expect(dialog).toContainText("SOURCE REPOSITORY / DEVELOPMENT");
  await expect(dialog.getByRole("link", { name: /KOD BAZASINI OCHISH/ })).toHaveAttribute(
    "href",
    "https://github.com/javohirbek12122-svg/uzbekistan-strategyhu"
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();

  await section.getByRole("button", { name: "Global platformalar" }).click();
  await expect(section.locator(".project-card")).toHaveCount(2);
  await expect(section.locator('[data-project-id="github"]')).toBeVisible();
  await expect(section.locator('[data-project-id="notion"]')).toBeVisible();
});

test("brief builder carries the selected service into the contact form", async ({ page }) => {
  await page.goto("/#brief");
  await page.getByRole("button", { name: /Motion systems/ }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();

  await page.getByRole("button", { name: /Mavjud platformani takomillashtirish/ }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();

  await page.locator(".scope-option").filter({ hasText: "3D / motion" }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();

  await page.getByRole("button", { name: /3\+ oy/ }).click();
  await page.getByRole("button", { name: /BRIEF’NI KO‘RISH/ }).click();
  await expect(page.getByTestId("brief-result")).toContainText("Motion systems");
  await expect(page.getByTestId("brief-result")).toContainText("3+ oy");

  await page.getByRole("button", { name: "Formaga qo‘shish" }).click();
  await expect(page.locator('select[name="project"]')).toHaveValue("Motion systems");
  await expect(page.locator('textarea[name="message"]')).toHaveValue(/TALQERIN — LOYIHA BRIEFI/);
  await expect(page.locator('textarea[name="message"]')).toHaveValue(/3D \/ motion/);
});

test("the removed variables playground does not appear in the homepage", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#lab")).toHaveCount(0);
  await expect(page.locator(".playground-grid, .playground-stage, .playground-controls")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Move the variables/i })).toHaveCount(0);
});

test("service details and FAQ answers expand on demand", async ({ page }) => {
  await page.goto("/");
  const service = page.locator(".service-row").first();
  await service.locator("summary").click();
  await expect(service).toHaveAttribute("open", "");
  await expect(service).toContainText("Art direction");

  const faq = page.locator(".faq-item").nth(1);
  await faq.locator("summary").click();
  await expect(faq).toHaveAttribute("open", "");
  await expect(faq).toContainText("Brief-konstruktor");
});

test("mobile hero shows only the Earth globe and its compact map controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const scene = page.locator(".hero-scene");
  await expect(scene).toBeVisible();
  await waitForHero3D(page);
  await expect(scene).toHaveAttribute("data-globe-scene", "minimal-earth");
  await expect(scene).toHaveAttribute("data-earth-texture-status", /nasa-blue-marble|procedural-fallback/, { timeout: 20_000 });
  await expect(scene.locator(".earth-control-dock")).toBeVisible();
  await expect(scene.locator(".earth-hud, .hero-poster-fallback, .hero-math-network, .hero-equation-field")).toHaveCount(0);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test("navigation flag opens random Uzbekistan facts with a verified external source", async ({ page }) => {
  await page.goto("/");
  const flagButton = page.getByRole("button", { name: "O‘zbekiston haqida tasodifiy ma’lumot" }).first();
  await expect(flagButton).toBeVisible();
  await flagButton.click();

  const dialog = page.getByRole("dialog", { name: "O‘zbekiston haqida ma’lumot" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#uz-fact-title")).not.toBeEmpty();
  const firstFact = await dialog.locator("#uz-fact-title").textContent();
  const source = dialog.getByRole("link", { name: /UNESCO|Hukumat portali|Doimiy vakolatxonasi|statistika qo‘mitasi/i });
  await expect(source).toHaveAttribute("target", "_blank");
  await expect(source).toHaveAttribute("rel", /noopener/);

  await dialog.getByRole("button", { name: /KEYINGI FAKT/ }).click();
  await expect(dialog.locator("#uz-fact-title")).not.toHaveText(firstFact);
  await dialog.getByRole("link", { name: /TALQERIN/ }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/#(studio|services|process|projects|work|lab)$/);
});

test("the minimal Earth keeps NASA imagery, rotation and Google Maps controls", async ({ page }) => {
  await page.goto("/");
  const scene = page.locator(".hero-scene");
  await waitForHero3D(page);

  const mode = scene.getByRole("button", { name: /NASA MODIS kunlik tasviri/ });
  await expect(mode).toBeVisible();
  await mode.click();
  await expect(mode).toHaveAttribute("aria-pressed", "true");

  const rotate = scene.getByRole("button", { name: "Avtomatik aylanish" });
  await expect(rotate).toHaveAttribute("aria-pressed", "true");
  await rotate.click();
  await expect(rotate).toHaveAttribute("aria-pressed", "false");

  const mapsUrl = await scene.locator(".earth-map-link").getAttribute("href");
  expect(mapsUrl).toContain("maps/dir/");
  expect(mapsUrl).toContain("destination=");
});


test("Media, Articles and Library paginate 100 curated resources and preserve working filters", async ({ page }) => {
  await page.goto("/#media");
  await expect(page.locator('[data-space="media"]')).toBeVisible();
  await expect(page).toHaveTitle(/TALQERIN Media/);
  await expect(page.locator("#media-title")).toContainText("Tasvir. Ovoz.");
  await expect(page.locator(".space-media-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 100");

  await page.getByRole("button", { name: /Yana 12 ta ko‘rsatish/ }).click();
  await expect(page.locator(".space-media-card")).toHaveCount(24);

  await page.getByRole("button", { name: "Video", exact: true }).click();
  await expect(page.locator(".space-media-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 40");
  await page.getByRole("button", { name: "Audio", exact: true }).click();
  await expect(page.locator(".space-media-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 25");
  await page.getByRole("button", { name: "Vizual", exact: true }).click();
  await expect(page.locator(".space-media-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 35");
  await page.getByRole("button", { name: "Barchasi", exact: true }).click();

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(3).locator("summary").click();
  await page.locator('.nav-dropdown-panel a[href="#articles"]').click();
  await expect(page).toHaveURL(/#articles$/);
  await expect(page).toHaveTitle(/TALQERIN Maqolalar/);
  await expect(page.locator('[data-space="articles"]')).toBeVisible();
  await expect(page.locator("#articles-title")).toContainText("Mustaqil qarash");
  await expect(page.locator(".space-article-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 100");
  await page.getByRole("button", { name: "Texnologiya", exact: true }).click();
  await expect(page.locator(".space-article-card")).toHaveCount(12);
  await expect(page.locator(".space-results-count")).toContainText("12 / 30");
  await page.getByRole("button", { name: "Barchasi", exact: true }).click();
  await expect(page.locator(".space-article-card").first()).toContainText("TALQERIN / Tahliliy qayd");
  await expect(page.locator(".space-article-card").first().getByRole("link", { name: /Asl manbani o‘qish/ })).toHaveAttribute("target", "_blank");

  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(3).locator("summary").click();
  await page.locator('.nav-dropdown-panel a[href="#library"]').click();
  await expect(page).toHaveURL(/#library$/);
  await expect(page).toHaveTitle(/TALQERIN Kutubxona/);
  await expect(page.locator('[data-space="library"]')).toBeVisible();
  await expect(page.locator("#library-title")).toContainText("Tartibli fond");
  await expect(page.locator(".space-library-card")).toHaveCount(12);
  await page.getByRole("button", { name: "AI va ML", exact: true }).click();
  await expect(page.locator(".space-library-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Barchasi", exact: true }).click();
  await page.getByPlaceholder("Kitob, qo‘llanma, nashriyot yoki mavzuni qidiring...").fill("Supabase");
  await expect(page.locator(".space-library-card")).toHaveCount(1);
  await expect(page.locator(".space-library-card").first()).toContainText("React");
  await expect(page.locator(".space-library-card").first().getByRole("link", { name: /asl resursni yangi oynada ochish/i })).toHaveAttribute("target", "_blank");
});

test("tablet header switches to the compact menu before navigation becomes crowded", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 960 });
  await page.goto("/");
  const menu = page.locator(".menu-toggle");
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Asosiy navigatsiya" }).locator(".nav-dropdown").nth(3).locator("summary").click();
  await page.locator('.main-nav a[href="#media"]').click();
  await expect(page).toHaveURL(/#media$/);
  await expect(page.locator('[data-space="media"]')).toBeVisible();
  await expect(page).toHaveTitle(/TALQERIN Media/);

  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test("ProofLab runs a reproducible two-group experiment and saves a local report", async ({ page }) => {
  await page.goto("/#prooflab");
  await expect(page.locator('[data-space="prooflab"]')).toBeVisible();
  await expect(page.locator("#prooflab-title")).toContainText("G‘oyani sinang.");

  await page.getByRole("button", { name: /Namunaviy tajribani yuklash/ }).click();
  await expect(page.getByRole("status")).toContainText("Bular real o‘lchov emas");
  await page.getByRole("button", { name: /Tajriba natijasini hisoblash/ }).click();

  const results = page.locator("#prooflab-results");
  await expect(results).toBeVisible();
  await expect(results).toContainText("Ikki tomonlama p-qiymat");
  await expect(results).toContainText("95% BOOTSTRAP ORALIG‘I");
  await expect(results).toContainText("BARCHA AJRATISHLAR HISOBLANDI");

  await page.getByRole("button", { name: /Brauzerda saqlash/ }).click();
  await expect(page.getByRole("status")).toContainText("brauzer xotirasiga saqlandi");
  await page.getByRole("button", { name: /Tarixni ko‘rish/ }).click();
  await expect(page.locator(".prooflab-history-item")).toHaveCount(1);
  await expect(page.locator(".prooflab-history-item")).toContainText("Kesh optimizatsiyasi");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /JSON hisobotni eksport qilish/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/talqerin-prooflab-.*\.json/);
});

test("ProofLab rejects invalid observations rather than returning a result", async ({ page }) => {
  await page.goto("/#prooflab");
  await page.getByRole("button", { name: /Namunaviy tajribani yuklash/ }).click();
  await page.locator("#prooflab-sample-a").fill("2.1, invalid, 3.2");
  await page.getByRole("button", { name: /Tajriba natijasini hisoblash/ }).click();
  await expect(page.getByRole("alert")).toContainText("son emas");
  await expect(page.locator("#prooflab-results")).toHaveCount(0);
});
