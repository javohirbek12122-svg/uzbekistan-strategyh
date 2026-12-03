const FALLBACK_HTML = "<!doctype html><html lang='uz'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'></head><body></body></html>";

const PREVIEW_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'; frame-src \'none\'">';

export function buildWorkspacePreview(files) {
  const source = files && typeof files === "object" && !Array.isArray(files) ? files : {};
  const hasHtml = Object.prototype.hasOwnProperty.call(source, "index.html");
  const hasHtm = Object.prototype.hasOwnProperty.call(source, "index.htm");
  const originalHtml = hasHtml ? source["index.html"] : hasHtm ? source["index.htm"] : FALLBACK_HTML;
  let html = typeof originalHtml === "string" && originalHtml.trim() ? originalHtml : FALLBACK_HTML;

  html = html
    .replace(/<base\\b[^>]*>/gi, "")
    .replace(/<meta\\b[^>]*http-equiv=["']refresh["'][^>]*>/gi, "")
    .replace(/<meta\\b[^>]*http-equiv=["']content-security-policy["'][^>]*>/gi, "")
    .replace(/<link\\b[^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi, "")
    .replace(/<script\\b[^>]*\\bsrc=["'][^"']+["'][^>]*>\\s*<\\/script>/gi, "")
    .replace(/<iframe\\b[\\s\\S]*?<\\/iframe>/gi, "<!-- Nested frames are disabled in TALQERIN preview. -->");

  const styles = [];
  const scripts = [];
  const unsupportedFiles = [];

  for (const [path, content] of Object.entries(source)) {
    if (path.startsWith("rea-evidence/") || typeof content !== "string") continue;
    if (/\\.css$/i.test(path)) {
      styles.push(content);
      continue;
    }
    if (/\\.(?:mjs|cjs|jsx|ts|tsx)$/i.test(path)) {
      unsupportedFiles.push(path);
      continue;
    }
    if (/\\.js$/i.test(path)) {
      if (/\\b(?:import|export)\\s/m.test(content)) unsupportedFiles.push(path);
      else scripts.push(content);
    }
  }

  const styleTag = `<style> ${styles.join("\\n").replace(/<\\/style/gi, "<\\\\/style")} </style>`;
  const scriptTag = `<script> ${scripts.join("\\n").replace(/<\\/script/gi, "<\\\\/script")} </script>`;

  if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, (head) => head + PREVIEW_CSP + styleTag);
  else html = PREVIEW_CSP + styleTag + html;
  if (/<\\/body>/i.test(html)) html = html.replace(/<\\/body>/i, scriptTag + "</body>");
  else html += scriptTag;

  return { document: html, unsupportedFiles };
}
