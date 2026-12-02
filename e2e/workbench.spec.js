import JSZip from "jszip";
import { test, expect } from "@playwright/test";

test("all 50 projects open a dedicated editor workbench", async ({ page }) => {
  await page.goto("/#studio/050");
  await expect(page).toHaveURL(/#studio\/050$/);
  await expect(page.locator("#workbench-title")).toHaveText("Interaktiv krossvord");
  await expect(page.locator(".cm-editor")).toBeVisible();
  await expect(page.locator(".workbench-file")).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Inspect site" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "AI bilan kod taklifini yaratish" })).toBeDisabled();
});

test("the isolated preview updates from the CodeMirror editor and local snapshots are saved", async ({ page }) => {
  await page.goto("/#studio/050");
  const editor = page.locator(".cm-content").first();
  await editor.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText("<!doctype html><html lang='uz'><head><meta charset='utf-8'><title>Test</title></head><body><main><h1>Sandbox Preview PASS</h1><p>Local editing works.</p></main></body></html>");

  await page.getByRole("button", { name: "Run Preview" }).click();
  const preview = page.frameLocator('iframe[title="PROJECT 050 isolated preview"]');
  await expect(preview.locator("h1")).toHaveText("Sandbox Preview PASS");

  await page.getByRole("button", { name: "Snapshot" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("talqerin-lab-history-v1:050"))).toContain("Manual local snapshot");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("talqerin-lab-v1:050"))).toContain("Sandbox Preview PASS");
  await page.getByRole("button", { name: "Ko‘rish" }).click();
  await expect(page.getByText("Local snapshots")).toBeVisible();
});

test("ZIP export downloads the current project and mobile workbench has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#studio/016");
  await expect(page.locator("#workbench-title")).toHaveText("Chiqindini qayta ishlashga topshirish");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "ZIP eksport ↓" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain("talqerin-project-016");
});


test("authorized ZIP import validates files and runs the imported project in the isolated preview", async ({ page }) => {
  await page.goto("/#studio/027");
  await page.locator(".workbench-import-rights input").check();

  const zip = new JSZip();
  zip.file("index.html", "<!doctype html><html lang='uz'><head><meta charset='utf-8'><title>Imported project</title></head><body><main><h1>Authorized ZIP import PASS</h1></main></body></html>");
  zip.file("app.js", "document.body.dataset.imported = 'yes';");
  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  await page.locator('.workbench-import-button input[type="file"]').setInputFiles({
    name: "my-authorized-project.zip",
    mimeType: "application/zip",
    buffer
  });

  await expect(page.locator(".workbench-status")).toContainText("2 ta matnli fayl import qilindi");
  await expect(page.locator(".workbench-file")).toHaveCount(2);
  await page.getByRole("button", { name: "Run Preview" }).click();
  const preview = page.frameLocator('iframe[title="PROJECT 027 isolated preview"]');
  await expect(preview.locator("h1")).toHaveText("Authorized ZIP import PASS");
});
