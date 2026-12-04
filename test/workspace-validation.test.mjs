import assert from "node:assert/strict";
import test from "node:test";
import {
  WORKSPACE_LIMITS,
  containsSensitiveMaterial,
  isSafeWorkspacePath,
  validateWorkspaceFiles
} from "../src/lib/workspaceValidation.js";

test("accepts a valid, bounded project workspace", () => {
  const result = validateWorkspaceFiles({
    "index.html": "<!doctype html><title>Test</title>",
    "styles.css": "body { color: #fff; }",
    "src/app.js": "console.log('ready');",
    "README.md": "# Local project"
  });
  assert.equal(result.ok, true);
  assert.equal(Object.keys(result.files).length, 4);
  assert.ok(result.totalBytes > 0);
});

test("validates file paths against traversal, hidden files and cross-platform hazards", () => {
  for (const path of [
    "../outside.js",
    "/absolute.js",
    "C:/outside.js",
    "folder\\outside.js",
    ".env",
    "config/.secret.js",
    "node_modules/pkg/index.js",
    "__proto__.js",
    "folder/constructor.js",
    "folder/NUL.txt",
    "folder/file?.js",
    "folder/trailing. "
  ]) {
    assert.equal(isSafeWorkspacePath(path), false, path + " must be rejected");
  }
  assert.equal(isSafeWorkspacePath("components/card.js"), true);
  assert.equal(isSafeWorkspacePath("REA-EVIDENCE.json"), true);
});

test("rejects missing entry point and malformed file collections", () => {
  assert.equal(validateWorkspaceFiles(null).ok, false);
  assert.equal(validateWorkspaceFiles([]).ok, false);
  assert.equal(validateWorkspaceFiles({ "README.md": "# Notes" }).ok, false);
  assert.equal(validateWorkspaceFiles({ "index.html": 42 }).ok, false);
  assert.equal(validateWorkspaceFiles({ "index.html": "<p>ok</p>", "../bad.js": "" }).ok, false);
});

test("accepts index.htm as an alternate entry point and preserves empty files", () => {
  const result = validateWorkspaceFiles({
    "index.htm": "",
    "app.js": ""
  });
  assert.equal(result.ok, true);
  assert.equal(Object.prototype.hasOwnProperty.call(result.files, "index.htm"), true);
  assert.equal(result.files["index.htm"], "");
  assert.equal(result.files["app.js"], "");
});

test("enforces the per-file and total UTF-8 byte limits", () => {
  const oversizedFile = validateWorkspaceFiles({
    "index.html": "a".repeat(WORKSPACE_LIMITS.maxImportedFileBytes + 1)
  }, { maxFileBytes: WORKSPACE_LIMITS.maxImportedFileBytes });
  assert.equal(oversizedFile.ok, false);
  assert.match(oversizedFile.error, /14 KB/);

  const perFile = 80_000;
  const oversizedProject = validateWorkspaceFiles({
    "index.html": "a".repeat(perFile),
    "large.css": "b".repeat(perFile),
    "large.js": "c".repeat(perFile),
    "notes.txt": "d".repeat(perFile)
  }, { maxFileBytes: perFile, maxProjectBytes: WORKSPACE_LIMITS.maxProjectBytes });
  assert.equal(oversizedProject.ok, false);
  assert.match(oversizedProject.error, /280 KB/);
});

test("rejects case-insensitive file collisions and excessive file count", () => {
  const collision = validateWorkspaceFiles({
    "index.html": "<p>one</p>",
    "INDEX.HTML": "<p>two</p>"
  });
  assert.equal(collision.ok, false);
  assert.match(collision.error, /registri bilan farqlanadigan/);

  const tooMany = { "index.html": "" };
  for (let i = 0; i < WORKSPACE_LIMITS.maxFiles; i += 1) {
    tooMany[`file-${i}.txt`] = "x";
  }
  assert.equal(validateWorkspaceFiles(tooMany).ok, false);
});

test("detects common API tokens and private keys without flagging ordinary code", () => {
  const examples = [
    "sk-" + "a".repeat(24),
    "ghp_" + "a".repeat(32),
    "github_pat_" + "a".repeat(30),
    "xoxb-" + "a".repeat(24),
    "AKIA1234567890ABCDEF",
    "AIza" + "a".repeat(30),
    "Authorization: Bearer " + "a".repeat(30),
    "-----BEGIN PRIVATE KEY-----"
  ];
  for (const value of examples) {
    assert.equal(containsSensitiveMaterial(value), true, "secret must be detected");
  }
  assert.equal(containsSensitiveMaterial("const greeting = 'hello';"), false);
  assert.equal(containsSensitiveMaterial(null), false);
});
