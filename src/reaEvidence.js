import { isSafeWorkspacePath } from "./lib/workspaceValidation.js";
import { readZipEntryBytes } from "./lib/workspaceArchive.js";

const MAX_CAPTURE_BYTES = 1_500_000;
const MAX_MANIFEST_BYTES = 512_000;
const MAX_SCRIPT_BYTES = 14_000;
const MAX_IMPORT_BYTES = 280_000;
const MAX_IMPORTED_SCRIPTS = 22;
const ALLOWED_SCRIPT_EXTENSIONS = new Set(["js", "mjs", "cjs", "jsx", "ts", "tsx", "css", "html", "htm", "json", "xml", "svg", "txt"]);

function cleanText(value, max = 260) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

function safeWebUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    url.search = "";
    url.hash = "";
    return (url.origin + url.pathname).slice(0, 420);
  } catch {
    return "";
  }
}

function safeEvidenceId(value) {
  return typeof value === "string" && /^ev_[a-f0-9]{64}$/i.test(value) ? value : "";
}

function object(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function unwrapCandidates(root) {
  const queue = [{ value: root, depth: 0 }];
  const seen = new Set();
  const found = [];
  const keys = ["structuredContent", "result", "evidence", "data", "capture", "inspection", "normalized_result", "payload", "output", "record"];
  while (queue.length && seen.size < 500) {
    const current = queue.shift();
    const value = object(current?.value);
    if (!value || seen.has(value) || current.depth > 6) continue;
    seen.add(value);
    found.push(value);
    for (const key of keys) {
      const child = object(value[key]);
      if (child && !seen.has(child)) queue.push({ value: child, depth: current.depth + 1 });
    }
  }
  return found;
}

function count(value) {
  return Array.isArray(value) ? value.length : 0;
}

function findInspection(candidates) {
  return candidates.find((item) =>
    object(item.target) &&
    object(item.scripts) &&
    (Array.isArray(item.frames) || object(item.network) || object(item.completeness))
  ) || null;
}

function findCompactInspection(candidates) {
  return candidates.find((item) =>
    item.parent_operation === "inspect_web_page" &&
    typeof item.target_url === "string" &&
    object(item.summary) &&
    object(item.summary.counts)
  ) || null;
}

function findScenario(candidates) {
  return candidates.find((item) =>
    Array.isArray(item.steps) ||
    Array.isArray(item.actions) ||
    (object(item.scenario) && (Array.isArray(item.scenario.steps) || Array.isArray(item.scenario.actions)))
  ) || null;
}

function makeEvidenceMarkdown(summary) {
  const lines = [
    "# REA Evidence summary",
    "",
    "- Operation: " + summary.operation,
    "- Evidence ID: " + (summary.evidenceId || "not supplied"),
    "- Captured: " + (summary.capturedAt || "not supplied"),
    "- Target: " + (summary.target.title || "Untitled") + (summary.target.url ? " — " + summary.target.url : ""),
    "",
    "## Observed inventory",
    "",
    ...Object.entries(summary.counts).map(([key, value]) => "- " + key + ": " + value),
    "",
    "## Script references",
    ""
  ];
  if (summary.scriptReferences.length) {
    for (const script of summary.scriptReferences) {
      lines.push("- " + (script.url || "URL unavailable") + " · " + (script.sourceStatus || "source status unknown"));
    }
  } else {
    lines.push("- No script reference metadata was available in this capture.");
  }
  lines.push("", "## Limitations", "");
  for (const limitation of summary.limitations) lines.push("- " + limitation);
  lines.push("", "This report contains sanitized metadata only. Raw capture bodies, cookie values, storage values, console text and source contents are not stored in this report.");
  return lines.join("\n").slice(0, 9_500);
}

export function summarizeReaCapture(raw) {
  if (typeof raw !== "string" || new TextEncoder().encode(raw).byteLength > MAX_CAPTURE_BYTES) {
    throw new Error("REA Evidence JSON 1.5 MB dan oshmasin.");
  }
  let parsed;
  try { parsed = JSON.parse(raw); }
  catch { throw new Error("REA Evidence JSON formati noto‘g‘ri."); }
  const root = object(parsed);
  if (!root) throw new Error("REA Evidence JSON obyekt bo‘lishi kerak.");

  const candidates = unwrapCandidates(root);
  const inspection = findInspection(candidates);
  const compactInspection = inspection ? null : findCompactInspection(candidates);
  const scenario = inspection || compactInspection ? null : findScenario(candidates);
  const operation = cleanText(
    root.operation || root.parent_operation || inspection?.parent_operation ||
    compactInspection?.parent_operation || scenario?.operation || scenario?.parent_operation || "",
    80
  );
  const allowedOperation = operation === "inspect_web_page" || operation === "capture_browser_scenario";
  if (!allowedOperation || (!inspection && !compactInspection && !scenario)) {
    throw new Error("REA Evidence tanilmadi. inspect_web_page yoki capture_browser_scenario Evidence JSON faylini kiriting.");
  }

  const target = inspection?.target || scenario?.target || scenario?.page || {};
  const compactCounts = compactInspection?.summary?.counts || {};
  const scriptItems = Array.isArray(inspection?.scripts?.items) ? inspection.scripts.items : [];
  const frameItems = Array.isArray(inspection?.frames) ? inspection.frames : [];
  const resourceItems = Array.isArray(inspection?.resources) ? inspection.resources : [];
  const networkItems = Array.isArray(inspection?.network?.requests) ? inspection.network.requests : [];
  const consoleItems = Array.isArray(inspection?.console?.events) ? inspection.console.events : [];
  const workerItems = Array.isArray(inspection?.workers) ? inspection.workers : [];
  const domItems = Array.isArray(inspection?.dom?.nodes) ? inspection.dom.nodes : [];
  const axItems = Array.isArray(inspection?.accessibility?.nodes) ? inspection.accessibility.nodes : [];
  const scenarioSteps = scenario?.steps || scenario?.actions || scenario?.scenario?.steps || scenario?.scenario?.actions || [];
  const recordLimitations = candidates.find((item) => Array.isArray(item.limitations))?.limitations;
  const limitations = Array.isArray(inspection?.limitations)
    ? inspection.limitations
    : Array.isArray(compactInspection?.limitations) ? compactInspection.limitations
      : Array.isArray(scenario?.limitations) ? scenario.limitations
        : Array.isArray(recordLimitations) ? recordLimitations : [];

  const seenScriptUrls = new Set();
  const scriptReferences = scriptItems.slice(0, 80).map((script) => {
    const url = safeWebUrl(script?.url || script?.source_url || "");
    const sourceStatus = cleanText(script?.source?.status || script?.source_status || script?.status || "", 60);
    const key = url + "|" + sourceStatus;
    if (seenScriptUrls.has(key)) return null;
    seenScriptUrls.add(key);
    return { url, sourceStatus: sourceStatus || "unknown" };
  }).filter(Boolean);

  const evidenceId = safeEvidenceId(root.evidence_id || root.id || candidates.find((x) => safeEvidenceId(x.evidence_id))?.evidence_id);
  const capturedAt = cleanText(
    root.created_at || root.captured_at || inspection?.capture_window?.ended_at ||
    scenario?.ended_at || scenario?.captured_at || "",
    80
  );
  const targetUrl = safeWebUrl(target.url || compactInspection?.target_url || scenario?.target_url || scenario?.url || "");
  const title = cleanText(target.title || compactInspection?.summary?.target?.title || scenario?.title || "", 180);
  const summary = {
    schema: "talqerin-rea-evidence/v1",
    operation,
    evidenceId,
    capturedAt,
    target: {
      title,
      url: targetUrl,
      origin: targetUrl ? new URL(targetUrl).origin : ""
    },
    counts: {
      frames: frameItems.length || Number(compactCounts.frames) || 0,
      domNodes: count(domItems) || Number(inspection?.dom?.total_nodes) || Number(compactCounts.dom_nodes) || 0,
      accessibilityNodes: Number(inspection?.accessibility?.total_nodes) || axItems.length || Number(compactCounts.accessibility_nodes) || 0,
      scripts: Number(inspection?.scripts?.total) || scriptItems.length || Number(compactCounts.scripts) || 0,
      resources: resourceItems.length || Number(compactCounts.resources) || 0,
      networkRequests: networkItems.length || Number(compactCounts.network_requests) || 0,
      consoleEvents: consoleItems.length || Number(compactCounts.console_events) || 0,
      workers: workerItems.length || Number(compactCounts.workers) || 0,
      scenarioSteps: count(scenarioSteps)
    },
    scriptReferences,
    limitations: limitations.slice(0, 14).map((value) => cleanText(value, 260)).filter(Boolean)
  };
  if (summary.limitations.length === 0) {
    summary.limitations.push("Capture’dagi passiv kuzatuv barcha route, kech yuklangan modullar yoki server-side xatti-harakatlarni to‘liq qamrab olganini anglatmaydi.");
  }
  const json = JSON.stringify(summary, null, 2);
  return { summary, json, markdown: makeEvidenceMarkdown(summary) };
}

export async function importReaScriptExportZip(file, existingFiles) {
  if (!file || file.size > 2_000_000) throw new Error("REA export ZIP 2 MB dan oshmasin.");
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(file, { checkCRC32: false });
  const entries = Object.values(zip.files).filter((entry) => !entry.dir);
  if (!entries.length || entries.length > 1200) throw new Error("REA ZIP ichidagi fayllar soni me’yordan oshdi.");

  const byName = new Map();
  const archivePaths = new Set();
  for (const entry of entries) {
    const original = entry.unsafeOriginalName || entry.name;
    if (!safeArchivePath(original) || !safeArchivePath(entry.name)) throw new Error("ZIP ichida xavfli fayl yo‘li topildi.");
    const normalizedArchivePath = entry.name.normalize("NFC").toLocaleLowerCase("en-US");
    if (archivePaths.has(normalizedArchivePath)) throw new Error("ZIP ichida takroriy yoki registri bilan farqlanadigan fayl yo‘li bor.");
    archivePaths.add(normalizedArchivePath);
    const mode = Number(entry.unixPermissions || 0);
    if ((mode & 0o170000) === 0o120000) throw new Error("Symbolic link mavjud; import xavfsizlik uchun bekor qilindi.");
    byName.set(entry.name, entry);
  }
  const manifests = entries.filter((entry) => entry.name.split("/").at(-1).toLowerCase() === "manifest.json");
  if (manifests.length !== 1) throw new Error("REA ZIP ichida yagona manifest.json topilmadi.");
  const manifestEntry = manifests[0];
  const manifestSize = Number(manifestEntry._data?.uncompressedSize);
  if (!Number.isSafeInteger(manifestSize) || manifestSize > 512_000) throw new Error("REA manifest 512 KB dan katta yoki hajmi noma’lum.");
  let manifest;
  try { manifest = JSON.parse(await manifestEntry.async("string")); }
  catch { throw new Error("REA manifest.json noto‘g‘ri JSON."); }
  const normalized = normalizeReaScriptManifest(manifest);
  if (!normalized.total) throw new Error("REA manifest ichida script manbalari topilmadi.");

  const directory = manifestEntry.name.includes("/") ? manifestEntry.name.slice(0, manifestEntry.name.lastIndexOf("/") + 1) : "";
  const baseFiles = Object.fromEntries(Object.entries(object(existingFiles) || {}).filter(([path]) =>
    path !== "REA-EVIDENCE.json" && path !== "REA-EVIDENCE.md"
  ));
  const occupiedPaths = new Set();
  for (const [path, content] of Object.entries(baseFiles)) {
    if (!isSafeWorkspacePath(path) || typeof content !== "string") {
      throw new Error("Joriy workspace’da xavfsiz bo‘lmagan fayl yo‘li yoki mazmuni bor.");
    }
    occupiedPaths.add(path.normalize("NFC").toLocaleLowerCase("en-US"));
  }
  const slots = Math.min(22, Math.max(0, 30 - Object.keys(baseFiles).length - 2));
  if (slots < 1) throw new Error("REA Evidence uchun Workbench’da bo‘sh fayl limiti yo‘q.");
  let totalBytes = Object.values(baseFiles).reduce((sum, value) => sum + new TextEncoder().encode(String(value)).byteLength, 0);
  if (totalBytes > 278_000) throw new Error("Joriy workspace 280 KB limitiga yaqin; avval ayrim fayllarni olib tashlang.");

  const importedFiles = {};
  const importedScripts = [];
  const skippedScripts = [];
  for (const script of normalized.scripts) {
    if (importedScripts.length >= slots) {
      skippedScripts.push({ path: script.relativePath || "unknown", reason: "Fayl limiti" });
      continue;
    }
    if (!script.safe) {
      skippedScripts.push({ path: script.relativePath || ("script " + (script.index + 1)), reason: script.reason || "Manifest yo‘li xavfsiz emas yoki source mavjud emas" });
      continue;
    }
    const relative = script.relativePath.replace(/^files\//, "");
    const candidates = [directory + "files/" + relative, directory + relative, "files/" + relative, relative];
    const entry = candidates.map((path) => byName.get(path)).find(Boolean);
    if (!entry) {
      skippedScripts.push({ path: script.relativePath, reason: "ZIP ichida source topilmadi" });
      continue;
    }
    const declaredSize = entry._data?.uncompressedSize;
    if (Number.isSafeInteger(declaredSize) && declaredSize > MAX_SCRIPT_BYTES) {
      skippedScripts.push({ path: script.relativePath, reason: "14 KB file limitidan katta" });
      continue;
    }
    let bytes;
    let content;
    try {
      bytes = await readZipEntryBytes(entry, MAX_SCRIPT_BYTES);
      content = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch (error) {
      skippedScripts.push({
        path: script.relativePath,
        reason: error?.message?.includes("limitidan oshdi") ? "14 KB file limitidan katta" : "UTF-8 matnli source emas"
      });
      continue;
    }
    if (script.bytes !== null && bytes.byteLength !== script.bytes) {
      skippedScripts.push({ path: script.relativePath, reason: "Manifest byte count mos kelmadi" });
      continue;
    }
    if (totalBytes + bytes.byteLength > MAX_IMPORT_BYTES - 24_000) {
      skippedScripts.push({ path: script.relativePath, reason: "280 KB workspace limiti" });
      continue;
    }
    if (script.sha256) {
      if (!globalThis.crypto?.subtle) {
        skippedScripts.push({ path: script.relativePath, reason: "SHA-256 tekshiruv API mavjud emas" });
        continue;
      }
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const actual = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
      if (actual !== script.sha256) {
        skippedScripts.push({ path: script.relativePath, reason: "SHA-256 mos kelmadi" });
        continue;
      }
    }
    const workspacePath = "rea-evidence/" + relative;
    const normalizedWorkspacePath = workspacePath.normalize("NFC").toLocaleLowerCase("en-US");
    if (!safeReaRelativePath(relative) || !isSafeWorkspacePath(workspacePath)) {
      skippedScripts.push({ path: script.relativePath, reason: "Workbench path xavfsiz emas" });
      continue;
    }
    if (occupiedPaths.has(normalizedWorkspacePath)) {
      skippedScripts.push({ path: script.relativePath, reason: "Shu nomli yoki o‘xshash Evidence source workspace’da allaqachon bor; ustidan yozilmadi" });
      continue;
    }
    occupiedPaths.add(normalizedWorkspacePath);
    importedFiles[workspacePath] = content;
    totalBytes += bytes.byteLength;
    importedScripts.push({
      path: workspacePath,
      sourcePath: script.relativePath,
      url: script.url,
      sha256: script.sha256,
      bytes: bytes.byteLength,
      layout: script.layout,
      layoutReason: script.layoutReason
    });
  }
  if (!importedScripts.length) throw new Error("Import qilish mumkin bo‘lgan kichik UTF-8 source topilmadi.");

  const summary = {
    schema: "talqerin-rea-evidence/v1",
    operation: "export_web_scripts",
    evidenceId: normalized.sourceEvidenceId,
    captureKind: normalized.captureKind,
    captureSha256: normalized.captureSha256,
    analysisInputPath: normalized.analysisInputPath,
    capturedAt: "",
    target: { title: "REA exported browser sources", url: "", origin: "" },
    counts: { scriptsInManifest: normalized.total, scriptsImported: importedScripts.length, scriptsSkipped: skippedScripts.length },
    scriptReferences: importedScripts.slice(0, 22).map((item) => ({
      url: item.url,
      sourceStatus: item.sha256 ? "SHA-256 verified" : "source exported; digest not supplied"
    })),
    importedScripts,
    skippedScripts: skippedScripts.slice(0, 30),
    limitations: [
      ...normalized.limitations,
      "REA export oldindan olingan local Chrome capture’dagi Debugger sources’ni chiqaradi; bu to‘liq sayt yoki server/backend kodi degani emas.",
      "Manbalar rea-evidence/ papkasiga joylashtirildi va preview’da avtomatik bajarilmaydi.",
      "Faqat 14 KB dan kichik UTF-8 manbalar import qilindi; katta, binary yoki yetishmayotgan fayllar chetlatildi."
    ]
  };
  const report = [
    "# REA script export", "",
    "- Imported: " + importedScripts.length + " / " + normalized.total,
    "- Skipped: " + skippedScripts.length,
    "- Source Evidence: " + (normalized.sourceEvidenceId || "not supplied"),
    "", "## Imported sources", "",
    ...importedScripts.map((item) => "- `" + item.path + "` · " + (item.bytes / 1024).toFixed(1) + " KB" + (item.url ? " · " + item.url : "")),
    "", "## Skipped sources", "",
    ...(skippedScripts.length ? skippedScripts.slice(0, 30).map((item) => "- " + item.path + ": " + item.reason) : ["- None"]),
    "", "## Limitations", "", ...summary.limitations.map((item) => "- " + item)
  ].join("\n").slice(0, 12_000);

  const files = {
    ...baseFiles,
    ...importedFiles,
    "REA-EVIDENCE.json": JSON.stringify(summary, null, 2),
    "REA-EVIDENCE.md": report
  };
  const finalBytes = Object.values(files).reduce((sum, value) => sum + new TextEncoder().encode(String(value)).byteLength, 0);
  if (Object.keys(files).length > 30 || finalBytes > 280_000) throw new Error("REA Evidence Workbench 30 file / 280 KB limitiga sig‘madi.");
  return { files, importedScripts, skippedScripts, summary };
}

function safeArchivePath(path) {
  if (typeof path !== "string" || !path || path.length > 240 || path.includes("\\") || path.includes("\u0000")) return false;
  if (path.startsWith("/") || /^[A-Za-z]:/.test(path)) return false;
  return path.split("/").every((part) => part && part !== "." && part !== ".." && !part.startsWith("."));
}

export function safeReaRelativePath(path) {
  if (typeof path !== "string" || !path || path.length > 145 || path.includes("\\") || path.includes("\u0000")) return false;
  if (path.startsWith("/") || /^[A-Za-z]:/.test(path)) return false;
  const segments = path.split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || segment.startsWith("."))) return false;
  let decoded;
  try { decoded = path.split("/").map((segment) => decodeURIComponent(segment)); }
  catch { return false; }
  if (decoded.some((segment) => segment === "." || segment === ".." || segment.startsWith(".") || segment.includes("/") || segment.includes("\\"))) return false;
  const blockedSegments = new Set(["node_modules", ".git", "dist", "build", "coverage"]);
  if (decoded.some((segment) => blockedSegments.has(segment.toLowerCase()))) return false;
  const lower = decoded.at(-1).toLowerCase();
  const extension = lower.includes(".") ? lower.split(".").at(-1) : "";
  return ALLOWED_SCRIPT_EXTENSIONS.has(extension);
}

function optionalDigest(record) {
  const candidates = [
    record?.sha256,
    record?.source_sha256,
    record?.capture_sha256,
    record?.content?.sha256,
    record?.content?.source_sha256,
    record?.digest,
    record?.source?.sha256,
    record?.source?.digest?.sha256
  ];
  return candidates.find((value) => typeof value === "string" && /^[a-f0-9]{64}$/i.test(value))?.toLowerCase() || "";
}

export function normalizeReaScriptManifest(manifest) {
  const root = object(manifest);
  if (!root || !Array.isArray(root.scripts) || root.scripts.length > 5_000) {
    throw new Error("REA script export manifest.json ichida scripts ro‘yxati topilmadi.");
  }
  const scripts = root.scripts.map((item, index) => {
    const content = object(item?.content) || {};
    const state = cleanText(content.state || item?.state || "", 40);
    const relativePath = String(content.relative_path || item?.relative_path || item?.path || "");
    const safe = state !== "unavailable" && safeReaRelativePath(relativePath);
    const bytes = Number.isSafeInteger(content.bytes) ? content.bytes :
      Number.isSafeInteger(item?.byte_count) ? item.byte_count :
      Number.isSafeInteger(item?.size_bytes) ? item.size_bytes :
      Number.isSafeInteger(item?.bytes) ? item.bytes : null;
    return {
      index,
      state: state || (safe ? "exported" : "unavailable"),
      relativePath: safe ? relativePath : "",
      safe,
      reason: state === "unavailable" ? cleanText(content.reason || item?.reason || "REA source unavailable", 160) : "",
      url: safeWebUrl(item?.url || item?.source_url || ""),
      sha256: optionalDigest(item),
      bytes,
      layout: cleanText(content.layout || item?.layout || "", 80),
      layoutReason: cleanText(content.layout_reason || item?.layout_reason || "", 180),
      sourceKind: cleanText(item?.source?.kind || "", 60)
    };
  });
  return {
    scripts,
    total: scripts.length,
    sourceEvidenceId: safeEvidenceId(root.source_evidence_id || root.evidence_id),
    captureSha256: optionalDigest(root),
    captureKind: cleanText(root.capture_kind || "", 60),
    limitations: Array.isArray(root.limitations) ? root.limitations.slice(0, 14).map((item) => cleanText(item, 260)).filter(Boolean) : [],
    analysisInputPath: cleanText(root.analysis_input?.input_path || "", 260),
    manifestVersion: cleanText(root.version || root.schema_version || "", 80)
  };
}
