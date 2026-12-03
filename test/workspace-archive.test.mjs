import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import { readZipEntryBytes, readZipEntryText } from "../src/lib/workspaceArchive.js";

async function loadZip(files) {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(files)) zip.file(path, content);
  const bytes = await zip.generateAsync({ type: "uint8array" });
  return JSZip.loadAsync(bytes);
}

test("reads zero-byte and ordinary ZIP entries without relying on private size metadata", async () => {
  const zip = await loadZip({
    "index.htm": "",
    "app.js": "document.body.dataset.ready = 'yes';"
  });
  const empty = await readZipEntryBytes(zip.files["index.htm"], 14_000);
  assert.equal(empty.byteLength, 0);
  assert.equal(await readZipEntryText(zip.files["index.htm"], 14_000), "");
  assert.equal(
    await readZipEntryText(zip.files["app.js"], 14_000),
    "document.body.dataset.ready = 'yes';"
  );
});

test("stops ZIP decompression as soon as the byte limit is crossed", async () => {
  const zip = await loadZip({ "oversized.js": "x".repeat(100_000) });
  await assert.rejects(
    readZipEntryBytes(zip.files["oversized.js"], 14_000),
    /hajm limitidan oshdi/
  );
});

test("rejects invalid UTF-8 source rather than silently replacing bytes", async () => {
  const zip = new JSZip();
  zip.file("binary.txt", new Uint8Array([0xff, 0xfe, 0xfd]));
  const loaded = await JSZip.loadAsync(await zip.generateAsync({ type: "uint8array" }));
  await assert.rejects(readZipEntryText(loaded.files["binary.txt"], 14_000), /UTF-8 matn emas/);
});
