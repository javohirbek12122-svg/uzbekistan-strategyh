import assert from "node:assert/strict";
import test from "node:test";
import { inflateRawSync } from "node:zlib";
import {
  buildZip,
  isOfficialReaRepository,
  isSafeReaPath,
  isSupportedNodeVersion,
  makeCompactEvidence,
  makeSafeExportManifest,
  sanitizeWebUrl,
} from "../lib.mjs";

const evidenceId = "ev_" + "a".repeat(64);

function readLocalZipEntries(zip) {
  const entries = new Map();
  let offset = 0;
  while (offset + 4 <= zip.length && zip.readUInt32LE(offset) === 0x04034b50) {
    const method = zip.readUInt16LE(offset + 8);
    const compressedSize = zip.readUInt32LE(offset + 18);
    const nameLength = zip.readUInt16LE(offset + 26);
    const extraLength = zip.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLength + extraLength;
    const name = zip.subarray(nameStart, nameStart + nameLength).toString("utf8");
    const compressed = zip.subarray(dataStart, dataStart + compressedSize);
    const data = method === 8 ? inflateRawSync(compressed) : compressed;
    entries.set(name, data);
    offset = dataStart + compressedSize;
  }
  return entries;
}

test("accepts only the official REA repository and supported runtime versions", () => {
  assert.equal(isOfficialReaRepository("git+https://github.com/morluto/rea.git"), true);
  assert.equal(isOfficialReaRepository("https://github.com/morluto/rea"), true);
  assert.equal(isOfficialReaRepository("https://github.com/untrusted/rea"), false);
  assert.equal(isOfficialReaRepository("https://github.com/morluto/rea-fork"), false);
  assert.equal(isSupportedNodeVersion("22.23.3"), false);
  assert.equal(isSupportedNodeVersion("22.23.4"), true);
  assert.equal(isSupportedNodeVersion("24.22.0"), false);
  assert.equal(isSupportedNodeVersion("24.22.1"), true);
  assert.equal(isSupportedNodeVersion("26.12.0"), false);
  assert.equal(isSupportedNodeVersion("26.12.1"), true);
  assert.equal(isSupportedNodeVersion("27.0.0"), true);
  assert.equal(isSupportedNodeVersion("23.1.0"), false);
});

test("sanitizes URLs by removing credentials, query values and fragments", () => {
  assert.equal(
    sanitizeWebUrl("https://user:password@example.test/app?token=secret#private"),
    "https://example.test/app",
  );
  assert.equal(sanitizeWebUrl("file:///private/app"), "");
  assert.equal(sanitizeWebUrl("javascript:alert(1)"), "");
});

test("converts a full REA Evidence envelope into a small summary only", () => {
  const raw = {
    evidence_id: evidenceId,
    operation: "inspect_web_page",
    raw_result: {
      secret: "RAW EVIDENCE SECRET",
      body: "DO NOT COPY THIS",
    },
    normalized_result: {
      browser: { product: "Chrome" },
      target: {
        target_id: "target-1234",
        title: "Authorized test page",
        url: "https://example.test/app?token=private#hash",
        type: "page",
      },
      capture_window: { observation_ms: 500 },
      completeness: {
        status: "complete",
        equality_eligible: true,
        missing_sections: [],
        truncated_sections: [],
      },
      frames: [{ frame_id: "frame-1" }],
      dom: { total_nodes: 120 },
      accessibility: { total_nodes: 16 },
      scripts: {
        total: 7,
        items: [{ source: { text: "DO NOT COPY SCRIPT SOURCE" } }],
      },
      resources: [{ url: "https://example.test/app.css" }],
      network: { requests: [{ body: "DO NOT COPY NETWORK BODY" }] },
      console: { events: [{ text: "DO NOT COPY CONSOLE TEXT" }] },
      workers: [],
      limitations: ["Passive capture is partial."],
    },
  };

  const summary = makeCompactEvidence(raw);
  const serialized = JSON.stringify(summary);
  assert.equal(summary.evidence_id, evidenceId);
  assert.equal(summary.parent_operation, "inspect_web_page");
  assert.equal(summary.target_url, "https://example.test/app");
  assert.equal(summary.summary.target.title, "Authorized test page");
  assert.equal(summary.summary.counts.dom_nodes, 120);
  assert.equal(summary.summary.counts.accessibility_nodes, 16);
  assert.equal(summary.summary.counts.scripts, 7);
  assert.match(serialized, /Passive capture is partial/);
  assert.doesNotMatch(serialized, /RAW EVIDENCE SECRET|DO NOT COPY|token=private|#hash/);
});

test("rejects unrelated or malformed Evidence", () => {
  assert.throws(() => makeCompactEvidence("{"), /JSON/);
  assert.throws(() => makeCompactEvidence({ operation: "capture_browser_scenario" }), /normalized_result/);
  assert.throws(() => makeCompactEvidence({
    operation: "capture_browser_scenario",
    normalized_result: {
      target: { url: "https://example.test" },
      scripts: {},
      completeness: {},
    },
  }), /inspect_web_page/);
});

test("rejects unsafe, hidden, encoded and executable archive paths", () => {
  assert.equal(isSafeReaPath("example.test/assets/app.js"), true);
  assert.equal(isSafeReaPath("example.test/assets/chunk.mjs"), true);
  assert.equal(isSafeReaPath("../outside.js"), false);
  assert.equal(isSafeReaPath("example.test/%2e%2e/secret.js"), false);
  assert.equal(isSafeReaPath("example.test/.env"), false);
  assert.equal(isSafeReaPath("example.test/node_modules/app.js"), false);
  assert.equal(isSafeReaPath("example.test/assets/app.exe"), false);
  assert.equal(isSafeReaPath("C:/Users/name/app.js"), false);
  assert.equal(isSafeReaPath("example.test/assets/app.js\\..\\outside.js"), false);
  assert.equal(isSafeReaPath("example.test/assets/CON.js"), false);
  assert.equal(isSafeReaPath("example.test/assets/file.js:secret"), false);
  assert.equal(isSafeReaPath("example.test/assets/file?.js"), false);
  assert.equal(isSafeReaPath("example.test/assets/trailing. "), false);
});

test("normalizes REA manifest and strips absolute machine paths and URL secrets", () => {
  const result = makeSafeExportManifest({
    capture_path: "C:\\Users\\Private User\\capture.json",
    capture_sha256: "b".repeat(64),
    capture_kind: "page-inspection",
    source_evidence_id: evidenceId,
    output_directory: "C:\\Users\\Private User\\exported-scripts",
    capture_completeness: {
      status: "complete",
      equality_eligible: true,
      missing_sections: [],
      truncated_sections: [],
    },
    analysis_input: {
      input_path: "C:\\Users\\Private User\\exported-scripts\\files",
      format: "directory",
    },
    scripts: [{
      source: {
        kind: "page-script",
        script_key: "scr_" + "c".repeat(64),
        frame_id: "frame-1",
        is_module: true,
        language: "javascript",
        source_map_url: "https://example.test/app.js.map?token=private",
      },
      url: "https://example.test/assets/app.mjs?auth=secret",
      content: {
        state: "exported",
        relative_path: "example.test/assets/app.mjs",
        layout: "url-path",
        layout_reason: null,
        sha256: "d".repeat(64),
        bytes: 2048,
        media_type: "text/javascript",
        redacted: false,
        representation: "debugger-source-utf8",
      },
    }],
    limitations: ["Capture is attach-limited."],
  });

  const serialized = JSON.stringify(result);
  assert.equal(result.capture_path, null);
  assert.equal(result.output_directory, "rea-export");
  assert.equal(result.analysis_input.input_path, "files");
  assert.equal(result.scripts[0].url, "https://example.test/assets/app.mjs");
  assert.equal(result.scripts[0].source.source_map_url, "https://example.test/app.js.map");
  assert.doesNotMatch(serialized, /Private User|C:\\\\Users|token=private|auth=secret/);
});

test("keeps valid scenario-response identity and drops missing identity rather than inventing one", () => {
  const result = makeSafeExportManifest({
    capture_kind: "browser-scenario",
    scripts: [
      {
        source: {
          kind: "scenario-response",
          transaction_id: "tx-001",
          request_sequence: 3,
          response_sequence: 4,
          status: 200,
        },
        url: "https://example.test/app.js",
        content: {
          state: "unavailable",
          reason: "not_retained",
          message: "Response body was unavailable.",
        },
      },
      {
        source: { kind: "scenario-response", transaction_id: "tx-missing-sequence" },
        url: "https://example.test/other.js",
        content: { state: "unavailable", reason: "not_retained", message: "Not retained." },
      },
    ],
  });
  assert.equal(result.scripts.length, 1);
  assert.equal(result.scripts[0].source.transaction_id, "tx-001");
  assert.equal(result.scripts[0].source.request_sequence, 3);
  assert.match(result.limitations[0], /1 REA source manifest entr/);
  assert.doesNotMatch(JSON.stringify(result.scripts), /tx-missing-sequence/);
});

test("converts unavailable REA sources into explicit unavailable records", () => {
  const result = makeSafeExportManifest({
    scripts: [{
      source: { kind: "page-script", script_key: "scr_" + "f".repeat(64) },
      url: "https://example.test/app.js",
      content: {
        state: "unavailable",
        reason: "not_retained",
        message: "Debugger source was unavailable.",
      },
    }],
  });
  assert.equal(result.scripts[0].content.state, "unavailable");
  assert.equal(result.scripts[0].content.reason, "not_retained");
});

test("builds a readable ZIP and rejects path traversal or duplicate names", () => {
  const zip = buildZip([
    { name: "manifest.json", data: Buffer.from('{"scripts":[]}') },
    { name: "files/example.test/app.js", data: Buffer.from("console.log('safe');") },
  ]);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  const files = readLocalZipEntries(zip);
  assert.equal(files.get("manifest.json").toString("utf8"), '{"scripts":[]}');
  assert.equal(files.get("files/example.test/app.js").toString("utf8"), "console.log('safe');");

  assert.throws(() => buildZip([{ name: "../escape.js", data: "no" }]), /xavfsiz/);
  assert.throws(() => buildZip([
    { name: "same.js", data: "one" },
    { name: "same.js", data: "two" },
  ]), /takroriy/);
});
