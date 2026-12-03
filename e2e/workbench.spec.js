import JSZip from "jszip";
import { createHash } from "node:crypto";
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
  await expect.poll(() => page.evaluate(() => localStorage.getItem("talqerin-lab-history-v1:027"))).toContain("ZIP importdan oldingi lokal holat");
  const importHistory = await page.evaluate(() => JSON.parse(localStorage.getItem("talqerin-lab-history-v1:027") || "[]"));
  expect(Object.keys(importHistory[0].files)).toHaveLength(4);
  await expect(page.locator(".workbench-file")).toHaveCount(2);
  await page.getByRole("button", { name: "Run Preview" }).click();
  const preview = page.frameLocator('iframe[title="PROJECT 027 isolated preview"]');
  await expect(preview.locator("h1")).toHaveText("Authorized ZIP import PASS");
});


test("REA Evidence JSON import stores only sanitized observation metadata", async ({ page }) => {
  await page.goto("/#studio/001");
  await page.locator(".workbench-import-rights input").check();

  const capture = {
    operation: "inspect_web_page",
    evidence_id: "ev_" + "c".repeat(64),
    created_at: "2026-12-02T12:00:00Z",
    result: {
      target: { title: "Authorized test dashboard", url: "https://example.test/dashboard?private=token" },
      frames: [],
      dom: { nodes: [{ node_name: "BODY", node_value: "RAW DOM SECRET SHOULD NOT PERSIST" }] },
      accessibility: { total_nodes: 2, nodes: [] },
      scripts: { total: 1, items: [{ url: "https://example.test/app.js?key=secret", source: { status: "included", text: "RAW SCRIPT SHOULD NOT PERSIST" } }] },
      resources: [],
      network: { requests: [{ url: "https://example.test/api?private=1", body: "RAW NETWORK BODY SHOULD NOT PERSIST" }] },
      console: { events: [{ text_capture: { values: [{ text: "RAW CONSOLE SHOULD NOT PERSIST" }] } }] },
      workers: [],
      limitations: ["Passive capture is partial."]
    }
  };
  await page.locator(".workbench-rea-import-json input[type=file]").setInputFiles({
    name: "rea-evidence.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(capture))
  });

  await expect(page.locator(".workbench-rea-import-status")).toContainText("REA capture metadata import qilindi");
  await expect(page.locator(".cm-content").first()).toContainText("REA Evidence summary");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("talqerin-lab-v1:001"))).toContain("Authorized test dashboard");
  const serialized = await page.evaluate(() => localStorage.getItem("talqerin-lab-v1:001"));
  expect(serialized).toContain("Authorized test dashboard");
  expect(serialized).toContain("https://example.test/dashboard");
  expect(serialized).not.toContain("private=token");
  expect(serialized).not.toContain("RAW DOM SECRET");
  expect(serialized).not.toContain("RAW SCRIPT SHOULD NOT PERSIST");
  expect(serialized).not.toContain("RAW NETWORK BODY");
  expect(serialized).not.toContain("RAW CONSOLE");
});

test("REA script export ZIP imports verified source files without executing them in Preview", async ({ page }) => {
  await page.goto("/#studio/002");
  await page.locator(".workbench-import-rights input").check();

  const zip = new JSZip();
  const source = 'document.body.dataset.reaEvidenceExecuted = "yes";';
  const sha256 = createHash("sha256").update(source, "utf8").digest("hex");
  zip.file("manifest.json", JSON.stringify({
    version: "1",
    source_evidence_id: "ev_" + "d".repeat(64),
    scripts: [{
      relative_path: "example.test/assets/app.js",
      url: "https://example.test/assets/app.js?cache=secret",
      sha256,
      byte_count: Buffer.byteLength(source)
    }]
  }));
  zip.file("files/example.test/assets/app.js", source);

  await page.locator(".workbench-rea-import-zip input[type=file]").setInputFiles({
    name: "rea-export.zip",
    mimeType: "application/zip",
    buffer: await zip.generateAsync({ type: "nodebuffer" })
  });

  await expect(page.locator(".workbench-rea-import-status")).toContainText("1 ta source import qilindi");
  await expect(page.locator(".workbench-rea-import-status")).toContainText("1 ta source import qilindi");
  await expect(page.locator(".workbench-file")).toHaveCount(7);
  await expect(page.locator(".cm-content").first()).toContainText("reaEvidenceExecuted");

  await page.getByRole("button", { name: "Run Preview" }).click();
  const preview = page.frameLocator('iframe[title="PROJECT 002 isolated preview"]');
  await expect(preview.locator("body")).not.toHaveAttribute("data-rea-evidence-executed", "yes");
  await expect(preview.locator("h1")).toBeVisible();
});

test("REA source manifest traversal paths are rejected without changing the current workspace", async ({ page }) => {
  await page.goto("/#studio/003");
  await page.locator(".workbench-import-rights input").check();
  const zip = new JSZip();
  zip.file("manifest.json", JSON.stringify({
    scripts: [{ relative_path: "../outside.js", url: "https://example.test/outside.js" }]
  }));
  await page.locator(".workbench-rea-import-zip input[type=file]").setInputFiles({
    name: "unsafe-rea-export.zip",
    mimeType: "application/zip",
    buffer: await zip.generateAsync({ type: "nodebuffer" })
  });
  await expect(page.locator(".workbench-rea-import-status")).toContainText("Import qilish mumkin bo‘lgan");
  await expect(page.locator(".workbench-file")).toHaveCount(4);
});

test("Workbench rejects case-only file collisions and enforces editor size and preview boundaries", async ({ page }) => {
  await page.goto("/#studio/050");

  page.once("dialog", (dialog) => dialog.accept("APP.JS"));
  await page.getByRole("button", { name: "+ Fayl" }).click();
  await expect(page.locator(".workbench-status")).toContainText("Bu nomga o‘xshash fayl allaqachon bor");
  await expect(page.locator(".workbench-file")).toHaveCount(4);

  page.once("dialog", (dialog) => dialog.accept("module.mjs"));
  await page.getByRole("button", { name: "+ Fayl" }).click();
  await expect(page.locator(".workbench-file")).toHaveCount(5);

  const editor = page.locator(".cm-content").first();
  await editor.fill("x".repeat(14_100));
  await expect(page.locator(".workbench-status")).toContainText("Bitta fayl 14 KB limitidan oshmasligi kerak");

  await editor.fill("document.body.dataset.moduleRan = 'yes';");
  await page.getByRole("button", { name: "Run Preview" }).click();
  await expect(page.locator(".workbench-warning")).toContainText("module.mjs");
  const preview = page.frameLocator('iframe[title="PROJECT 050 isolated preview"]');
  await expect(preview.locator("body")).not.toHaveAttribute("data-module-ran", "yes");
});

test("ZIP import accepts an empty index.htm as the project entry point", async ({ page }) => {
  await page.goto("/#studio/027");
  await page.locator(".workbench-import-rights input").check();

  const zip = new JSZip();
  zip.file("index.htm", "");
  zip.file("app.js", "document.body.dataset.emptyEntry = 'ready';");
  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  await page.locator('.workbench-import-button input[type="file"]').setInputFiles({
    name: "alternate-entry.zip",
    mimeType: "application/zip",
    buffer
  });
  await expect(page.locator(".workbench-status")).toContainText("2 ta matnli fayl import qilindi");
  await page.getByRole("button", { name: "Run Preview" }).click();
  const preview = page.frameLocator('iframe[title="PROJECT 027 isolated preview"]');
  await expect(preview.locator("html")).toHaveAttribute("lang", "uz");
  await expect(preview.locator("body")).toHaveAttribute("data-empty-entry", "ready");
});

test("Workbench rejects ZIP entries whose original paths contain traversal", async ({ page }) => {
  await page.goto("/#studio/026");
  await page.locator(".workbench-import-rights input").check();
  const fileCountBefore = await page.locator(".workbench-file").count();

  const zip = new JSZip();
  zip.file("index.html", "<!doctype html><html><body>Safe</body></html>");
  zip.file("../escape.js", "document.body.dataset.escaped = 'yes';");
  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  await page.locator('.workbench-import-button input[type="file"]').setInputFiles({
    name: "unsafe-path.zip",
    mimeType: "application/zip",
    buffer
  });
  await expect(page.locator(".workbench-status")).toContainText("xavfli yoki o‘zgartirilgan fayl yo‘li");
  await expect(page.locator(".workbench-file")).toHaveCount(fileCountBefore);
});
