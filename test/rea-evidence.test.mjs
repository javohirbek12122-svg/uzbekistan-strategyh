import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import { webcrypto } from "node:crypto";
import {
  importReaScriptExportZip,
  normalizeReaScriptManifest,
  safeReaRelativePath,
  summarizeReaCapture
} from "../src/reaEvidence.js";

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const evidenceId = "ev_" + "a".repeat(64);

test("summarizes an inspect_web_page Evidence capture without retaining raw values", () => {
  const capture = {
    operation: "inspect_web_page",
    evidence_id: evidenceId,
    created_at: "2026-12-02T12:00:00Z",
    result: {
      browser: { product: "Chrome/131", protocol_version: "1.3", revision: "abc", user_agent: "UA", js_version: "V8" },
      target: { title: "Example dashboard", url: "https://example.com/dashboard?token=do-not-store#private", type: "page", origin: "https://example.com" },
      frames: [{ frame_id: "frame-1", parent_frame_id: null, url: "https://example.com/dashboard", origin: "https://example.com" }],
      dom: { nodes: [{ node_name: "HTML", node_value: "do not store this body" }, { node_name: "BODY" }] },
      accessibility: { total_nodes: 4, nodes: [] },
      scripts: {
        total: 1,
        items: [{
          url: "https://example.com/assets/app.js?cache=secret",
          source: { status: "included", text: "do not store script contents", retained_bytes: 4096 }
        }]
      },
      resources: [{ url: "https://example.com/assets/app.css", type: "Stylesheet", mime_type: "text/css" }],
      network: { requests: [{ url: "https://example.com/api/private?token=secret" }] },
      console: { events: [{ text_capture: { values: [{ text: "private console data" }] } }] },
      workers: [],
      limitations: ["Passive browser capture is not complete source code."]
    }
  };
  const result = summarizeReaCapture(JSON.stringify(capture));
  assert.equal(result.summary.operation, "inspect_web_page");
  assert.equal(result.summary.evidenceId, evidenceId);
  assert.equal(result.summary.target.title, "Example dashboard");
  assert.equal(result.summary.target.url, "https://example.com/dashboard");
  assert.equal(result.summary.counts.scripts, 1);
  assert.equal(result.summary.counts.networkRequests, 1);
  assert.equal(result.summary.counts.consoleEvents, 1);
  assert.equal(result.summary.scriptReferences[0].url, "https://example.com/assets/app.js");
  assert.equal(result.summary.scriptReferences[0].sourceStatus, "included");
  assert.match(result.markdown, /Passive browser capture/);
  assert.doesNotMatch(result.json, /do-not-store|private console data|do not store script contents|token=secret/);
});

test("reads the official REA Evidence envelope with normalized_result", () => {
  const evidence = {
    evidence_id: evidenceId,
    operation: "inspect_web_page",
    limitations: ["Coverage is attach-limited."],
    normalized_result: {
      target: { title: "REA Evidence envelope", url: "https://owned.example/app?private=yes" },
      frames: [],
      dom: { nodes: [{ node_name: "BODY", node_value: "must not persist" }] },
      accessibility: { total_nodes: 7, nodes: [] },
      scripts: { total: 2, items: [{ url: "https://owned.example/app.mjs?token=secret", source: { status: "included", text: "not persisted" } }] },
      resources: [],
      network: { requests: [] },
      console: { events: [] },
      workers: []
    },
    raw_result: { secret_value: "never persist raw_result" }
  };
  const result = summarizeReaCapture(JSON.stringify(evidence));
  assert.equal(result.summary.operation, "inspect_web_page");
  assert.equal(result.summary.evidenceId, evidenceId);
  assert.equal(result.summary.target.url, "https://owned.example/app");
  assert.equal(result.summary.counts.accessibilityNodes, 7);
  assert.match(result.json, /Coverage is attach-limited/);
  assert.doesNotMatch(result.json, /never persist raw_result|not persisted|token=secret/);
});

test("summarizes a browser scenario capture without copying event payloads", () => {
  const capture = {
    operation: "capture_browser_scenario",
    evidence_id: evidenceId,
    result: {
      target_url: "https://example.org/app",
      steps: [{ action: "click", screenshot: "secret-base64" }, { action: "navigate", url: "https://example.org/next" }],
      limitations: ["Some steps could not be observed."]
    }
  };
  const result = summarizeReaCapture(JSON.stringify(capture));
  assert.equal(result.summary.operation, "capture_browser_scenario");
  assert.equal(result.summary.target.url, "https://example.org/app");
  assert.equal(result.summary.counts.scenarioSteps, 2);
  assert.doesNotMatch(result.json, /secret-base64/);
});

test("rejects malformed or unrelated JSON rather than storing arbitrary input", () => {
  assert.throws(() => summarizeReaCapture("{"), /JSON formati noto‘g‘ri/);
  assert.throws(() => summarizeReaCapture(JSON.stringify({ operation: "unknown", data: {} })), /REA Evidence tanilmadi/);
  assert.throws(() => summarizeReaCapture("x".repeat(1_500_001)), /1.5 MB/);
});

test("validates script paths against traversal, hidden and encoded segments", () => {
  assert.equal(safeReaRelativePath("example.com/assets/app.js"), true);
  assert.equal(safeReaRelativePath("example.com/chunks/app.mjs"), true);
  assert.equal(safeReaRelativePath("../outside.js"), false);
  assert.equal(safeReaRelativePath("example.com/%2e%2e/secret.js"), false);
  assert.equal(safeReaRelativePath("example.com/.env"), false);
  assert.equal(safeReaRelativePath("C:/outside.js"), false);
  assert.equal(safeReaRelativePath("example.com/node_modules/app.js"), false);
  assert.equal(safeReaRelativePath("example.com/app.exe"), false);
  assert.equal(safeReaRelativePath("example.com/bad:name.js"), false);
  assert.equal(safeReaRelativePath("example.com/CON.txt"), false);
  assert.equal(safeReaRelativePath("example.com/__proto__.js"), false);
  assert.equal(safeReaRelativePath("example.com/%2e%2e/escape.js"), false);
});

test("normalizes a REA script export manifest and leaves unsafe paths unavailable", () => {
  const manifest = normalizeReaScriptManifest({
    version: "1",
    source_evidence_id: evidenceId,
    scripts: [
      { relative_path: "example.com/assets/app.js", url: "https://example.com/assets/app.js?x=1", sha256: "b".repeat(64), byte_count: 2048, layout: "canonical" },
      { relative_path: "../outside.js", url: "https://example.com/outside.js" }
    ]
  });
  assert.equal(manifest.total, 2);
  assert.equal(manifest.sourceEvidenceId, evidenceId);
  assert.equal(manifest.scripts[0].safe, true);
  assert.equal(manifest.scripts[0].url, "https://example.com/assets/app.js");
  assert.equal(manifest.scripts[0].bytes, 2048);
  assert.equal(manifest.scripts[1].safe, false);
  assert.throws(() => normalizeReaScriptManifest({ scripts: "not-an-array" }), /scripts ro‘yxati topilmadi/);
});


test("imports a REA manifest ZIP into non-executable evidence files only", async () => {
  const zip = new JSZip();
  const source = 'document.body.dataset.reaEvidenceExecuted = "yes";';
  const sourceBytes = new TextEncoder().encode(source);
  const digest = await crypto.subtle.digest("SHA-256", sourceBytes);
  const sha256 = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  zip.file("manifest.json", JSON.stringify({
    version: "1",
    source_evidence_id: evidenceId,
    scripts: [{
      source: { kind: "page-script", script_key: "scr_" + "a".repeat(64), frame_id: null, is_module: false, language: "javascript", source_map_url: null },
      url: "https://example.test/assets/app.js?token=private",
      content: {
        state: "exported",
        relative_path: "example.test/assets/app.js",
        layout: "url-path",
        layout_reason: null,
        sha256,
        bytes: sourceBytes.length,
        media_type: "text/javascript",
        redacted: false,
        representation: "debugger-source-utf8"
      }
    }]
  }));
  zip.file("files/example.test/assets/app.js", source);
  const blob = new Blob([await zip.generateAsync({ type: "uint8array" })]);
  const result = await importReaScriptExportZip(blob, {
    "index.html": "<!doctype html><html><body><h1>Starter</h1></body></html>",
    "styles.css": "body{color:green}",
    "app.js": "console.log('starter')",
    "README.md": "# Starter"
  });
  assert.equal(result.importedScripts.length, 1);
  assert.equal(result.files["rea-evidence/example.test/assets/app.js"], source);
  assert.ok(result.files["index.html"].includes("Starter"));
  assert.ok(result.files["REA-EVIDENCE.json"].includes(evidenceId));
  assert.ok(!result.files["REA-EVIDENCE.json"].includes("token=private"));
  assert.ok(!result.files["REA-EVIDENCE.json"].includes(source));
  assert.ok(result.files["REA-EVIDENCE.md"].includes("rea-evidence/example.test/assets/app.js"));
});

test("rejects REA ZIP when the manifest path contains traversal", async () => {
  const zip = new JSZip();
  zip.file("manifest.json", JSON.stringify({
    scripts: [{ relative_path: "../escape.js", url: "https://example.test/escape.js" }]
  }));
  const blob = new Blob([await zip.generateAsync({ type: "uint8array" })]);
  await assert.rejects(importReaScriptExportZip(blob, { "index.html": "<p>ok</p>" }), /Import qilish mumkin bo‘lgan/);
});

test("rejects case-colliding ZIP archive paths before importing scripts", async () => {
  const zip = new JSZip();
  const manifest = {
    scripts: [
      { relative_path: "example.test/app.js", url: "https://example.test/app.js" },
      { relative_path: "example.test/APP.JS", url: "https://example.test/APP.JS" }
    ]
  };
  zip.file("manifest.json", JSON.stringify(manifest));
  zip.file("files/example.test/app.js", "const value = 1;");
  zip.file("files/example.test/APP.JS", "const value = 2;");
  const blob = new Blob([await zip.generateAsync({ type: "uint8array" })]);
  await assert.rejects(
    importReaScriptExportZip(blob, { "index.html": "<p>ok</p>" }),
    /takroriy yoki registri bilan farqlanadigan/
  );
});
