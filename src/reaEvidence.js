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
  const keys = ["structuredContent", "result", "evidence", "data", "capture", "inspection", "payload", "output", "record"];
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
  const scenario = inspection ? null : findScenario(candidates);
  const operation = cleanText(
    root.operation || root.parent_operation || inspection?.parent_operation ||
    scenario?.operation || scenario?.parent_operation || "",
    80
  );
  const allowedOperation = operation === "inspect_web_page" || operation === "capture_browser_scenario";
  if (!allowedOperation || (!inspection && !scenario)) {
    throw new Error("REA Evidence tanilmadi. inspect_web_page yoki capture_browser_scenario’ning to‘liq Evidence JSON faylini kiriting.");
  }

  const target = inspection?.target || scenario?.target || scenario?.page || {};
  const scriptItems = Array.isArray(inspection?.scripts?.items) ? inspection.scripts.items : [];
  const frameItems = Array.isArray(inspection?.frames) ? inspection.frames : [];
  const resourceItems = Array.isArray(inspection?.resources) ? inspection.resources : [];
  const networkItems = Array.isArray(inspection?.network?.requests) ? inspection.network.requests : [];
  const consoleItems = Array.isArray(inspection?.console?.events) ? inspection.console.events : [];
  const workerItems = Array.isArray(inspection?.workers) ? inspection.workers : [];
  const domItems = Array.isArray(inspection?.dom?.nodes) ? inspection.dom.nodes : [];
  const axItems = Array.isArray(inspection?.accessibility?.nodes) ? inspection.accessibility.nodes : [];
  const scenarioSteps = scenario?.steps || scenario?.actions || scenario?.scenario?.steps || scenario?.scenario?.actions || [];
  const limitations = Array.isArray(inspection?.limitations)
    ? inspection.limitations
    : Array.isArray(scenario?.limitations) ? scenario.limitations : [];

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
  const targetUrl = safeWebUrl(target.url || scenario?.target_url || scenario?.url || "");
  const title = cleanText(target.title || scenario?.title || "", 180);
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
      frames: frameItems.length,
      domNodes: count(domItems) || Number(inspection?.dom?.total_nodes) || 0,
      accessibilityNodes: Number(inspection?.accessibility?.total_nodes) || axItems.length,
      scripts: Number(inspection?.scripts?.total) || scriptItems.length,
      resources: resourceItems.length,
      networkRequests: networkItems.length,
      consoleEvents: consoleItems.length,
      workers: workerItems.length,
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

export function safeReaRelativePath(path) {
  if (typeof path !== "string" || !path || path.length > 180 || path.includes("\\") || path.includes("\u0000")) return false;
  if (path.startsWith("/") || /^[A-Za-z]:/.test(path)) return false;
  const segments = path.split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || segment.startsWith("."))) return false;
  let decoded;
  try { decoded = path.split("/").map((segment) => decodeURIComponent(segment)); }
  catch { return false; }
  if (decoded.some((segment) => segment === "." || segment === ".." || segment.startsWith(".") || segment.includes("/") || segment.includes("\\"))) return false;
  const lower = decoded.at(-1).toLowerCase();
  if (["node_modules", ".git", "dist", "build", "coverage"].includes(lower)) return false;
  const extension = lower.includes(".") ? lower.split(".").at(-1) : "";
  return ALLOWED_SCRIPT_EXTENSIONS.has(extension);
}

function optionalDigest(record) {
  const candidates = [
    record?.sha256,
    record?.source_sha256,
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
    const relativePath = String(item?.relative_path || item?.path || "");
    const safe = safeReaRelativePath(relativePath);
    return {
      index,
      relativePath: safe ? relativePath : "",
      safe,
      url: safeWebUrl(item?.url || item?.source_url || ""),
      sha256: optionalDigest(item),
      bytes: Number.isSafeInteger(item?.byte_count) ? item.byte_count :
        Number.isSafeInteger(item?.size_bytes) ? item.size_bytes :
        Number.isSafeInteger(item?.bytes) ? item.bytes : null,
      layout: cleanText(item?.layout || "", 80),
      layoutReason: cleanText(item?.layout_reason || "", 180)
    };
  });
  return {
    scripts,
    total: scripts.length,
    sourceEvidenceId: safeEvidenceId(root.source_evidence_id || root.evidence_id),
    captureSha256: optionalDigest(root.capture || root.input || {}),
    manifestVersion: cleanText(root.version || root.schema_version || "", 80)
  };
}
