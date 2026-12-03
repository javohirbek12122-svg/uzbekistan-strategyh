import assert from "node:assert/strict";
import test from "node:test";
import { buildWorkspacePreview } from "../src/lib/workspacePreview.js";

test("builds a functional isolated HTML preview with local CSS and classic JavaScript", () => {
  const result = buildWorkspacePreview({
    "index.html": "<!doctype html><html><head><title>Workspace</title></head><body><h1>Preview ready</h1></body></html>",
    "styles.css": "h1 { color: lime; }",
    "app.js": "document.body.dataset.ready = 'yes';"
  });
  assert.match(result.document, /Preview ready/);
  assert.match(result.document, /h1 \\{ color: lime; \\}/);
  assert.match(result.document, /document\\.body\\.dataset\\.ready/);
  assert.match(result.document, /default-src 'none'/);
  assert.match(result.document, /connect-src 'none'/);
  assert.deepEqual(result.unsupportedFiles, []);
});

test("uses a valid blank HTML shell for an empty but present entry point", () => {
  const result = buildWorkspacePreview({ "index.html": "" });
  assert.match(result.document, /<html lang='uz'>/);
  assert.match(result.document, /<body>/);
  assert.doesNotMatch(result.document, /TALQERIN preview/);
});

test("does not execute unsupported module, JSX, TypeScript or REA evidence files", () => {
  const result = buildWorkspacePreview({
    "index.html": "<!doctype html><html><head></head><body></body></html>",
    "app.js": "document.body.dataset.safe = 'yes';",
    "module.mjs": "document.body.dataset.mjs = 'no';",
    "component.jsx": "document.body.dataset.jsx = 'no';",
    "types.ts": "document.body.dataset.ts = 'no';",
    "source.tsx": "document.body.dataset.tsx = 'no';",
    "rea-evidence/capture.js": "document.body.dataset.evidence = 'no';"
  });
  assert.match(result.document, /dataset.safe/);
  for (const marker of ["dataset.mjs", "dataset.jsx", "dataset.tsx", "dataset.evidence"]) {
    assert.doesNotMatch(result.document, new RegExp(marker));
  }
  assert.deepEqual(result.unsupportedFiles.sort(), ["component.jsx", "module.mjs", "source.tsx", "types.ts"]);
});

test("rejects browser module syntax from the classic script bundle", () => {
  const result = buildWorkspacePreview({
    "index.html": "<html><head></head><body></body></html>",
    "app.js": "import { useState } from 'react'; export const value = 1;"
  });
  assert.doesNotMatch(result.document, /from 'react'/);
  assert.deepEqual(result.unsupportedFiles, ["app.js"]);
});

test("removes remote script, stylesheet, iframe and refresh directives", () => {
  const result = buildWorkspacePreview({
    "index.html": "<html><head><base href='https://evil.example/'><meta http-equiv='refresh' content='0;url=https://evil.example'><meta http-equiv='Content-Security-Policy' content='default-src *'><link rel='stylesheet' href='https://evil.example/x.css'><script src='https://evil.example/x.js'></script></head><body><iframe src='https://evil.example'></iframe><h1>Local</h1></body></html>"
  });
  assert.doesNotMatch(result.document, /evil\\.example/);
  assert.match(result.document, /Local/);
  assert.match(result.document, /default-src 'none'/);
});
