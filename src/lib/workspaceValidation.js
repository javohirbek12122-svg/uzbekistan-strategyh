const ALLOWED_EXTENSIONS = new Set([
  "html", "htm", "css", "js", "mjs", "cjs", "jsx", "ts", "tsx",
  "json", "md", "svg", "xml", "txt"
]);

export const WORKSPACE_LIMITS = Object.freeze({
  maxFiles: 30,
  maxImportedFileBytes: 14_000,
  maxProjectBytes: 280_000,
  maxLocalProjectBytes: 330_000
});

const WINDOWS_RESERVED_NAMES = /^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;

export function isSafeWorkspacePath(path) {
  if (
    typeof path !== "string" ||
    !path ||
    path.length > 160 ||
    path.startsWith("/") ||
    path.includes("\\") ||
    /[\u0000-\u001f\u007f<>:"|?*]/.test(path)
  ) return false;

  const parts = path.split("/");
  if (parts.some((part) =>
    !part ||
    part === "." ||
    part === ".." ||
    part.startsWith(".") ||
    part.endsWith(".") ||
    part.endsWith(" ") ||
    ["node_modules", ".git", "dist", "build", "coverage", "__proto__", "prototype", "constructor"].includes(part.toLowerCase())
  )) return false;

  const leaf = parts.at(-1).toLowerCase();
  const extension = leaf.includes(".") ? leaf.split(".").at(-1) : "";
  const baseName = leaf.split(".")[0];
  if (WINDOWS_RESERVED_NAMES.test(baseName)) return false;
  if (["__proto__", "prototype", "constructor"].includes(baseName)) return false;
  if (baseName === ".env" || leaf.startsWith(".env.") || leaf.endsWith(".env")) return false;
  return ALLOWED_EXTENSIONS.has(extension);
}

export function validateWorkspaceFiles(value, {
  maxFileBytes = WORKSPACE_LIMITS.maxProjectBytes,
  maxProjectBytes = WORKSPACE_LIMITS.maxProjectBytes,
  maxFiles = WORKSPACE_LIMITS.maxFiles
} = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "Workspace fayllari obyekt formatida bo‘lishi kerak." };
  }

  const entries = Object.entries(value);
  if (!entries.length || entries.length > maxFiles) {
    return { ok: false, error: "Workspace 1–30 ta fayldan iborat bo‘lishi kerak." };
  }

  const files = {};
  const normalizedPaths = new Set();
  let totalBytes = 0;
  const encoder = new TextEncoder();

  for (const [path, content] of entries) {
    if (!isSafeWorkspacePath(path)) {
      return { ok: false, error: "Workspace ichida ruxsat etilmagan fayl yo‘li mavjud: " + path };
    }
    if (typeof content !== "string") {
      return { ok: false, error: path + " faylining mazmuni matn bo‘lishi kerak." };
    }

    const normalizedPath = path.normalize("NFC").toLocaleLowerCase("en-US");
    if (normalizedPaths.has(normalizedPath)) {
      return { ok: false, error: "Bir xil nomli yoki faqat registri bilan farqlanadigan fayllar bo‘lmasligi kerak: " + path };
    }
    normalizedPaths.add(normalizedPath);

    const bytes = encoder.encode(content).byteLength;
    if (bytes > maxFileBytes) {
      return {
        ok: false,
        error: path + " fayli " + Math.ceil(maxFileBytes / 1000) + " KB limitidan oshdi."
      };
    }
    totalBytes += bytes;
    if (totalBytes > maxProjectBytes) {
      return {
        ok: false,
        error: "Workspace fayllarining jami hajmi " + Math.ceil(maxProjectBytes / 1000) + " KB limitidan oshdi."
      };
    }
    files[path] = content;
  }

  if (!Object.prototype.hasOwnProperty.call(files, "index.html") &&
      !Object.prototype.hasOwnProperty.call(files, "index.htm")) {
    return { ok: false, error: "Workspace ichida index.html yoki index.htm asosiy fayli bo‘lishi kerak." };
  }

  return { ok: true, files, totalBytes };
}

const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i,
  /\\b(?:sb_secret_|gsk_|sk-)[A-Za-z0-9_-]{10,}/i,
  /\\bgh[pousr]_[A-Za-z0-9]{20,}/i,
  /\\bgithub_pat_[A-Za-z0-9_]{20,}/i,
  /\\bxox[baprs]-[A-Za-z0-9-]{10,}/i,
  /\\bAKIA[0-9A-Z]{16}\\b/,
  /\\bAIza[0-9A-Za-z_-]{25,}/,
  /\\bBearer\\s+[A-Za-z0-9._~+/-]{24,}/i,
  /\\bservice_role\\b/i
];

export function containsSensitiveMaterial(value) {
  if (typeof value !== "string") return false;
  return SECRET_PATTERNS.some((pattern) => pattern.test(value));
}
