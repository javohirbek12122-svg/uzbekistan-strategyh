import { test, expect } from "@playwright/test";

test("the home page explains TALQERIN's mission and three-pillar model", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero-kicker")).toContainText("MUSTAQIL RAQAMLI INNOVATSIYA STUDIYASI");
  await expect(page.locator(".hero-title")).toContainText("MUAMMODAN");
  await expect(page.locator(".hero-title")).toContainText("YECHIMGACHA");
  await expect(page.locator(".hero-description")).toContainText("TALQERIN — ta’lim, yoshlar, biznes va tashkilotlar");
  await expect(page.locator(".hero-description")).toContainText("web-platformalar");
  await expect(page.locator(".hero-audience")).toContainText("Ta’lim va yoshlar");
  await expect(page.locator(".hero-audience")).toContainText("Biznes va startaplar");
  await expect(page.getByRole("link", { name: "Loyihani boshlash" })).toHaveAttribute("href", "#brief");
  await expect(page.getByRole("link", { name: "Ish namunalarini ko‘rish" })).toHaveAttribute("href", "#work");

  const strategy = page.locator("#strategy");
  await expect(strategy).toBeVisible();
  await expect(strategy.locator(".strategy-pillar")).toHaveCount(3);
  await expect(strategy).toContainText("STUDIO");
  await expect(strategy).toContainText("LAB");
  await expect(strategy).toContainText("PRODUCTS");
  await expect(strategy).toContainText("PILOT-LED");

  const serviceRows = page.locator("#services .service-row");
  await expect(serviceRows).toHaveCount(4);
  const firstService = serviceRows.first();
  const serviceStyle = await firstService.evaluate((element) => ({
    radius: getComputedStyle(element).borderRadius,
    gridColumns: getComputedStyle(element.parentElement).gridTemplateColumns
  }));
  expect(parseFloat(serviceStyle.radius)).toBeGreaterThanOrEqual(12);
  expect(serviceStyle.gridColumns.split(" ").length).toBe(2);
  await firstService.locator("summary").click();
  await expect(firstService).toHaveAttribute("open", "");
  await expect(firstService.locator(".service-detail")).toContainText("POSSIBLE BUILDING BLOCKS");
  await firstService.locator("summary").click();
  await expect(firstService).not.toHaveAttribute("open", "");

  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect(page.locator("#projects")).toContainText("REFERENCE, NOT AFFILIATION");
  await expect(page.locator("#faq")).toContainText("Yo‘q. Konsept va tadqiqot ishlari alohida belgilangan.");
});

test("the hybrid strategy section stacks cleanly on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#strategy");
  await expect(page.locator("#strategy .strategy-pillar")).toHaveCount(3);
  const serviceGrid = page.locator("#services .service-list");
  const mobileColumns = await serviceGrid.evaluate((element) => getComputedStyle(element).gridTemplateColumns);
  expect(mobileColumns.split(" ").length).toBe(1);
  await expect(page.locator("#services .service-row")).toHaveCount(4);
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});


test("portfolio projects show verified source status and the public evidence framework", async ({ page }) => {
  await page.goto("/#work");
  const work = page.locator("#work");
  await expect(work.locator("[data-testid='project-stage']")).toHaveCount(4);
  await work.locator('[data-project-id="yoshlar-ishi"] .project-open').click();
  const dialog = page.locator(".project-dialog");
  await expect(dialog.getByRole("heading", { name: "Yoshlar-Ishi" })).toBeVisible();
  await expect(dialog).toContainText("PROJECT STATUS");
  await expect(dialog).toContainText("SOURCE REPOSITORY / DEVELOPMENT");
  await expect(dialog).toContainText("Platforma davlat organi emas");
  await page.keyboard.press("Escape");

  const evidence = page.locator("#evidence");
  await expect(evidence).toBeVisible();
  await expect(evidence.locator(".evidence-card")).toHaveCount(4);
  await expect(evidence).toContainText("2 own projects + 2 global references");
  await expect(evidence).toContainText("Konsept, prototip, pilot va production bir xil narsa emas");
});

test("discovery and pilot sprint generates a problem-validation brief", async ({ page }) => {
  await page.goto("/#brief");
  await page.getByRole("button", { name: /Discovery \/ Pilot Sprint/ }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();

  await page.getByRole("button", { name: /Muammo va yechim g‘oyasini tekshirish/ }).click();
  const briefStep = page.getByTestId("brief-step");
  await briefStep.getByLabel("MUAMMO / NIMA HAL QILINADI?").fill("Talabalar imkoniyat va amaliyot e’lonlarini bir joydan topa olmayapti.");
  await briefStep.getByLabel("MAQSADLI FOYDALANUVCHI").fill("Texnikum va universitet talabalari");
  await briefStep.getByLabel("MUVAFFAQIYAT MEZONI").fill("Foydalanuvchi kerakli imkoniyatni 3 daqiqadan kam vaqtda topsin.");
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();

  await page.locator(".scope-option").filter({ hasText: "Muammo va foydalanuvchi tadqiqoti" }).click();
  await page.locator(".scope-option").filter({ hasText: "MVP / muvaffaqiyat mezonlari" }).click();
  await page.getByRole("button", { name: /KEYINGI QADAM/ }).click();
  await page.getByRole("button", { name: /Muddat moslashuvchan/ }).click();
  await page.getByRole("button", { name: /BRIEF’NI KO‘RISH/ }).click();

  const result = page.getByTestId("brief-result");
  await expect(result).toContainText("Muammo, foydalanuvchi va tekshiriladigan taxminlar xaritasi");
  await expect(result).toContainText("Foydalanuvchi ssenariylari va MVP muvaffaqiyat mezonlari");
  await expect(result).toContainText("davom etish, o‘zgartirish yoki to‘xtatish");
  await expect(result).toContainText("Talabalar imkoniyat va amaliyot e’lonlarini bir joydan topa olmayapti.");
  await expect(result).toContainText("Texnikum va universitet talabalari");
  await expect(result).toContainText("Foydalanuvchi kerakli imkoniyatni 3 daqiqadan kam vaqtda topsin.");
  await page.getByRole("button", { name: "Formaga qo‘shish" }).click();
  await expect(page.locator('select[name="project"]')).toHaveValue("Discovery / Pilot Sprint");
});


test("pilot workspace captures a local charter, computes readiness, and exports Markdown", async ({ page }) => {
  await page.goto("/#pilot-workspace");
  const workspace = page.getByTestId("pilot-workspace");
  await expect(workspace).toBeVisible();
  await expect(workspace.getByTestId("pilot-readiness-count")).toHaveText("0/7");
  await expect(workspace.getByTestId("pilot-readiness-status")).toContainText("DRAFT");

  await workspace.locator('[name="title"]').fill("Student opportunity discovery");
  await workspace.locator('[name="problem"]').fill("Students cannot reliably find current internship and learning opportunities in one place.");
  await workspace.locator('[name="audience"]').fill("Technical college students");
  await workspace.locator('[name="evidence"]').fill("Six discovery interviews and three observed search attempts show repeated fragmentation.");
  await workspace.locator('[name="experiment"]').fill("Test a clickable searchable directory with five students completing one real opportunity search.");
  await workspace.locator('[name="successMetric"]').fill("Task completion time; baseline 8 minutes; target under 3 minutes; moderated test over two weeks.");
  await workspace.locator('[name="owner"]').fill("Pilot coordinator");
  await workspace.locator('[name="permissionConfirmed"]').check();

  await expect(workspace.getByTestId("pilot-readiness-count")).toHaveText("7/7");
  await expect(workspace.getByTestId("pilot-readiness-status")).toContainText("MUHOKAMA UCHUN TAYYOR");
  await expect(workspace).toContainText("7/7 — ichki muhokamaga tayyorlik xolos");

  const downloadPromise = page.waitForEvent("download");
  await workspace.getByRole("button", { name: /Markdown rejasini yuklab olish/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("talqerin-pilot-charter.md");
});

test("pilot workspace explains its local-only boundary and fits mobile width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#pilot-workspace");
  await expect(page.locator(".pilot-privacy-note")).toContainText("serverga yoki Supabase’ga yubormaydi");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});
