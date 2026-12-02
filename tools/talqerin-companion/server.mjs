import http from "node:http";
import { spawn } from "node:child_process";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { constants as fsConstants, existsSync } from "node:fs";
import {
  access, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, stat, writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  buildZip, isSafeReaPath, makeCompactEvidence, makeSafeExportManifest, sanitizeWebUrl,
} from "./lib.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(ROOT, "public");
const APP_DATA = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "TALQERIN", "Companion");
const PROFILES = path.join(APP_DATA, "profiles");
const ARTIFACTS = path.join(APP_DATA, "artifacts");
const MAX_CLI_STDOUT = 48 * 1024 * 1024;
const MAX_CLI_STDERR = 32 * 1024;
const MAX_JSON_BODY = 32 * 1024;
const ARTIFACT_RETENTION = 8;
const SESSION_TOKEN = randomBytes(32);
const artifactIndex = new Map();

let server;
let siteOrigin = "";
let siteHost = "";
let browserSession = null;
let reaInstall = null;
let latestTargets = new Map();

function log(message) {
  process.stdout.write("[TALQERIN] " + message + "\n");
}

function supportedNode() {
  const [major, minor, patch] = process.versions.node.split(".").map(Number);
  if (major === 22) return minor > 23 || (minor === 23 && patch >= 4);
  if (major === 24) return minor > 22 || (minor === 22 && patch >= 1);
  if (major > 26) return true;
  if (major === 26) return minor > 12 || (minor === 12 && patch >= 1);
  return false;
}

function addReaCandidate(set, prefix) {
  if (typeof prefix !== "string" || !prefix) return;
  set.add(path.join(prefix, "node_modules", "rea-agents", "scripts", "rea.mjs"));
}

async function findReaInstall() {
  const candidates = new Set();
  if (process.env.NPM_CONFIG_PREFIX) addReaCandidate(candidates, process.env.NPM_CONFIG_PREFIX);
  if (process.env.APPDATA) addReaCandidate(candidates, path.join(process.env.APPDATA, "npm"));
  if (process.env.LOCALAPPDATA) addReaCandidate(candidates, path.join(process.env.LOCALAPPDATA, "Programs", "nodejs"));
  if (process.env.ProgramFiles) addReaCandidate(candidates, path.join(process.env.ProgramFiles, "nodejs"));
  if (process.env["ProgramFiles(x86)"]) addReaCandidate(candidates, path.join(process.env["ProgramFiles(x86)"], "nodejs"));

  for (const entry of (process.env.PATH || "").split(path.delimiter)) {
    const clean = entry.replace(/^"|"$/g, "");
    if (!clean) continue;
    addReaCandidate(candidates, clean);
    const parent = path.dirname(clean);
    if (parent !== clean) addReaCandidate(candidates, parent);
  }

  const home = os.homedir();
  for (const prefix of [
    path.join(home, ".npm-global"),
    path.join(home, "AppData", "Roaming", "npm"),
    "/usr/local/lib",
    "/usr/lib",
    "/opt/homebrew/lib",
  ]) addReaCandidate(candidates, prefix);

  for (const entrypoint of candidates) {
    try {
      await access(entrypoint, fsConstants.R_OK);
      const packagePath = path.resolve(path.dirname(entrypoint), "..", "package.json");
      const packageInfo = JSON.parse(await readFile(packagePath, "utf8"));
      if (packageInfo.name !== "rea-agents") continue;
      const repository = typeof packageInfo.repository === "string"
        ? packageInfo.repository
        : packageInfo.repository?.url;
      if (typeof repository !== "string") continue;
      let canonicalRepository = repository.trim().toLowerCase();
      if (canonicalRepository.startsWith("git+")) canonicalRepository = canonicalRepository.slice(4);
      if (canonicalRepository.endsWith(".git")) canonicalRepository = canonicalRepository.slice(0, -4);
      if (canonicalRepository.endsWith("/")) canonicalRepository = canonicalRepository.slice(0, -1);
      if (canonicalRepository !== "https://github.com/morluto/rea") continue;
      const version = String(packageInfo.version || "");
      const major = Number(version.split(".")[0]);
      if (!Number.isFinite(major) || major < 7) continue;
      return { entrypoint, version, packagePath };
    } catch {
      // Try the next known npm global prefix.
    }
  }
  return null;
}

function detectChromium() {
  const candidates = [
    path.join(process.env.ProgramFiles || "C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env.LOCALAPPDATA || "", "Google", "Chrome", "Application", "chrome.exe"),
    path.join(process.env.ProgramFiles || "C:\\Program Files", "Microsoft", "Edge", "Application", "msedge.exe"),
    path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Microsoft", "Edge", "Application", "msedge.exe"),
    path.join(process.env.LOCALAPPDATA || "", "Microsoft", "Edge", "Application", "msedge.exe"),
    path.join(process.env.ProgramFiles || "C:\\Program Files", "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
    path.join(process.env.LOCALAPPDATA || "", "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
  ];
  return candidates.find((candidate) => candidate && path.isAbsolute(candidate) && existsSync(candidate)) || null;
}

function constantTimeToken(received) {
  if (typeof received !== "string" || !/^[a-f0-9]{64}$/i.test(received)) return false;
  const value = Buffer.from(received, "hex");
  return value.length === SESSION_TOKEN.length && timingSafeEqual(value, SESSION_TOKEN);
}

function sendJson(response, status, value) {
  const body = Buffer.from(JSON.stringify(value));
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(body);
}

function sendError(response, status, message) {
  sendJson(response, status, { ok: false, error: message });
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_JSON_BODY) throw new Error("Request body is too large.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function checkHost(request) {
  return request.headers.host === siteHost;
}

function checkOrigin(request, required = false) {
  const origin = request.headers.origin;
  if (required && origin !== siteOrigin) return false;
  return !origin || origin === siteOrigin;
}

function checkApiRequest(request) {
  if (!checkHost(request) || !checkOrigin(request, true)) return false;
  if (request.headers["sec-fetch-site"] && request.headers["sec-fetch-site"] !== "same-origin") return false;
  return constantTimeToken(request.headers["x-talqerin-token"]);
}

function checkDownloadRequest(request) {
  if (!checkHost(request) || !checkOrigin(request, false)) return false;
  if (request.headers["sec-fetch-site"] && request.headers["sec-fetch-site"] !== "same-origin") return false;
  return constantTimeToken(request.headers["x-talqerin-token"]);
}

function staticHeaders(type) {
  return {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), usb=()",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
}

async function serveStatic(response, fileName, contentType) {
  try {
    const data = await readFile(path.join(ASSETS, fileName));
    response.writeHead(200, { ...staticHeaders(contentType), "Content-Length": data.length });
    response.end(data);
  } catch {
    sendError(response, 404, "File topilmadi.");
  }
}

function runRea(args, { cwd, timeoutMs = 45_000, maxStdout = 2 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    if (!reaInstall) return reject(new Error("REA CLI 7.x topilmadi."));
    const child = spawn(process.execPath, [reaInstall.entrypoint, ...args], {
      cwd,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        NO_COLOR: "1",
        FORCE_COLOR: "0",
        CI: "1",
      },
    });
    const stdout = [];
    const stderr = [];
    let stdoutBytes = 0;
    let stderrBytes = 0;
    let settled = false;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeoutMs);

    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(result);
    };

    child.stdout.on("data", (chunk) => {
      stdoutBytes += chunk.length;
      if (stdoutBytes > maxStdout) {
        child.kill();
        finish(new Error("REA output 48 MB limitidan oshdi."));
        return;
      }
      stdout.push(chunk);
    });
    child.stderr.on("data", (chunk) => {
      const remaining = MAX_CLI_STDERR - stderrBytes;
      if (remaining <= 0) return;
      const selected = chunk.subarray(0, remaining);
      stderr.push(selected);
      stderrBytes += selected.length;
    });
    child.on("error", () => finish(new Error("REA CLI ishga tushmadi. REA 7.x o‘rnatilganini tekshiring.")));
    child.on("close", (code) => {
      if (timedOut) return finish(new Error("REA jarayoni vaqt limitidan oshdi."));
      if (code !== 0) return finish(new Error("REA command failed (exit " + code + "). Capture saqlanmadi."));
      finish(null, {
        stdout: Buffer.concat(stdout).toString("utf8").replace(/^\uFEFF/, ""),
        stderr: Buffer.concat(stderr).toString("utf8"),
      });
    });
  });
}

function unwrapTargets(raw) {
  let parsed;
  try { parsed = JSON.parse(raw); }
  catch { throw new Error("REA target list JSON formatida emas."); }
  const queue = [parsed];
  const seen = new Set();
  let visited = 0;
  while (queue.length && visited < 1000) {
    const candidate = queue.shift();
    if (!candidate || typeof candidate !== "object" || seen.has(candidate)) continue;
    seen.add(candidate);
    visited += 1;
    if (Array.isArray(candidate.targets)) return candidate.targets;
    for (const key of ["normalized_result", "result", "data", "evidence"]) {
      const nested = candidate[key];
      if (nested && typeof nested === "object") queue.push(nested);
    }
  }
  throw new Error("REA target list ichida targets topilmadi.");
}

async function ensureRea() {
  reaInstall = await findReaInstall();
  if (!reaInstall) {
    throw new Error("REA CLI topilmadi. PowerShell’da npm install --global rea-agents@7.0.0 buyrug‘ini bajaring, so‘ng Companion’ni qayta ishga tushiring.");
  }
  return reaInstall;
}

async function listBrowserTargets() {
  if (!browserSession) throw new Error("Avval izolyatsiyalangan Chrome oynasini oching.");
  await ensureRea();
  const result = await runRea(["list-browser-targets", browserSession.endpoint, "--json"], {
    timeoutMs: 20_000,
    maxStdout: 2 * 1024 * 1024,
  });
  const targets = unwrapTargets(result.stdout)
    .filter((target) => target && typeof target.target_id === "string" && target.type === "page")
    .map((target) => {
      const safeUrl = sanitizeWebUrl(target.url);
      if (!safeUrl || !/^[A-Za-z0-9_-]{4,180}$/.test(target.target_id)) return null;
      return {
        id: target.target_id,
        title: String(target.title || "Untitled page").slice(0, 140),
        url: safeUrl,
        origin: (() => { try { return new URL(safeUrl).origin; } catch { return ""; } })(),
      };
    })
    .filter(Boolean);

  latestTargets = new Map(targets.map((target) => [target.id, target]));
  return targets;
}

async function waitForDevTools(profileDirectory, child) {
  const activePortFile = path.join(profileDirectory, "DevToolsActivePort");
  const deadline = Date.now() + 18_000;
  while (Date.now() < deadline) {
    if (!child.pid || child.exitCode !== null) throw new Error("Chrome yopildi yoki ishga tushmadi.");
    try {
      const text = await readFile(activePortFile, "utf8");
      const port = Number(text.split(/\r?\n/u)[0]);
      if (Number.isInteger(port) && port > 0 && port <= 65535) {
        const endpoint = "http://127.0.0.1:" + port;
        const response = await fetch(endpoint + "/json/version", { signal: AbortSignal.timeout(1200) });
        if (response.ok) return endpoint;
      }
    } catch {
      // Chrome writes DevToolsActivePort after its isolated profile starts.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Chrome CDP endpoint 18 soniya ichida tayyor bo‘lmadi.");
}

async function startBrowser() {
  if (process.platform !== "win32") throw new Error("Birinchi Companion versiyasi Windows 10/11 uchun.");
  if (browserSession) return { endpoint: browserSession.endpoint, browser: browserSession.browserName };
  const executable = detectChromium();
  if (!executable) throw new Error("Chrome, Edge yoki Brave topilmadi.");
  const profileId = randomUUID();
  const profileDirectory = path.join(PROFILES, profileId);
  await mkdir(profileDirectory, { recursive: true });
  const browserName = path.basename(executable, ".exe");
  const child = spawn(executable, [
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    "--user-data-dir=" + profileDirectory,
    "--no-first-run",
    "--no-default-browser-check",
    "--new-window",
    "about:blank",
  ], { windowsHide: false, stdio: "ignore" });

  child.once("error", () => {});
  try {
    const endpoint = await waitForDevTools(profileDirectory, child);
    browserSession = { child, endpoint, profileDirectory, browserName, pid: child.pid };
    latestTargets = new Map();
    child.on("exit", () => {
      if (browserSession?.child === child) {
        browserSession = null;
        latestTargets = new Map();
      }
      setTimeout(() => {
        void rm(profileDirectory, { recursive: true, force: true }).catch(() => {});
      }, 1500).unref();
    });
    return { endpoint, browser: browserName };
  } catch (error) {
    if (child.pid) {
      const killer = spawn("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
      killer.on("error", () => {});
    }
    await rm(profileDirectory, { recursive: true, force: true });
    throw error;
  }
}

async function stopBrowser() {
  if (!browserSession) return { stopped: false, message: "Chrome Companion tomonidan ochilmagan." };
  const current = browserSession;
  browserSession = null;
  latestTargets = new Map();
  if (current.pid && process.platform === "win32") {
    await new Promise((resolve) => {
      const killer = spawn("taskkill.exe", ["/PID", String(current.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
      const timer = setTimeout(() => {
        killer.kill();
        resolve();
      }, 8000);
      killer.on("error", () => { clearTimeout(timer); resolve(); });
      killer.on("close", () => { clearTimeout(timer); resolve(); });
    });
  } else {
    current.child.kill();
  }
  await rm(current.profileDirectory, { recursive: true, force: true }).catch(() => {});
  return { stopped: true, message: "Companion ochgan Chrome oynasi va vaqtinchalik profil yopildi." };
}

async function readSafeExportFiles(exportDirectory) {
  const manifestPath = path.join(exportDirectory, "manifest.json");
  const manifestStat = await lstat(manifestPath);
  if (!manifestStat.isFile() || manifestStat.isSymbolicLink() || manifestStat.size > 512_000) {
    throw new Error("REA manifest xavfsiz yoki 512 KB limitiga mos emas.");
  }

  const parsed = JSON.parse(await readFile(manifestPath, "utf8"));
  const safeManifest = makeSafeExportManifest(parsed);
  const filesRoot = path.join(exportDirectory, "files");
  const fileEntries = [];
  const imported = [];
  const skipped = [];
  let totalBytes = 0;

  for (const record of safeManifest.scripts) {
    if (record.content.state !== "exported") {
      skipped.push({ path: record.url || "unavailable source", reason: record.content.reason });
      continue;
    }
    const relativePath = record.content.relative_path;
    if (!isSafeReaPath(relativePath)) {
      skipped.push({ path: "unsafe source path", reason: "Path allowlist rad etdi." });
      continue;
    }
    if (imported.length >= 22) {
      skipped.push({ path: relativePath, reason: "22 source import limiti." });
      continue;
    }

    const sourcePath = path.join(filesRoot, ...relativePath.split("/"));
    try {
      const sourceStat = await lstat(sourcePath);
      if (!sourceStat.isFile() || sourceStat.isSymbolicLink() || sourceStat.size > 14_000) {
        skipped.push({ path: relativePath, reason: "Source matnli UTF-8 yoki 14 KB limitiga mos emas." });
        continue;
      }
      const resolved = await realpath(sourcePath);
      const rootResolved = await realpath(filesRoot);
      if (!resolved.startsWith(rootResolved + path.sep)) {
        skipped.push({ path: relativePath, reason: "Source export papkasidan tashqariga chiqadi." });
        continue;
      }
      if (totalBytes + sourceStat.size > 200_000) {
        skipped.push({ path: relativePath, reason: "200 KB umumiy import limiti." });
        continue;
      }
      const bytes = await readFile(sourcePath);
      if (bytes.includes(0)) {
        skipped.push({ path: relativePath, reason: "Binary source import qilinmaydi." });
        continue;
      }
      if (bytes.length !== record.content.bytes) {
        skipped.push({ path: relativePath, reason: "Manifest byte count mos kelmadi." });
        continue;
      }
      const digest = createHash("sha256").update(bytes).digest("hex");
      if (digest !== record.content.sha256) {
        skipped.push({ path: relativePath, reason: "SHA-256 digest mos kelmadi." });
        continue;
      }
      try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        skipped.push({ path: relativePath, reason: "Source UTF-8 matn emas." });
        continue;
      }
      fileEntries.push({ name: "files/" + relativePath, data: bytes });
      imported.push({ path: relativePath, bytes: bytes.length });
      totalBytes += bytes.length;
    } catch {
      skipped.push({ path: relativePath, reason: "Export papkasida source topilmadi." });
    }
  }

  if (!imported.length) return { zip: null, imported, skipped, manifestScripts: safeManifest.scripts.length };

  const manifestText = JSON.stringify(safeManifest, null, 2);
  const zip = buildZip([
    { name: "manifest.json", data: Buffer.from(manifestText, "utf8") },
    ...fileEntries,
  ]);
  return { zip, imported, skipped, manifestScripts: safeManifest.scripts.length };
}

async function createCaptureArtifacts(body) {
  if (!browserSession) throw new Error("Izolyatsiyalangan Chrome ochilmagan.");
  if (body?.authorized !== true || body?.secretsAcknowledged !== true) {
    throw new Error("Ruxsat va maxfiy ma’lumotlar haqidagi ikki tasdiq majburiy.");
  }
  const projectId = String(body.projectId || "");
  if (!/^0[0-4][0-9]$|^050$/.test(projectId) || Number(projectId) < 1 || Number(projectId) > 50) {
    throw new Error("TALQERIN loyiha raqami 001–050 oralig‘ida bo‘lsin.");
  }
  const targetId = String(body.targetId || "");
  if (!/^[A-Za-z0-9_-]{4,180}$/.test(targetId) || !latestTargets.has(targetId)) {
    throw new Error("Target ro‘yxatdan tanlanmagan yoki eskirgan. Targetlarni qayta yangilang.");
  }
  const observationMs = Number(body.observationMs ?? 1000);
  if (!Number.isInteger(observationMs) || observationMs < 0 || observationMs > 5000) {
    throw new Error("Observation 0–5000 ms oralig‘ida bo‘lsin.");
  }

  await ensureRea();
  const refreshed = await listBrowserTargets();
  const target = refreshed.find((item) => item.id === targetId);
  if (!target) throw new Error("Tanlangan target Chrome’da endi mavjud emas.");
  const workDirectory = await mkdtemp(path.join(os.tmpdir(), "talqerin-rea-capture-"));
  const capturePath = path.join(workDirectory, "capture.json");
  const exportDirectory = path.join(workDirectory, "exported-scripts");
  const artifactId = randomUUID();
  const artifactDirectory = path.join(ARTIFACTS, artifactId);

  try {
    const inspection = await runRea([
      "inspect-web-page",
      browserSession.endpoint,
      targetId,
      "--observation-ms",
      String(observationMs),
      "--include-script-sources",
      "--json",
    ], {
      cwd: workDirectory,
      timeoutMs: 90_000,
      maxStdout: MAX_CLI_STDOUT,
    });

    await writeFile(capturePath, inspection.stdout, { mode: 0o600 });
    const compact = makeCompactEvidence(inspection.stdout);
    await runRea([
      "export-web-scripts",
      capturePath,
      exportDirectory,
      "--json",
    ], {
      cwd: workDirectory,
      timeoutMs: 90_000,
      maxStdout: 4 * 1024 * 1024,
    });

    const exportFiles = await readSafeExportFiles(exportDirectory);
    await mkdir(artifactDirectory, { recursive: true });
    const evidencePath = path.join(artifactDirectory, "REA-EVIDENCE.json");
    await writeFile(evidencePath, JSON.stringify(compact, null, 2), { mode: 0o600 });

    let zipPath = null;
    if (exportFiles.zip) {
      zipPath = path.join(artifactDirectory, "REA-SCRIPTS.zip");
      await writeFile(zipPath, exportFiles.zip, { mode: 0o600 });
    }

    const result = {
      id: artifactId,
      projectId,
      target: { title: target.title, url: target.url, origin: target.origin },
      evidence: compact,
      importedScriptCount: exportFiles.imported.length,
      skippedScriptCount: exportFiles.skipped.length,
      manifestScriptCount: exportFiles.manifestScripts,
      evidenceUrl: "/download/" + artifactId + "/evidence",
      zipUrl: zipPath ? "/download/" + artifactId + "/scripts" : null,
      workbenchUrl: "https://javohirbek12122-svg.github.io/uzbekistan-strategyh/#studio/" + projectId,
      createdAt: new Date().toISOString(),
    };
    artifactIndex.set(artifactId, { evidencePath, zipPath, createdAt: Date.now(), result });
    await pruneArtifacts();
    return result;
  } catch (error) {
    await rm(artifactDirectory, { recursive: true, force: true }).catch(() => {});
    throw error;
  } finally {
    await rm(workDirectory, { recursive: true, force: true });
  }
}

async function pruneArtifacts() {
  const onDisk = await readdir(ARTIFACTS, { withFileTypes: true }).catch(() => []);
  for (const entry of onDisk) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(ARTIFACTS, entry.name);
    const info = await stat(directory).catch(() => null);
    if (info && Date.now() - info.mtimeMs > 24 * 60 * 60 * 1000) {
      await rm(directory, { recursive: true, force: true }).catch(() => {});
      artifactIndex.delete(entry.name);
    }
  }
  const entries = [...artifactIndex.entries()].sort((a, b) => b[1].createdAt - a[1].createdAt);
  for (const [id, record] of entries.slice(ARTIFACT_RETENTION)) {
    artifactIndex.delete(id);
    await rm(path.dirname(record.evidencePath), { recursive: true, force: true }).catch(() => {});
  }
}

async function sendDownload(response, record, type) {
  const filePath = type === "evidence" ? record.evidencePath : record.zipPath;
  if (!filePath) return sendError(response, 404, "Bu capture uchun import qilinadigan source ZIP topilmadi.");
  try {
    const data = await readFile(filePath);
    const filename = type === "evidence" ? "REA-EVIDENCE.json" : "REA-SCRIPTS.zip";
    response.writeHead(200, {
      "Content-Type": type === "evidence" ? "application/json; charset=utf-8" : "application/zip",
      "Content-Length": data.length,
      "Content-Disposition": 'attachment; filename="' + filename + '"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    });
    response.end(data);
  } catch {
    sendError(response, 404, "Artifact topilmadi yoki muddati tugagan.");
  }
}

async function handleRequest(request, response) {
  if (!checkHost(request)) return sendError(response, 421, "Local Companion faqat 127.0.0.1 hostiga xizmat qiladi.");

  const pathname = new URL(request.url || "/", siteOrigin).pathname;

  if (request.method === "GET" && pathname === "/") {
    return serveStatic(response, "index.html", "text/html; charset=utf-8");
  }
  if (request.method === "GET" && pathname === "/app.css") {
    return serveStatic(response, "app.css", "text/css; charset=utf-8");
  }
  if (request.method === "GET" && pathname === "/app.js") {
    return serveStatic(response, "app.js", "text/javascript; charset=utf-8");
  }
  if (request.method === "GET" && pathname === "/api/bootstrap") {
    if (!checkHost(request) || !checkOrigin(request, false)) return sendError(response, 403, "Origin rad etildi.");
    if (request.headers["sec-fetch-site"] && request.headers["sec-fetch-site"] !== "same-origin") {
      return sendError(response, 403, "Cross-site request rad etildi.");
    }
    const install = await findReaInstall();
    reaInstall = install;
    return sendJson(response, 200, {
      token: SESSION_TOKEN.toString("hex"),
      nodeVersion: process.versions.node,
      nodeReady: supportedNode(),
      reaVersion: install?.version || null,
      reaReady: Boolean(install),
      browserRunning: Boolean(browserSession),
      platform: process.platform,
    });
  }

  if (pathname.startsWith("/download/") && request.method === "GET") {
    if (!checkDownloadRequest(request)) return sendError(response, 403, "Download uchun local token tasdiqlanmadi.");
    if (!checkDownloadRequest(request)) return sendError(response, 403, "Download uchun local token tasdiqlanmadi.");
    const match = /^\/download\/([0-9a-f-]{36})\/(evidence|scripts)$/i.exec(pathname);
    if (!match) return sendError(response, 404, "Download manzili topilmadi.");
    const record = artifactIndex.get(match[1]);
    if (!record) return sendError(response, 404, "Artifact mavjud emas yoki muddati tugagan.");
    return sendDownload(response, record, match[2]);
  }

  if (pathname.startsWith("/api/") && request.method === "POST") {
    if (!checkApiRequest(request)) return sendError(response, 403, "Mahalliy xavfsizlik tokeni yoki Origin tasdiqlanmadi.");
    let body;
    try {
      body = await readJson(request);
    } catch {
      return sendError(response, 400, "JSON so‘rovi noto‘g‘ri yoki haddan tashqari katta.");
    }

    try {
      if (pathname === "/api/browser/start") {
        const started = await startBrowser();
        return sendJson(response, 200, { ok: true, ...started });
      }
      if (pathname === "/api/browser/targets") {
        const targets = await listBrowserTargets();
        return sendJson(response, 200, { ok: true, targets });
      }
      if (pathname === "/api/browser/capture") {
        const result = await createCaptureArtifacts(body);
        return sendJson(response, 200, { ok: true, ...result });
      }
      if (pathname === "/api/browser/stop") {
        const result = await stopBrowser();
        return sendJson(response, 200, { ok: true, ...result });
      }
      return sendError(response, 404, "API endpoint topilmadi.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Noma’lum xato.";
      return sendError(response, 400, message.slice(0, 360));
    }
  }

  return sendError(response, 404, "Route topilmadi.");
}

async function main() {
  if (process.platform !== "win32") {
    process.stderr.write("TALQERIN Local Companion hozircha Windows 10/11 uchun.\n");
    process.exitCode = 1;
    return;
  }
  if (!supportedNode()) {
    process.stderr.write("Node.js versiyasi mos emas. Node.js 22.23.4+, 24.22.1+ yoki 26.12.1+ o‘rnating.\n");
    process.exitCode = 1;
    return;
  }

  await mkdir(PROFILES, { recursive: true });
  await mkdir(ARTIFACTS, { recursive: true });
  await pruneArtifacts();
  server = http.createServer((request, response) => {
    void handleRequest(request, response).catch(() => sendError(response, 500, "Local Companion ichki xatosi."));
  });

  server.listen(0, "127.0.0.1", () => {
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : null;
    if (!port) {
      process.stderr.write("Local port ochilmadi.\n");
      process.exitCode = 1;
      return;
    }
    siteHost = "127.0.0.1:" + port;
    siteOrigin = "http://" + siteHost;
    const url = siteOrigin + "/";
    log("Local-only server: " + url);
    log("CDP remote debugging loopback (127.0.0.1) bilan cheklangan.");
    if (!detectChromium()) log("Chrome/Edge/Brave topilmadi; brauzer o‘rnatilgach qayta ishga tushiring.");
    void findReaInstall().then((install) => {
      reaInstall = install;
      log(install ? "REA CLI " + install.version + " topildi." : "REA CLI topilmadi. Rasmiy REA paketini alohida o‘rnating.");
    });
    const launcher = spawn("rundll32.exe", ["url.dll,FileProtocolHandler", url], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    launcher.on("error", () => log("Local panel avtomatik ochilmadi. URL’ni terminaldan nusxalab brauzerda oching: " + url));
    launcher.unref();
  });

  const shutdown = () => {
    log("Local Companion serveri to‘xtatildi. Chrome oynasi avtomatik yopilmaydi.");
    server?.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

await main();
