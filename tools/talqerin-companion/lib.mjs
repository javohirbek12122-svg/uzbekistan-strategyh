import { deflateRawSync } from "node:zlib";

const SCRIPT_EXTENSIONS = new Set(["js", "mjs", "cjs", "jsx", "ts", "tsx", "css", "html", "htm", "json", "xml", "svg", "txt"]);
const BLOCKED_SEGMENTS = new Set(["node_modules", ".git", "dist", "build", "coverage"]);
const DIGEST_PATTERN = /^[a-f0-9]{64}$/i;
const EVIDENCE_ID_PATTERN = /^ev_[a-f0-9]{64}$/i;

export function isOfficialReaRepository(value) {
  if (typeof value !== "string") return false;
  let candidate = value.trim().toLowerCase();
  if (candidate.startsWith("git+")) candidate = candidate.slice(4);
  if (candidate.endsWith(".git")) candidate = candidate.slice(0, -4);
  if (candidate.endsWith("/")) candidate = candidate.slice(0, -1);
  return candidate === "https://github.com/morluto/rea";
}

export function isSupportedNodeVersion(value) {
  if (typeof value !== "string") return false;
  const parts = value.split(".").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isSafeInteger(part) || part < 0)) return false;
  const [major, minor, patch] = parts;
  if (major === 22) return minor > 23 || (minor === 23 && patch >= 4);
  if (major === 24) return minor > 22 || (minor === 22 && patch >= 1);
  if (major === 26) return minor > 12 || (minor === 12 && patch >= 1);
  return major > 26;
}

export function sanitizeWebUrl(value) {
  if (typeof value !== "string" || value.length > 4096) return "";
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return "";
    url.username = "";
    url.password = "";
    url.search = "";
    url.hash = "";
    return (url.origin + url.pathname).slice(0, 420);
  } catch {
    return "";
  }
}

export function isSafeReaPath(value) {
  if (typeof value !== "string" || !value || value.length > 145) return false;
  if (value.includes("\\") || value.includes("\u0000") || value.startsWith("/") || /^[A-Za-z]:/.test(value)) return false;
  const segments = value.split("/");
  if (segments.some((part) => !part || part === "." || part === ".." || part.startsWith("."))) return false;
  let decoded;
  try {
    decoded = segments.map((part) => decodeURIComponent(part));
  } catch {
    return false;
  }
  if (decoded.some((part) => part === "." || part === ".." || part.startsWith(".") || part.includes("/") || part.includes("\\"))) return false;
  if (decoded.some((part) => BLOCKED_SEGMENTS.has(part.toLowerCase()))) return false;
  const windowsReserved = new Set(["con", "prn", "aux", "nul", ...Array.from({ length: 9 }, (_, index) => "com" + (index + 1)), ...Array.from({ length: 9 }, (_, index) => "lpt" + (index + 1))]);
  if (decoded.some((part) => {
    const baseName = part.split(".")[0].replace(/[. ]+$/g, "").toLowerCase();
    return /[<>:"|?*]/.test(part) || /[. ]$/.test(part) || windowsReserved.has(baseName);
  })) return false;
  const leaf = decoded.at(-1).toLowerCase();
  const extension = leaf.includes(".") ? leaf.split(".").at(-1) : "";
  return SCRIPT_EXTENSIONS.has(extension);
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function findInspection(root) {
  const queue = [root];
  const seen = new Set();
  let visited = 0;
  while (queue.length && visited < 1500) {
    const candidate = asObject(queue.shift());
    if (!candidate || seen.has(candidate)) continue;
    seen.add(candidate);
    visited += 1;
    if (asObject(candidate.target) && asObject(candidate.scripts) && asObject(candidate.completeness)) return candidate;
    for (const key of ["normalized_result", "result", "data", "evidence", "inspection", "payload"]) {
      const nested = candidate[key];
      if (Array.isArray(nested)) {
        for (const item of nested.slice(0, 100)) queue.push(item);
      } else if (asObject(nested)) {
        queue.push(nested);
      }
    }
  }
  return null;
}

const arrayLength = (value) => Array.isArray(value) ? value.length : 0;

export function makeCompactEvidence(raw) {
  const root = asObject(typeof raw === "string" ? JSON.parse(raw) : raw);
  if (!root) throw new Error("REA Evidence JSON obyekt emas.");
  const inspection = findInspection(root);
  if (!inspection) throw new Error("REA Evidence ichida inspect_web_page normalized_result topilmadi.");

  const operation = root.operation || root.parent_operation || "inspect_web_page";
  if (operation !== "inspect_web_page") throw new Error("Faqat inspect_web_page Evidence qo‘llab-quvvatlanadi.");

  const target = asObject(inspection.target) || {};
  const safeUrl = sanitizeWebUrl(target.url || "");
  const evidenceId = EVIDENCE_ID_PATTERN.test(root.evidence_id || "") ? root.evidence_id : null;
  const dom = asObject(inspection.dom) || {};
  const accessibility = asObject(inspection.accessibility) || {};
  const scripts = asObject(inspection.scripts) || {};
  const network = asObject(inspection.network) || {};
  const consoleData = asObject(inspection.console) || {};

  const limitations = Array.isArray(inspection.limitations)
    ? inspection.limitations.slice(0, 16).filter((item) => typeof item === "string").map((item) => item.slice(0, 240))
    : [];

  return {
    evidence_id: evidenceId,
    parent_operation: "inspect_web_page",
    target_url: safeUrl,
    summary: {
      target: { title: String(target.title || "").slice(0, 180) },
      counts: {
        frames: arrayLength(inspection.frames),
        dom_nodes: Number.isSafeInteger(dom.total_nodes) ? dom.total_nodes : arrayLength(dom.nodes),
        accessibility_nodes: Number.isSafeInteger(accessibility.total_nodes) ? accessibility.total_nodes : arrayLength(accessibility.nodes),
        scripts: Number.isSafeInteger(scripts.total) ? scripts.total : arrayLength(scripts.items),
        resources: arrayLength(inspection.resources),
        network_requests: arrayLength(network.requests),
        console_events: arrayLength(consoleData.events),
        workers: arrayLength(inspection.workers),
      },
      completeness: asObject(inspection.completeness)
        ? {
            status: String(inspection.completeness.status || "unknown").slice(0, 40),
            equality_eligible: Boolean(inspection.completeness.equality_eligible),
            missing_sections: Array.isArray(inspection.completeness.missing_sections)
              ? inspection.completeness.missing_sections.filter((item) => typeof item === "string").slice(0, 24)
              : [],
            truncated_sections: Array.isArray(inspection.completeness.truncated_sections)
              ? inspection.completeness.truncated_sections.filter((item) => typeof item === "string").slice(0, 24)
              : [],
          }
        : null,
    },
    limitations,
  };
}

function safeDigest(value) {
  return typeof value === "string" && DIGEST_PATTERN.test(value) ? value.toLowerCase() : null;
}

export function makeSafeExportManifest(rawManifest) {
  const root = asObject(rawManifest);
  if (!root || !Array.isArray(root.scripts) || root.scripts.length > 5000) {
    throw new Error("REA export manifest.json formati noto‘g‘ri.");
  }

  let excludedSourceRecords = 0;
  const scripts = root.scripts.flatMap((item) => {
    const record = asObject(item) || {};
    const content = asObject(record.content) || {};
    const source = asObject(record.source) || {};
    const state = content.state === "exported" || content.state === "unavailable" ? content.state : "unavailable";
    const url = sanitizeWebUrl(record.url || "");

    let sourceRecord;
    if (source.kind === "scenario-response") {
      const transactionId = typeof source.transaction_id === "string" ? source.transaction_id.slice(0, 120) : "";
      const requestSequence = source.request_sequence;
      if (!transactionId || !Number.isSafeInteger(requestSequence) || requestSequence < 1) {
        excludedSourceRecords += 1;
        return [];
      }
      sourceRecord = {
        kind: "scenario-response",
        transaction_id: transactionId,
        request_sequence: requestSequence,
        response_sequence: Number.isSafeInteger(source.response_sequence) ? source.response_sequence : null,
        status: Number.isFinite(source.status) ? source.status : null,
      };
    } else if (source.kind === "page-script") {
      const scriptKey = typeof source.script_key === "string" ? source.script_key.slice(0, 140) : "";
      if (!/^scr_[a-f0-9]{64}(?:_[0-9]+)?$/i.test(scriptKey)) {
        excludedSourceRecords += 1;
        return [];
      }
      sourceRecord = {
        kind: "page-script",
        script_key: scriptKey,
        frame_id: typeof source.frame_id === "string" ? source.frame_id.slice(0, 140) : null,
        is_module: typeof source.is_module === "boolean" ? source.is_module : null,
        language: typeof source.language === "string" ? source.language.slice(0, 50) : null,
        source_map_url: sanitizeWebUrl(source.source_map_url || "") || null,
      };
    } else {
      excludedSourceRecords += 1;
      return [];
    }

    if (state === "unavailable") {
      return [{
        source: sourceRecord,
        url,
        content: {
          state: "unavailable",
          reason: String(content.reason || "source_unavailable").slice(0, 120),
          message: String(content.message || "REA did not retain this source.").slice(0, 240),
        },
      }];
    }

    const relativePath = String(content.relative_path || "");
    if (!isSafeReaPath(relativePath)) {
      return [{
        source: sourceRecord,
        url,
        content: {
          state: "unavailable",
          reason: "unsafe_export_path",
          message: "Source path was excluded by TALQERIN Local Companion safety checks.",
        },
      }];
    }

    const digest = safeDigest(content.sha256);
    const byteCount = Number.isSafeInteger(content.bytes) && content.bytes >= 0 ? content.bytes : null;
    if (!digest || byteCount === null) {
      return [{
        source: sourceRecord,
        url,
        content: {
          state: "unavailable",
          reason: "missing_integrity_metadata",
          message: "Source did not include a valid SHA-256 digest and byte count.",
        },
      }];
    }

    const representation = [
      "debugger-source-utf8",
      "playwright-response-body-bytes",
      "browser-decoded-response-bytes",
    ].includes(content.representation) ? content.representation : null;
    if (!representation) {
      return [{
        source: sourceRecord,
        url,
        content: {
          state: "unavailable",
          reason: "unsupported_representation",
          message: "Source representation is not supported by the Companion.",
        },
      }];
    }

    return [{
      source: sourceRecord,
      url,
      content: {
        state: "exported",
        relative_path: relativePath,
        layout: content.layout === "isolated" ? "isolated" : "url-path",
        layout_reason: typeof content.layout_reason === "string" ? content.layout_reason.slice(0, 180) : null,
        sha256: digest,
        bytes: byteCount,
        media_type: typeof content.media_type === "string" ? content.media_type.slice(0, 120) : null,
        redacted: typeof content.redacted === "boolean" ? content.redacted : null,
        representation,
      },
    }];
  });

  const rawCompleteness = asObject(root.capture_completeness) || {};
  const captureCompleteness = {
    status: ["complete", "partial", "incomplete", "unknown"].includes(rawCompleteness.status) ? rawCompleteness.status : "unknown",
    equality_eligible: Boolean(rawCompleteness.equality_eligible),
    missing_sections: Array.isArray(rawCompleteness.missing_sections)
      ? rawCompleteness.missing_sections.filter((item) => typeof item === "string").slice(0, 30).map((item) => item.slice(0, 80))
      : [],
    truncated_sections: Array.isArray(rawCompleteness.truncated_sections)
      ? rawCompleteness.truncated_sections.filter((item) => typeof item === "string").slice(0, 30).map((item) => item.slice(0, 80))
      : [],
  };
  const sourceEvidenceId = typeof root.source_evidence_id === "string" && /^ev_[a-f0-9]{64}$/i.test(root.source_evidence_id)
    ? root.source_evidence_id
    : null;

  return {
    capture_path: null,
    capture_sha256: safeDigest(root.capture_sha256),
    capture_kind: root.capture_kind === "browser-scenario" ? "browser-scenario" : "page-inspection",
    source_evidence_id: sourceEvidenceId,
    capture_completeness: captureCompleteness,
    output_directory: "rea-export",
    analysis_input: asObject(root.analysis_input)
      ? { input_path: "files", format: "directory" }
      : null,
    scripts,
    limitations: [
      ...(Array.isArray(root.limitations)
        ? root.limitations.filter((item) => typeof item === "string").slice(0, 38).map((item) => item.slice(0, 260))
        : []),
      ...(excludedSourceRecords > 0
        ? [excludedSourceRecords + " REA source manifest entr(y/ies) were omitted because their source identity was missing or invalid."]
        : []),
    ],
  };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let value = i;
    for (let bit = 0; bit < 8; bit += 1) value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
    table[i] = value >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let value = 0xffffffff;
  for (const byte of buffer) value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

function dosTimestamp(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

export function buildZip(entries, { maxBytes = 1_900_000 } = {}) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 1200) throw new Error("ZIP entry count is outside allowed limits.");
  const names = new Set();
  const localParts = [];
  const centralParts = [];
  const stamp = dosTimestamp();
  let offset = 0;
  let totalUncompressed = 0;

  for (const item of entries) {
    const name = String(item?.name || "");
    if (!name || name.length > 240 || name.startsWith("/") || name.includes("\\") ||
        name.split("/").some((segment) => !segment || segment === "." || segment === ".." || segment.startsWith("."))) {
      throw new Error("ZIP ichida xavfsiz bo‘lmagan fayl yo‘li aniqlandi.");
    }
    if (names.has(name)) throw new Error("ZIP ichida takroriy fayl nomi bor.");
    names.add(name);

    const filename = Buffer.from(name, "utf8");
    const data = Buffer.isBuffer(item.data) ? item.data : Buffer.from(item.data || "");
    totalUncompressed += data.length;
    if (totalUncompressed > 2_500_000) throw new Error("ZIP source hajmi 2.5 MB dan oshdi.");

    const compressed = deflateRawSync(data, { level: 6 });
    const checksum = crc32(data);
    if (compressed.length > 0xffffffff || data.length > 0xffffffff || offset > 0xffffffff) {
      throw new Error("ZIP64 hajmi bu versiyada qo‘llab-quvvatlanmaydi.");
    }

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(stamp.time, 10);
    local.writeUInt16LE(stamp.date, 12);
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(filename.length, 26);
    local.writeUInt16LE(0, 28);
    localParts.push(local, filename, compressed);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(0x0314, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(stamp.time, 12);
    central.writeUInt16LE(stamp.date, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(filename.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0x81a40000, 38);
    central.writeUInt32LE(offset, 42);
    centralParts.push(central, filename);

    offset += local.length + filename.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const centralOffset = offset;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(centralOffset, 16);
  end.writeUInt16LE(0, 20);

  const zip = Buffer.concat([...localParts, centralDirectory, end]);
  if (zip.length > maxBytes) throw new Error("REA script ZIP 1.9 MB limitidan oshdi.");
  return zip;
}
