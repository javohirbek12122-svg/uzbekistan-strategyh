import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
const WorkbenchCodeEditor = lazy(() => import("./WorkbenchCodeEditor.jsx"));
import { projects } from "./data/projects.js";
import { supabase } from "./lib/supabase.js";
import { importReaScriptExportZip, summarizeReaCapture } from "./reaEvidence.js";
import { buildProposalDiff } from "./lib/proposalDiff.js";
import { buildWorkspacePreview } from "./lib/workspacePreview.js";
import { readZipEntryText } from "./lib/workspaceArchive.js";
import {
  WORKSPACE_LIMITS,
  containsSensitiveMaterial,
  isSafeWorkspacePath,
  validateWorkspaceFiles
} from "./lib/workspaceValidation.js";
import "./project-workbench.css";

const MAX_FILES = WORKSPACE_LIMITS.maxFiles;
const MAX_FILE_CHARS = WORKSPACE_LIMITS.maxImportedFileBytes;
const MAX_PROJECT_CHARS = WORKSPACE_LIMITS.maxProjectBytes;
const MAX_LOCAL_CHARS = WORKSPACE_LIMITS.maxLocalProjectBytes;
const safePath = isSafeWorkspacePath;

function validateLocalFiles(files) {
  return validateWorkspaceFiles(files, {
    maxFileBytes: MAX_LOCAL_CHARS,
    maxProjectBytes: MAX_LOCAL_CHARS
  });
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
function starterFiles(project) {
  const title = escapeHtml(project.title);
  const goal = escapeHtml(project.goal || "Loyiha maqsadini shu yerda aniqlang.");
  const test = escapeHtml(project.test || "Qabul mezonlarini shu yerda tekshiring.");
  const steps = (project.steps || []).map((step, index) => `<li><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtml(step)}</li>`).join("\n");
  return {
    "index.html": `<!doctype html>
<html lang="uz">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b0d0a">
  <title>${title} — TALQERIN LAB</title>
  <link rel="stylesheet" href="./styles.css">
</head>
<body>
  <main class="shell">
    <header class="topline"><span>TALQERIN LAB / PROJECT ${project.id}</span><span>INDEPENDENT BUILD</span></header>
    <section class="hero">
      <p class="eyebrow">PRACTICAL PROJECT / ${escapeHtml(project.cat)}</p>
      <h1>${title}</h1>
      <p class="goal">${goal}</p>
      <form id="demo-form" class="demo-form">
        <label for="demo-input">Sinov qiymati</label>
        <div class="input-row">
          <input id="demo-input" name="value" placeholder="Qiymat kiriting" autocomplete="off">
          <button type="submit">Tekshirish ↗</button>
        </div>
      </form>
      <p id="result" class="result" aria-live="polite">Natija shu yerda ko‘rinadi.</p>
    </section>
    <section class="brief">
      <div><p class="eyebrow">BUILD CHECKLIST</p><h2>Bajarish bosqichlari</h2></div>
      <ol>${steps}</ol>
    </section>
    <section class="acceptance"><p class="eyebrow">ACCEPTANCE TEST</p><p>${test}</p></section>
    <footer>TALQERIN LAB · BUILD YOUR OWN VERSION</footer>
  </main>
  <script src="./app.js"></script>
</body>
</html>`,
    "styles.css": `:root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, sans-serif; background:#0b0d0a; color:#eef1e8; }
* { box-sizing:border-box; }
body { margin:0; min-height:100vh; background:radial-gradient(circle at 75% 10%,rgba(183,255,83,.1),transparent 34%),#0b0d0a; }
.shell { width:min(980px,92vw); margin:0 auto; padding:28px 0 52px; }
.topline,footer { display:flex; justify-content:space-between; gap:18px; color:#838b7b; font:10px ui-monospace,monospace; letter-spacing:.14em; }
.hero { padding:clamp(48px,10vw,120px) 0 70px; }
.eyebrow { color:#baff5f; font:10px ui-monospace,monospace; letter-spacing:.13em; text-transform:uppercase; }
h1 { max-width:820px; margin:18px 0; font-size:clamp(42px,8vw,86px); line-height:.95; letter-spacing:-.075em; font-weight:550; }
.goal { max-width:680px; color:#abb3a3; font-size:clamp(16px,2vw,20px); line-height:1.7; }
.demo-form { margin-top:46px; max-width:600px; padding:22px; border:1px solid #30382b; background:#121710; }
.demo-form label { display:block; margin-bottom:10px; color:#acb4a5; font-size:12px; }
.input-row { display:flex; gap:8px; }
.input-row input { min-width:0; flex:1; border:1px solid #394233; padding:13px; background:#090c08; color:white; font:14px inherit; }
button { border:0; padding:13px 18px; background:#c8ff65; color:#10150c; font-weight:700; cursor:pointer; }
.result { min-height:25px; color:#d3e9ad; font-size:13px; }
.brief { display:grid; grid-template-columns:.8fr 1.2fr; gap:35px; padding:30px 0; border-top:1px solid #30382b; }
h2 { font-size:25px; letter-spacing:-.04em; }
ol { margin:0; padding:0; list-style:none; }
li { display:flex; gap:14px; padding:12px 0; color:#aab3a1; line-height:1.6; border-bottom:1px solid #22291e; }
li span { color:#baff5f; font:11px ui-monospace,monospace; }
.acceptance { padding:24px; border:1px solid #414b33; background:rgba(186,255,95,.04); }
.acceptance p:last-child { color:#c1c9b8; line-height:1.65; }
footer { margin-top:52px; }
@media(max-width:620px){.brief{grid-template-columns:1fr;gap:12px}.input-row{flex-direction:column}.input-row button{width:100%}.topline{font-size:8px}}
`,
    "app.js": `const form = document.querySelector("#demo-form");
const input = document.querySelector("#demo-input");
const result = document.querySelector("#result");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input?.value?.trim() || "";
  result.textContent = value
    ? "Sinov bajarildi: “" + value + "”. Endi loyihaning haqiqiy algoritmini yarating."
    : "Avval sinov qiymatini kiriting.";
});
`,
    "README.md": `# TALQERIN LAB — PROJECT ${project.id}

## Original task
${project.goal}

## Steps
${(project.steps || []).map((step, index) => `${index + 1}. ${step}`).join("\n")}

## Acceptance test
${project.test || "Qabul mezonlarini belgilang."}

## Notes
- This is your independent starter workspace, not a copy of the reference website.
- Edit the files in TALQERIN LAB and test them in the isolated preview.
- Add a LICENSE file if you import or reuse third-party code; follow its terms.
`
  };
}
function readLocalSnapshots(projectId) {
  try {
    const serialized = localStorage.getItem("talqerin-lab-history-v1:" + projectId);
    if (!serialized || new TextEncoder().encode(serialized).byteLength > 1_750_000) return [];
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 5).map((snapshot) => {
      if (!snapshot || typeof snapshot.id !== "string" || typeof snapshot.createdAt !== "string" || !Number.isFinite(Date.parse(snapshot.createdAt))) return null;
      const validation = validateLocalFiles(snapshot.files);
      if (!validation.ok) return null;
      return {
        id: snapshot.id.slice(0, 120),
        createdAt: snapshot.createdAt,
        note: typeof snapshot.note === "string" ? snapshot.note.slice(0, 160) : "Local snapshot",
        files: validation.files
      };
    }).filter(Boolean);
  } catch {
    return [];
  }
}
function readLocal(projectId, project) {
  try {
    const saved = localStorage.getItem(`talqerin-lab-v1:${projectId}`);
    if (saved && new TextEncoder().encode(saved).byteLength <= MAX_LOCAL_CHARS + 30_000) {
      const parsed = JSON.parse(saved);
      const validation = validateLocalFiles(parsed?.files);
      if (validation.ok) {
        const activeFile = typeof parsed.activeFile === "string" &&
          Object.prototype.hasOwnProperty.call(validation.files, parsed.activeFile)
          ? parsed.activeFile
          : (validation.files["index.html"] !== undefined ? "index.html" : "index.htm");
        return {
          files: validation.files,
          activeFile,
          title: typeof parsed.title === "string" ? parsed.title.slice(0, 180) : project.title
        };
      }
    }
  } catch { /* ignore corrupt or oversized local workspace */ }
  return { files: starterFiles(project), activeFile: "index.html", title: project.title };
}
const isSensitive = containsSensitiveMaterial;

export default function ProjectWorkbench({ id }) {
  const project = projects.find((item) => item.id === id);
  const [workspace, setWorkspace] = useState(() => readLocal(id, projects.find((item) => item.id === id) || projects[0]));
  const [activeFile, setActiveFile] = useState(() => readLocal(id, projects.find((item) => item.id === id) || projects[0]).activeFile);
  const [localSnapshots, setLocalSnapshots] = useState(() => readLocalSnapshots(id));
  const [previewKey, setPreviewKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(true);
  const [status, setStatus] = useState("Workbench tayyor");
  const [autosaveStatus, setAutosaveStatus] = useState("LOCAL / READY");
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [busy, setBusy] = useState("");
  const [referenceReport, setReferenceReport] = useState(null);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [referenceError, setReferenceError] = useState("");
  const [aiTask, setAiTask] = useState("");
  const [proposal, setProposal] = useState(null);
  const [proposalFile, setProposalFile] = useState("");
  const [selectedProposalPaths, setSelectedProposalPaths] = useState([]);
  const [cloudVersions, setCloudVersions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [reaImportMessage, setReaImportMessage] = useState("");
  const reaEvidenceSummary = useMemo(() => {
    try {
      const parsed = JSON.parse(workspace.files["REA-EVIDENCE.json"] || "null");
      return parsed?.schema === "talqerin-rea-evidence/v1" ? parsed : null;
    } catch {
      return null;
    }
  }, [workspace.files]);
  const previewResult = useMemo(() => buildWorkspacePreview(workspace.files), [workspace.files]);
  const previewDoc = previewResult.document;
  const unsupportedPreviewFiles = previewResult.unsupportedFiles;
  const activeContent = workspace.files[activeFile] ?? "";
  const proposalReviewFiles = useMemo(() => (proposal?.files || []).map((file) => {
    const exists = Object.prototype.hasOwnProperty.call(workspace.files, file.path);
    return {
      ...file,
      exists,
      diff: buildProposalDiff(exists ? workspace.files[file.path] : "", file.content)
    };
  }), [proposal, workspace.files]);
  const activeProposalFile = proposalReviewFiles.find((file) => file.path === proposalFile) || proposalReviewFiles[0] || null;
  const selectedProposalCount = proposalReviewFiles.filter((file) => selectedProposalPaths.includes(file.path)).length;
  useEffect(() => {
    const key = `talqerin-lab-v1:${id}`;
    const timer = window.setTimeout(() => {
      try {
        const payload = { files: workspace.files, activeFile, title: workspace.title, savedAt: new Date().toISOString() };
        const serialized = JSON.stringify(payload);
        if (new TextEncoder().encode(serialized).length > 330000) {
          setStatus("Lokal saqlash limiti: 330 KB dan oshdi.");
          return;
        }
        localStorage.setItem(key, serialized);
        setAutosaveStatus("Lokal saqlandi · " + new Date().toLocaleTimeString());
      } catch {
        setAutosaveStatus("Lokal saqlash bajarilmadi.");
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [workspace.files, workspace.title, activeFile, id]);

  useEffect(() => {
    try { localStorage.setItem("talqerin-lab-history-v1:" + id, JSON.stringify(localSnapshots.slice(0, 5))); }
    catch { /* local history is best-effort */ }
  }, [localSnapshots, id]);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession()
      .then(({ data }) => { if (active) setSession(data.session); })
      .catch((error) => {
        if (active) setAuthMessage("Sessiya holatini tekshirib bo‘lmadi: " + (error?.message || "Tarmoq xatosi."));
      });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession) setCloudVersions([]);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!project) return;
    const previous = document.title;
    document.title = `PROJECT ${project.id} Workbench | TALQERIN LAB`;
    return () => { document.title = previous; };
  }, [project]);

  const updateFile = useCallback((value) => {
    if (typeof value !== "string") {
      setStatus("Fayl mazmuni matn formatida bo‘lishi kerak.");
      return;
    }
    const encoder = new TextEncoder();
    const nextBytes = encoder.encode(value).byteLength;
    const currentContent = workspace.files[activeFile] || "";
    const currentBytes = encoder.encode(currentContent).byteLength;
    if (nextBytes > MAX_FILE_CHARS && nextBytes > currentBytes) {
      setStatus("Bitta fayl 14 KB limitidan oshmasligi kerak. Oldindan katta fayl bo‘lsa, uni kichraytirib tahrirlash mumkin.");
      return;
    }
    const currentTotal = Object.values(workspace.files).reduce((sum, content) => sum + encoder.encode(String(content)).byteLength, 0);
    const nextTotal = currentTotal - currentBytes + nextBytes;
    if (nextTotal > MAX_PROJECT_CHARS && nextTotal > currentTotal) {
      setStatus("Workspace jami 280 KB limitidan oshmasligi kerak.");
      return;
    }
    setWorkspace((current) => ({
      ...current,
      files: { ...current.files, [activeFile]: value }
    }));
  }, [activeFile, workspace.files]);

  const addFile = () => {
    const input = window.prompt("Yangi fayl yo‘li (masalan: components/card.js):");
    if (!input) return;
    const path = input.trim();
    if (!safePath(path)) {
      setStatus("Fayl yo‘li ruxsat etilmagan. Yashirin fayl, .env yoki ../ ishlatilmang.");
      return;
    }
    const normalizedPath = path.normalize("NFC").toLocaleLowerCase("en-US");
    const existingPath = Object.keys(workspace.files).find((existing) =>
      existing.normalize("NFC").toLocaleLowerCase("en-US") === normalizedPath
    );
    if (existingPath) {
      setActiveFile(existingPath);
      if (existingPath !== path) setStatus("Bu nomga o‘xshash fayl allaqachon bor: " + existingPath);
      return;
    }
    if (Object.keys(workspace.files).length >= MAX_FILES) {
      setStatus("Bir loyiha uchun ko‘pi bilan 30 ta fayl.");
      return;
    }
    setWorkspace((current) => ({ ...current, files: { ...current.files, [path]: "" } }));
    setActiveFile(path);
  };

  const removeFile = (path) => {
    const hasHtml = Object.prototype.hasOwnProperty.call(workspace.files, "index.html");
    const hasHtm = Object.prototype.hasOwnProperty.call(workspace.files, "index.htm");
    if ((path === "index.html" && !hasHtm) || (path === "index.htm" && !hasHtml)) {
      setStatus("Asosiy index.html yoki index.htm faylidan kamida bittasi saqlanishi kerak.");
      return;
    }
    if (!window.confirm(`${path} faylini o‘chirasizmi?`)) return;
    const nextFiles = { ...workspace.files };
    delete nextFiles[path];
    const fallbackFile = Object.prototype.hasOwnProperty.call(nextFiles, "index.html")
      ? "index.html"
      : "index.htm";
    setWorkspace((current) => ({ ...current, files: nextFiles }));
    if (activeFile === path) setActiveFile(fallbackFile);
  };

  const saveSnapshot = (note = "Manual local snapshot") => {
    const snapshot = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      note,
      files: workspace.files
    };
    setLocalSnapshots((current) => [snapshot, ...current].slice(0, 5));
    setStatus("Versiya lokal history’ga saqlandi.");
  };

  const signOut = async () => {
    if (!supabase) return;
    setBusy("signout");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setAuthMessage("Hisobdan chiqishda xato: " + error.message);
      else setAuthMessage("Hisobdan muvaffaqiyatli chiqildi.");
    } catch (error) {
      setAuthMessage("Hisobdan chiqib bo‘lmadi: " + (error?.message || "Tarmoq xatosi."));
    } finally {
      setBusy("");
    }
  };

  const sendMagicLink = async (event) => {
    event.preventDefault();
    if (!supabase) return setAuthMessage("Cloud saqlash sozlanmagan.");
    if (!email.includes("@")) return setAuthMessage("Email manzilni tekshiring.");
    setBusy("auth");
    setAuthMessage("");
    try {
      const redirectTo = window.location.origin + window.location.pathname + `#studio/${id}`;
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectTo, shouldCreateUser: true }
      });
      setAuthMessage(error
        ? "Kirish havolasi yuborilmadi: " + error.message
        : "Emailingizga bir martalik kirish havolasi yuborildi. Kirgach Cloud Save ishlaydi. Agar qaytish URL’i rad etilsa, Supabase Auth Redirect URLs ro‘yxatiga sayt manzilini qo‘shish kerak.");
    } catch (error) {
      setAuthMessage("Kirish havolasi yuborilmadi: " + (error?.message || "Tarmoq xatosi."));
    } finally {
      setBusy("");
    }
  };

  const saveCloud = async () => {
    if (!supabase || !session?.user) return setAuthMessage("Avval email orqali kiring.");
    const validation = validateWorkspaceFiles(workspace.files);
    if (!validation.ok) return setStatus("Cloud saqlash rad etildi: " + validation.error);
    if (Object.values(validation.files).some(isSensitive)) {
      return setStatus("Cloud saqlash bloklandi: fayllarda maxfiy kalit yoki token belgisi bor. Uni olib tashlab qayta urinib ko‘ring.");
    }
    const size = new TextEncoder().encode(JSON.stringify(validation.files)).length;
    if (size > MAX_PROJECT_CHARS) return setStatus("Cloud saqlash limiti 280 KB.");
    setBusy("cloud");
    setStatus("Cloud saqlanmoqda...");
    try {
      const existing = await supabase.from("talqerin_lab_workspaces")
        .select("id,revision").eq("owner_id", session.user.id).eq("project_id", id).maybeSingle();
      if (existing.error) {
        setStatus("Workspace o‘qilmadi: " + existing.error.message);
        return;
      }
      const nextRevision = (existing.data?.revision || 0) + 1;
      const { data, error } = await supabase.from("talqerin_lab_workspaces").upsert({
        owner_id: session.user.id,
        project_id: id,
        title: project.title,
        files: validation.files,
        revision: nextRevision,
        updated_at: new Date().toISOString()
      }, { onConflict: "owner_id,project_id" }).select("id,revision").single();
      if (error) {
        setStatus("Cloud saqlashda xato: " + error.message);
        return;
      }
      setWorkspace((current) => ({ ...current, cloudId: data.id, revision: data.revision }));
      const version = await supabase.from("talqerin_lab_workspace_versions").insert({
        workspace_id: data.id,
        owner_id: session.user.id,
        revision: data.revision,
        files: validation.files,
        note: "Manual cloud save"
      });
      if (version.error) {
        setStatus("Workspace saqlandi, lekin version history yozilmadi: " + version.error.message);
      } else {
        setStatus("Cloud saqlandi · revision " + data.revision);
      }
      loadCloudVersions(data.id);
    } catch (error) {
      setStatus("Cloud saqlash bajarilmadi: " + (error?.message || "Tarmoq xatosi."));
    } finally {
      setBusy("");
    }
  };

  const loadCloud = async () => {
    if (!supabase || !session?.user) return;
    setBusy("load");
    try {
      const { data, error } = await supabase.from("talqerin_lab_workspaces")
        .select("id,files,revision,updated_at")
        .eq("owner_id", session.user.id).eq("project_id", id).maybeSingle();
      if (error) return setStatus("Cloud workspace yuklanmadi: " + error.message);
      if (!data) return setStatus("Cloud’da bu loyiha uchun saqlangan workspace yo‘q.");
      const validation = validateWorkspaceFiles(data.files);
      if (!validation.ok) return setStatus("Cloud workspace xavfsiz emas yoki limitdan oshgan: " + validation.error);
      if (!window.confirm("Cloud’dagi revision " + data.revision + " lokal fayllarni almashtirsinmi?")) return;
      saveSnapshot("Cloud Load’dan oldingi lokal holat");
      setWorkspace((current) => ({ ...current, files: validation.files, cloudId: data.id, revision: data.revision }));
      setActiveFile(Object.prototype.hasOwnProperty.call(validation.files, "index.html") ? "index.html" : "index.htm");
      setStatus("Cloud revision " + data.revision + " yuklandi.");
      loadCloudVersions(data.id);
    } catch (error) {
      setStatus("Cloud workspace yuklanmadi: " + (error?.message || "Tarmoq xatosi."));
    } finally {
      setBusy("");
    }
  };

  const loadCloudVersions = async (workspaceId) => {
    if (!supabase || !session?.user) return;
    try {
      const { data, error } = await supabase.from("talqerin_lab_workspace_versions")
        .select("id,revision,note,created_at,files")
        .eq("owner_id", session.user.id).eq("workspace_id", workspaceId)
        .order("revision", { ascending: false }).limit(20);
      if (error) {
        setStatus("Cloud version history yuklanmadi: " + error.message);
        return;
      }
      setCloudVersions(Array.isArray(data) ? data : []);
    } catch (error) {
      setStatus("Cloud version history yuklanmadi: " + (error?.message || "Tarmoq xatosi."));
    }
  };

  const restoreCloudVersion = async (version) => {
    const validation = validateWorkspaceFiles(version?.files);
    if (!validation.ok) return setStatus("Cloud revision tiklanmadi: " + validation.error);
    if (!window.confirm("Revision " + version.revision + " ni qaytarasizmi? Joriy lokal fayllar almashtiriladi.")) return;
    saveSnapshot("Cloud revision tiklashdan oldingi holat");
    setWorkspace((current) => ({ ...current, files: validation.files }));
    setActiveFile(Object.prototype.hasOwnProperty.call(validation.files, "index.html") ? "index.html" : "index.htm");
    setStatus("Eski versiya yuklandi. Saqlash uchun Cloud Save bosing.");
  };

  const inspectReference = async () => {
    if (!supabase || !session?.user) return setAuthMessage("Reference tahlili uchun hisobga kiring.");
    setBusy("inspect");
    setReferenceError("");
    try {
      const { data, error } = await supabase.functions.invoke("talqerin-reference-inspect", { body: { projectId: id } });
      if (error) {
        setReferenceError(error.message || "Reference tahlili bajarilmadi.");
        return;
      }
      if (data?.error) {
        setReferenceError(data.error);
        return;
      }
      setReferenceReport(data);
      setStatus("Reference HTML kuzatuvi tayyorlandi.");
    } catch (error) {
      setReferenceError(error?.message || "Reference tahlili tarmoq xatosi sabab bajarilmadi.");
    } finally {
      setBusy("");
    }
  };

  const requestAI = async () => {
    if (!supabase || !session?.user) return setAuthMessage("AI kod taklifi uchun hisobga kiring.");
    if (!aiTask.trim()) return setStatus("AI uchun vazifani yozing.");
    if (isSensitive(aiTask)) return setStatus("AI so‘rovi bloklandi: vazifa matnida maxfiy kalit yoki token belgisi bor.");
    if (Object.keys(workspace.files).some((path) => isSensitive(workspace.files[path]))) {
      return setStatus("Kodda maxfiy kalitga o‘xshash ma’lumot bor. Uni olib tashlang.");
    }

    const preferred = [
      activeFile,
      "index.html",
      "styles.css",
      "style.css",
      "app.js",
      "main.js"
    ];
    const entries = Object.entries(workspace.files)
      .filter(([path]) => path !== "REA-EVIDENCE.json" && path !== "REA-EVIDENCE.md")
      .sort(([a], [b]) => {
        const ai = preferred.indexOf(a);
        const bi = preferred.indexOf(b);
        const ap = ai < 0 ? (a.startsWith("rea-evidence/") ? 30 : 10) : ai;
        const bp = bi < 0 ? (b.startsWith("rea-evidence/") ? 30 : 10) : bi;
        return ap - bp;
      });
    const aiFiles = [];
    let aiBytes = 0;
    for (const [path, content] of entries) {
      const size = new TextEncoder().encode(String(content)).byteLength;
      if (size > 14_000 || aiBytes + size > 42_000 || aiFiles.length >= 30) continue;
      aiFiles.push({ path, content });
      aiBytes += size;
    }
    if (!aiFiles.length) return setStatus("AI uchun yuboriladigan kod fayli topilmadi.");

    const reaContext = reaEvidenceSummary ? {
      operation: reaEvidenceSummary.operation,
      evidenceId: reaEvidenceSummary.evidenceId,
      target: reaEvidenceSummary.target,
      counts: reaEvidenceSummary.counts,
      scriptReferences: (reaEvidenceSummary.scriptReferences || []).slice(0, 8),
      importedScripts: (reaEvidenceSummary.importedScripts || []).slice(0, 8).map((item) => ({
        path: item.path,
        url: item.url,
        sha256: item.sha256,
        bytes: item.bytes
      })),
      limitations: (reaEvidenceSummary.limitations || []).slice(0, 6)
    } : null;

    setBusy("ai");
    setProposal(null);
    try {
      const { data, error } = await supabase.functions.invoke("talqerin-lab-ai", {
        body: {
          projectId: id,
          task: aiTask.trim().slice(0, 4000),
          files: aiFiles,
          referenceEvidence: {
            reference: referenceReport?.reference || null,
            observation: referenceReport?.observation || null,
            limitations: referenceReport?.limitations || [],
            reaEvidence: reaContext
          }
        }
      });
      if (error) return setStatus("AI so‘rovi xatosi: " + error.message);
      if (data?.error) return setStatus(data.error);
      const seenPaths = new Set();
      const proposedFiles = (Array.isArray(data?.files) ? data.files : []).filter((file) => {
        if (!file || typeof file.path !== "string" || typeof file.content !== "string") return false;
        if (!safePath(file.path) || file.path.startsWith("rea-evidence/") || ["REA-EVIDENCE.json", "REA-EVIDENCE.md"].includes(file.path)) return false;
        const normalizedPath = file.path.normalize("NFC").toLocaleLowerCase("en-US");
        if (seenPaths.has(normalizedPath) || new TextEncoder().encode(file.content).byteLength > MAX_FILE_CHARS || isSensitive(file.content)) return false;
        seenPaths.add(normalizedPath);
        return true;
      }).slice(0, 12);
      if (!proposedFiles.length) return setStatus("AI javobida xavfsiz va ruxsat etilgan fayl taklifi topilmadi.");
      setProposal({ ...data, files: proposedFiles });
      setProposalFile(proposedFiles[0].path);
      setSelectedProposalPaths(proposedFiles.map((file) => file.path));
      const rejected = Math.max(0, (Array.isArray(data?.files) ? data.files.length : 0) - proposedFiles.length);
      setStatus("AI taklifi tayyor. " + proposedFiles.length + " ta fayl diff bilan tekshiruvga qo‘yildi." + (rejected ? " " + rejected + " ta mos kelmagan fayl chetlatildi." : ""));
    } catch (error) {
      setStatus("AI so‘rovi bajarilmadi: " + (error?.message || "Tarmoq xatosi."));
    } finally {
      setBusy("");
    }
  };

  const applyProposal = () => {
    if (!proposal?.files?.length) return;
    const selectedFiles = proposal.files.filter((file) => selectedProposalPaths.includes(file.path));
    if (!selectedFiles.length) return setStatus("Qo‘llash uchun kamida bitta faylni belgilang.");
    const nextFiles = { ...workspace.files, ...Object.fromEntries(selectedFiles.map((file) => [file.path, file.content])) };
    const validation = validateWorkspaceFiles(nextFiles);
    if (!validation.ok) {
      return setStatus("Tanlangan AI taklifi workspace talablariga mos emas: " + validation.error);
    }
    if (!window.confirm(selectedFiles.length + " ta tanlangan AI fayli qo‘llansinmi? Avvalgi ish holati avtomatik snapshot qilinadi.")) return;
    saveSnapshot("AI taklifini qo‘llashdan oldingi holat");
    setWorkspace((current) => ({ ...current, files: validation.files }));
    setActiveFile(selectedFiles[0].path);
    setProposal(null);
    setSelectedProposalPaths([]);
    setStatus(selectedFiles.length + " ta AI fayli qo‘llandi. Preview va test bilan tekshiring.");
  };

  const exportZip = async () => {
    let objectUrl = "";
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      Object.entries(workspace.files).forEach(([path, content]) => zip.file(path, content));
      zip.file(
        "TALQERIN-LAB-NOTICE.txt",
        "This is your independent workspace export. Preserve and follow any third-party license/NOTICE files you imported. Do not assume that external reference websites' code or assets are included or licensed for reuse.\n"
      );
      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 }
      });
      objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = "talqerin-project-" + id + ".zip";
      anchor.click();
      const urlToRevoke = objectUrl;
      window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 1000);
      objectUrl = "";
      setStatus("ZIP eksport tayyor.");
    } catch (error) {
      setStatus("ZIP eksport bajarilmadi: " + (error?.message || "Noma’lum xato."));
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  };

  const importZip = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!rightsConfirmed) return setStatus("Importdan oldin kod sizga tegishli yoki foydalanishga ruxsatli ekanini tasdiqlang.");
    if (file.size > 2_000_000) return setStatus("ZIP 2 MB dan katta bo‘lmasin.");
    setBusy("import");
    try {
      const { default: JSZip } = await import("jszip");
      const zip = await JSZip.loadAsync(file, { checkCRC32: false });
      const entries = Object.values(zip.files).filter((entry) => !entry.dir);
      if (!entries.length || entries.length > MAX_FILES) throw new Error("ZIP ichida 1–30 ta fayl bo‘lishi kerak.");
      const imported = {};
      const normalizedPaths = new Set();
      let total = 0;
      let skippedFiles = 0;
      for (const entry of entries) {
        if (entry.name === "TALQERIN-LAB-NOTICE.txt") continue;
        const originalName = entry.unsafeOriginalName || entry.name;
        if (entry.unsafeOriginalName && entry.unsafeOriginalName !== entry.name) {
          throw new Error("ZIP ichida xavfli yoki o‘zgartirilgan fayl yo‘li aniqlandi: " + String(entry.unsafeOriginalName).slice(0, 100));
        }
        if (!safePath(originalName) || !safePath(entry.name)) {
          skippedFiles += 1;
          continue;
        }
        const declaredSize = entry._data?.uncompressedSize;
        if (Number.isSafeInteger(declaredSize) && declaredSize > MAX_FILE_CHARS) {
          throw new Error(entry.name + " fayli 14 KB limitidan oshdi.");
        }
        let content;
        try {
          content = await readZipEntryText(entry, MAX_FILE_CHARS);
        } catch (error) {
          throw new Error(entry.name + ": " + (error?.message || "ZIP faylini xavfsiz o‘qib bo‘lmadi."));
        }
        const actualBytes = new TextEncoder().encode(content).byteLength;
        total += actualBytes;
        if (total > MAX_PROJECT_CHARS) throw new Error("ZIP ichidagi matnli fayllar jami 280 KB dan oshdi.");
        const normalizedPath = entry.name.normalize("NFC").toLocaleLowerCase("en-US");
        if (normalizedPaths.has(normalizedPath)) throw new Error("ZIP ichida registri bilan farqlanadigan takroriy fayl yo‘li bor: " + entry.name);
        normalizedPaths.add(normalizedPath);
        imported[entry.name] = content;
      }
      if (!Object.prototype.hasOwnProperty.call(imported, "index.html") &&
          !Object.prototype.hasOwnProperty.call(imported, "index.htm")) {
        throw new Error("ZIP ichida index.html yoki index.htm bo‘lishi kerak.");
      }
      const validation = validateWorkspaceFiles(imported, {
        maxFileBytes: MAX_FILE_CHARS,
        maxProjectBytes: MAX_PROJECT_CHARS
      });
      if (!validation.ok) throw new Error(validation.error);
      saveSnapshot("ZIP importdan oldingi lokal holat");
      setWorkspace((current) => ({ ...current, files: validation.files }));
      setActiveFile(Object.prototype.hasOwnProperty.call(validation.files, "index.html") ? "index.html" : "index.htm");
      const sensitiveCount = Object.values(validation.files).filter(isSensitive).length;
      setStatus(
        Object.keys(validation.files).length + " ta matnli fayl import qilindi." +
        (skippedFiles ? " " + skippedFiles + " ta qo‘llab-quvvatlanmaydigan fayl o‘tkazib yuborildi." : "") +
        (sensitiveCount ? " Diqqat: " + sensitiveCount + " ta faylda maxfiy token belgisi topildi; Cloud Save va AI yuborish bloklanadi." : "")
      );
    } catch (error) {
      setStatus(error.message || "ZIP import xatosi.");
    } finally {
      setBusy("");
    }
  };

  const importReaEvidenceJson = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!rightsConfirmed) return setStatus("Importdan oldin capture sizga tegishli yoki tahlil qilishga ruxsatli ekanini tasdiqlang.");
    if (file.size > 1_500_000) return setStatus("REA Evidence JSON 1.5 MB dan katta bo‘lmasin.");
    setBusy("rea-json");
    setReaImportMessage("");
    try {
      const result = summarizeReaCapture(await file.text());
      saveSnapshot();
      const nextFiles = {
        ...workspace.files,
        "REA-EVIDENCE.json": result.json,
        "REA-EVIDENCE.md": result.markdown
      };
      const total = Object.values(nextFiles).reduce((sum, value) => sum + new TextEncoder().encode(String(value)).byteLength, 0);
      if (Object.keys(nextFiles).length > MAX_FILES || total > MAX_PROJECT_CHARS) {
        throw new Error("REA Evidence hisobotini saqlash uchun workspace’da joy yetarli emas.");
      }
      saveSnapshot("REA Evidence importdan oldingi lokal holat");
      setWorkspace((current) => ({ ...current, files: nextFiles }));
      setActiveFile("REA-EVIDENCE.md");
      setReaImportMessage("REA capture metadata import qilindi. Xom DOM, cookie, storage qiymatlari va kod body’lari saqlanmadi.");
      setStatus("REA Evidence xavfsiz summary sifatida import qilindi.");
    } catch (error) {
      setReaImportMessage(error.message || "REA Evidence import xatosi.");
      setStatus(error.message || "REA Evidence import xatosi.");
    } finally {
      setBusy("");
    }
  };

  const importReaScriptZipFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!rightsConfirmed) return setStatus("Script manbalariga egalik qilishingiz yoki tahrirlash huquqingiz borligini tasdiqlang.");
    setBusy("rea-zip");
    setReaImportMessage("");
    try {
      const result = await importReaScriptExportZip(file, workspace.files);
      saveSnapshot("REA script importdan oldingi lokal holat");
      setWorkspace((current) => ({ ...current, files: result.files }));
      setActiveFile(result.importedScripts[0]?.path || "REA-EVIDENCE.md");
      const note = result.importedScripts.length + " ta source import qilindi";
      const skipped = result.skippedScripts.length ? ", " + result.skippedScripts.length + " ta source limit yoki format sabab chetlatildi." : ".";
      setReaImportMessage(note + skipped + " Source fayllar rea-evidence/ ichida saqlandi va Preview’da ishlatilmaydi.");
      setStatus("REA script export import qilindi · " + note + skipped);
    } catch (error) {
      setReaImportMessage(error.message || "REA script export import xatosi.");
      setStatus(error.message || "REA script export import xatosi.");
    } finally {
      setBusy("");
    }
  };

  const runPreview = () => {
    setPreviewKey((value) => value + 1);
    setPreviewOpen(true);
    setStatus("Sandbox preview qayta ishga tushdi.");
  };

  if (!project) {
    return <section className="workbench-page"><a href="#projects">← TALQERIN LAB</a><h1>Loyiha topilmadi.</h1></section>;
  }

  const totalSize = Object.values(workspace.files).reduce(
    (sum, content) => sum + new TextEncoder().encode(String(content)).byteLength,
    0
  );
  const hasHtmlEntry = Object.prototype.hasOwnProperty.call(workspace.files, "index.html");
  const hasHtmEntry = Object.prototype.hasOwnProperty.call(workspace.files, "index.htm");

  return (
    <section className="workbench-page section-wrap" aria-labelledby="workbench-title">
      <div className="workbench-header">
        <div>
          <a className="workbench-back" href={`#projects/${id}`}>← PROJECT {id} BRIEF</a>
          <p className="eyebrow eyebrow-acid">TALQERIN LAB / REVERSE ENGINEERING & BUILD</p>
          <h1 id="workbench-title">{project.title}</h1>
          <p className="workbench-subtitle">Mavjud reference’ni kuzating. O‘z kodingizni yarating. Sinang. Saqlang.</p>
        </div>
        <div className="workbench-project-badge"><strong>PROJECT {id}</strong><span>{project.levelName || "Amaliy"} / {project.cat}</span></div>
      </div>

      <div className="workbench-toolbar">
        <div className="workbench-status" role="status" aria-live="polite">
          <span className="workbench-live-dot" />
          <span className="workbench-action-status">{status}</span>
          <span className="workbench-autosave-status" aria-live="off">{autosaveStatus}</span>
        </div>
        <div className="workbench-toolbar-actions">
          <button type="button" className="workbench-button" onClick={() => saveSnapshot()}>Snapshot</button>
          <button type="button" className="workbench-button" onClick={saveCloud} disabled={!session || Boolean(busy)}>Cloud Save</button>
          <button type="button" className="workbench-button" onClick={loadCloud} disabled={!session || Boolean(busy)}>Cloud Load</button>
          <button type="button" className="workbench-button workbench-button-acid" onClick={runPreview}>Run Preview ↗</button>
        </div>
      </div>

      <div className="workbench-auth-row">
        {session ? (
          <>
            <span className="workbench-auth-state">Signed in: {session.user.email}</span>
            <button type="button" onClick={signOut} disabled={Boolean(busy)}>{busy==="signout" ? "Chiqilmoqda..." : "Sign out"}</button>
          </>
        ) : (
          <form className="workbench-auth-form" onSubmit={sendMagicLink}>
            <span>Cloud Save va AI uchun email orqali xavfsiz kirish:</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="email@example.com" required />
            <button type="submit" disabled={Boolean(busy)}>{busy==="auth" ? "Yuborilmoqda..." : "Magic link yuborish"}</button>
          </form>
        )}
        <span className="workbench-auth-message" role="status">{authMessage}</span>
      </div>

      <div className="workbench-grid">
        <aside className="workbench-left">
          <section className="workbench-panel">
            <div className="workbench-panel-heading"><span>01 / FILES</span><button type="button" onClick={addFile}>+ Fayl</button></div>
            <div className="workbench-file-list">
              {Object.keys(workspace.files).sort((a,b)=>a.localeCompare(b)).map((path) => (
                <div className={activeFile===path ? "workbench-file is-active" : "workbench-file"} key={path}>
                  <button type="button" onClick={()=>setActiveFile(path)}><span>{path.split("/").length>1 ? "↳ " : "▤ "}</span>{path}</button>
                  {!((path === "index.html" && !hasHtmEntry) || (path === "index.htm" && !hasHtmlEntry)) && <button type="button" className="workbench-file-remove" aria-label={path+" faylini o‘chirish"} onClick={()=>removeFile(path)}>×</button>}
                </div>
              ))}
            </div>
            <div className="workbench-file-footer">{Object.keys(workspace.files).length} / 30 files · {(totalSize/1024).toFixed(1)} KB</div>
          </section>
          <section className="workbench-panel">
            <div className="workbench-panel-heading"><span>02 / REFERENCE</span><button type="button" onClick={inspectReference} disabled={!session||Boolean(busy)}>{busy==="inspect"?"Tahlil...":"Inspect site"}</button></div>
            <div className="workbench-reference">
              <strong>{project.reference.name}</strong><small>{project.reference.domain}</small>
              <a href={project.reference.url} target="_blank" rel="noopener noreferrer">Reference’ni yangi oynada ochish ↗</a>
              <button type="button" className="workbench-reference-toggle" onClick={() => setReferenceOpen((value) => !value)}>
                {referenceOpen ? "Ichki reference oynasini yopish" : "Saytni shu sahifada ochish"} ↗
              </button>
              {referenceOpen && (
                <div className="workbench-reference-frame-wrap">
                  <iframe
                    title={project.reference.name + " external reference"}
                    src={project.reference.url}
                    sandbox="allow-scripts"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="workbench-reference-frame"
                  />
                  <small>Sayt iframe’ni bloklashi mumkin. Bunday holatda yuqoridagi yangi oynada ochish havolasidan foydalaning.</small>
                </div>
              )}
              <p>{project.reference.summary}</p>
              <div className="workbench-rea-note">
                <span className="eyebrow">REA / REVERSE ENGINEER ANYTHING</span>
                <p>REA’ni faqat rasmiy GitHub, rea.tools yoki rasmiy npm manbasidan oling. U o‘zingiz boshqaradigan Chrome sessiyasini CDP orqali passiv kuzatadi; hosted TALQERIN sizning kompyuteringizdagi Chrome yoki CDP portiga ulanmaydi.</p>
                <a href="https://github.com/morluto/rea" target="_blank" rel="noopener noreferrer">REA rasmiy GitHub ↗</a>
                <a href="https://rea.tools/" target="_blank" rel="noopener noreferrer">REA rasmiy sayti ↗</a>
                <a href="https://github.com/morluto/rea/blob/main/docs/guides/web/browser-observation.md" target="_blank" rel="noopener noreferrer">Browser observation qo‘llanmasi ↗</a>
                <a href="https://github.com/morluto/rea/blob/main/docs/guides/web/website-script-export.md" target="_blank" rel="noopener noreferrer">Captured script export qo‘llanmasi ↗</a>
                <details className="workbench-rea-quickstart">
                  <summary>Local REA quickstart · 3 qadam</summary>
                  <p>O‘zingiz boshqaradigan Chrome CDP sessiyasida, faqat loopback endpoint’dan foydalaning.</p>
                  <pre>{`rea list-browser-targets http://127.0.0.1:9222 --json`}</pre>
                  <pre>{`rea inspect-web-page http://127.0.0.1:9222 TARGET_ID --observation-ms 1000 --include-script-sources --json > capture.json`}</pre>
                  <pre>{`rea export-web-scripts capture.json exported-scripts --json`}</pre>
                  <p>exported-scripts papkasidagi manifest.json va files/ papkasini nisbiy tuzilishini saqlagan holda ZIP qiling; keyin yuqoridagi ZIP importdan foydalaning.</p>
                </details>
              </div>
              <div className="workbench-rea-import">
                <span className="eyebrow">REA EVIDENCE BRIDGE / IMPORT</span>
                <label className="workbench-import-rights">
                  <input type="checkbox" checked={rightsConfirmed} onChange={(event)=>setRightsConfirmed(event.target.checked)}/>
                  Capture yoki script source sizga tegishli, o‘zingiz boshqaradigan muhitdan olingan yoki tahrirlash/litsenziya bo‘yicha ruxsatingiz bor.
                </label>
                <label className="workbench-rea-import-button workbench-rea-import-json">
                  {busy==="rea-json" ? "Evidence o‘qilmoqda..." : "REA Evidence JSON import"}
                  <input type="file" accept=".json,application/json" onChange={importReaEvidenceJson} disabled={!rightsConfirmed||Boolean(busy)}/>
                </label>
                <label className="workbench-rea-import-button workbench-rea-import-zip">
                  {busy==="rea-zip" ? "Script export tekshirilmoqda..." : "REA script export ZIP import"}
                  <input type="file" accept=".zip,application/zip" onChange={importReaScriptZipFile} disabled={!rightsConfirmed||Boolean(busy)}/>
                </label>
                <small>Evidence JSON’dan faqat title, URL (query/hash olib tashlanadi), sanalar, count va limitations summary saqlanadi. ZIP manbalari rea-evidence/ ichiga import qilinadi; Preview ularni ishga tushirmaydi. Source fayllarda embedded token, endpoint, shaxsiy yoki maxfiy ma’lumot bo‘lishi mumkin: cloud save yoki AI so‘rovidan oldin fayllarni ko‘zdan kechiring. Secret scan to‘liq DLP kafolati emas.</small>
                {reaImportMessage && <p className="workbench-rea-import-status" role="status">{reaImportMessage}</p>}
                {reaEvidenceSummary && (
                  <div className="workbench-rea-summary">
                    <strong>{reaEvidenceSummary.operation} · {reaEvidenceSummary.target?.title || "REA capture"}</strong>
                    <span>{reaEvidenceSummary.target?.url || "Target URL mavjud emas"}</span>
                    <div className="workbench-chip-list">
                      {Object.entries(reaEvidenceSummary.counts || {}).slice(0,8).map(([label,value])=><span key={label}>{label}: {value}</span>)}
                    </div>
                    {(reaEvidenceSummary.importedScripts || []).length > 0 && (
                      <details>
                        <summary>{reaEvidenceSummary.importedScripts.length} ta import qilingan source</summary>
                        <ul>{reaEvidenceSummary.importedScripts.slice(0,8).map((item)=><li key={item.path}><code>{item.path}</code></li>)}</ul>
                      </details>
                    )}
                    {(reaEvidenceSummary.limitations || []).slice(0,4).map((item,index)=><small key={index}>{item}</small>)}
                    <button type="button" className="workbench-muted-button" onClick={()=>setActiveFile("REA-EVIDENCE.md")} disabled={!workspace.files["REA-EVIDENCE.md"]}>Evidence hisobotini ochish</button>
                  </div>
                )}
              </div>
              {!session && <small>HTML metadata tahlili uchun hisobga kiring.</small>}
              {referenceError && <p className="workbench-error">{referenceError}</p>}
            </div>
            {referenceReport && (
              <div className="workbench-evidence">
                <span className="eyebrow">OBSERVATION · {referenceReport.observation.httpStatus}</span>
                <strong>{referenceReport.observation.title || "Sahifa sarlavhasi topilmadi"}</strong>
                <p>{referenceReport.observation.description || "Meta description mavjud emas."}</p>
                <div className="workbench-chip-list">{referenceReport.observation.technologyHints.map((hint)=><span key={hint}>{hint}</span>)}</div>
                <small>{referenceReport.observation.scriptCountObserved} script URL · {referenceReport.observation.stylesheetCountObserved} stylesheet URL</small>
                <details><summary>Cheklovlar va dalillar</summary>
                  <ul>{referenceReport.limitations.map((item,index)=><li key={index}>{item}</li>)}</ul>
                  <ul>{referenceReport.observation.sameOriginScriptUrls.slice(0,12).map(url=><li key={url}><code>{url}</code></li>)}</ul>
                </details>
              </div>
            )}
          </section>
          <section className="workbench-panel">
            <div className="workbench-panel-heading"><span>03 / AI REBUILD</span><span className="workbench-ai-mark">AI</span></div>
            <p className="workbench-hint">AI workspace kodi, reference metadata va import qilingan REA Evidence asosida mustaqil variant taklif qiladi. REA source fayllari tahlil konteksti, bajariladigan preview kodi emas.</p>
            <textarea value={aiTask} onChange={(event)=>setAiTask(event.target.value)} maxLength={2600} rows={4} placeholder="Masalan: Shu loyihani mobilga moslashtir, qidiruv va saqlash funksiyalarini qo‘sh..."/>
            <button className="workbench-full-button" type="button" onClick={requestAI} disabled={!session||Boolean(busy)}>{busy==="ai"?"AI ishlayapti...":"AI bilan kod taklifini yaratish"}</button>
            <small>AI limiti: 2 so‘rov / daqiqa / hisob. Yuborgan kodingiz Groq AI xizmatiga qayta ishlash uchun uzatiladi. Maxfiy kalit, email yoki shaxsiy ma’lumot yubormang.</small>
            {proposal && (
              <div className="workbench-proposal">
                <span className="eyebrow">REVIEW BEFORE APPLY / FILE DIFF</span>
                <strong>{proposal.summary}</strong>
                <div className="workbench-proposal-stats">
                  <span>{proposalReviewFiles.length} ta fayl</span>
                  <span>{proposalReviewFiles.filter((file) => file.exists).length} ta o‘zgarish</span>
                  <span>{proposalReviewFiles.filter((file) => !file.exists).length} ta yangi fayl</span>
                  <span>{selectedProposalCount} ta tanlangan</span>
                </div>
                <div className="workbench-proposal-file-list" aria-label="AI taklifidagi fayllarni qo‘llash uchun tanlash">
                  {proposalReviewFiles.map((file) => (
                    <label className="workbench-proposal-file" key={file.path}>
                      <input
                        type="checkbox"
                        checked={selectedProposalPaths.includes(file.path)}
                        onChange={(event) => setSelectedProposalPaths((current) => event.target.checked ? [...current, file.path] : current.filter((path) => path !== file.path))}
                      />
                      <span className="workbench-proposal-file-copy">
                        <strong>{file.path}</strong>
                        <small>{file.exists ? "Mavjud fayl o‘zgaradi" : "Yangi fayl"} · +{file.diff.additions} / −{file.diff.deletions}</small>
                      </span>
                    </label>
                  ))}
                </div>
                {activeProposalFile && (
                  <>
                    <label className="workbench-diff-select">
                      <span>DIFF / KO‘RILADIGAN FAYL</span>
                      <select aria-label="Diff ko‘riladigan fayl" value={activeProposalFile.path} onChange={(event)=>setProposalFile(event.target.value)}>
                        {proposalReviewFiles.map((file)=><option key={file.path} value={file.path}>{file.path}</option>)}
                      </select>
                    </label>
                    <div className="workbench-diff-meta">
                      <strong>{activeProposalFile.path}</strong>
                      <span>{activeProposalFile.exists ? "MAVJUD FAYL" : "YANGI FAYL"} · +{activeProposalFile.diff.additions} / −{activeProposalFile.diff.deletions}</span>
                    </div>
                    <div className="workbench-diff" role="region" aria-label={activeProposalFile.path + " satrlar farqi"} tabIndex={0}>
                      {activeProposalFile.diff.rows.length ? activeProposalFile.diff.rows.map((row, index) => (
                        row.type === "omitted" ? (
                          <div className="workbench-diff-omitted" key={activeProposalFile.path + "-omitted-" + index}>… {row.text}</div>
                        ) : (
                          <div className={"workbench-diff-line is-" + row.type} key={activeProposalFile.path + "-line-" + index}>
                            <span>{row.oldLine ?? ""}</span>
                            <span>{row.newLine ?? ""}</span>
                            <b>{row.type === "add" ? "+" : row.type === "remove" ? "−" : " "}</b>
                            <code>{row.text || " "}</code>
                          </div>
                        )
                      )) : <p className="workbench-diff-empty">Fayl mazmuni o‘zgarmagan.</p>}
                    </div>
                    <small className="workbench-diff-note">
                      {activeProposalFile.diff.approximate
                        ? "Katta fayl: o‘zgarish oralig‘i ixcham ko‘rinishda berildi; to‘liq kodni editor’da solishtiring."
                        : "Yashil satrlar — qo‘shiladi, qizil satrlar — olib tashlanadi, oddiy satrlar — o‘zgarishsiz."}
                    </small>
                  </>
                )}
                {proposal.warnings?.map((warning,index)=><p className="workbench-warning" key={index}>{warning}</p>)}
                <button className="workbench-full-button" type="button" onClick={applyProposal} disabled={selectedProposalCount === 0}>Tanlangan fayllarni qo‘llash ({selectedProposalCount})</button>
                <button className="workbench-muted-button" type="button" onClick={()=>{setProposal(null);setSelectedProposalPaths([]);}}>Bekor qilish</button>
              </div>
            )}
          </section>
          <section className="workbench-panel">
            <div className="workbench-panel-heading"><span>04 / HISTORY</span><button type="button" onClick={()=>setShowHistory((v)=>!v)}>{showHistory?"Yopish":"Ko‘rish"}</button></div>
            {showHistory && (
              <div className="workbench-history">
                <strong>Local snapshots</strong>
                {localSnapshots.map((snapshot)=>(
                  <button type="button" key={snapshot.id} onClick={()=>{
                    if(window.confirm("Local snapshot tiklansinmi?")){const validation=validateLocalFiles(snapshot.files);if(!validation.ok){setStatus("Local snapshot tiklanmadi: "+validation.error);return;}saveSnapshot("Local snapshot tiklashdan oldingi holat");setWorkspace((v)=>({...v,files:validation.files}));setActiveFile(Object.prototype.hasOwnProperty.call(validation.files,"index.html")?"index.html":"index.htm");}
                  }}>
                    <span>#{snapshot.id.slice(-6)} · {new Date(snapshot.createdAt).toLocaleString()}</span>
                    <small>{snapshot.note || "Local snapshot"}</small>
                  </button>
                ))}
                {session && workspace.cloudId && (
                  <>
                    <strong>Cloud versions</strong>
                    <button type="button" onClick={()=>loadCloudVersions(workspace.cloudId)}>History’ni yangilash</button>
                    {cloudVersions.map((version)=><button type="button" key={version.id} onClick={()=>restoreCloudVersion(version)}>Revision {version.revision} · {new Date(version.created_at).toLocaleString()}</button>)}
                  </>
                )}
              </div>
            )}
          </section>
        </aside>

        <section className="workbench-editor-panel">
          <div className="workbench-editor-heading"><span>EDITOR / {activeFile}</span><div><span>{(new TextEncoder().encode(activeContent).byteLength/1024).toFixed(1)} KB</span><button type="button" onClick={()=>navigator.clipboard?.writeText(activeContent)}>Copy file</button></div></div>
          <Suspense fallback={<div className="workbench-editor-loading">CODE EDITOR LOADING…</div>}>
            <WorkbenchCodeEditor
              value={activeContent}
              path={activeFile}
              onChange={updateFile}
            />
          </Suspense>
          <div className="workbench-editor-footer">
            <label className="workbench-import-button">ZIP import<input type="file" accept=".zip,application/zip" onChange={importZip} disabled={!rightsConfirmed||Boolean(busy)}/></label>
            <button type="button" onClick={exportZip}>ZIP eksport ↓</button>
          </div>
        </section>

        <section className="workbench-preview-panel">
          <div className="workbench-preview-heading"><span>PREVIEW / ISOLATED</span><button type="button" onClick={()=>setPreviewOpen((v)=>!v)}>{previewOpen?"Yashirish":"Ko‘rsatish"}</button></div>
          {previewOpen ? <iframe key={previewKey} title={"PROJECT "+id+" isolated preview"} className="workbench-preview-frame" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={previewDoc}/> : <div className="workbench-preview-empty">Preview yashirilgan.</div>}
          <div className="workbench-preview-notes">
            <span>ISOLATED PREVIEW</span>
            <p>Preview alohida sandbox iframe’da ishlaydi: parent sahifaga, cookie’ga va tarmoq API’lariga kirish bloklangan. External assetlar yuklanmaydi. Faqat HTML, CSS va oddiy classic JavaScript ishga tushadi.</p>
            <p>rea-evidence/ ichidagi import qilingan REA source fayllari faqat o‘rganish va AI konteksti uchun saqlanadi; preview’da avtomatik ishlatilmaydi.</p>
            {unsupportedPreviewFiles.length > 0 && <p className="workbench-warning">Preview’da ishga tushirilmaydigan fayllar: {unsupportedPreviewFiles.join(", ")}. Ularni build tool yoki module resolver bilan alohida ishga tushirish kerak.</p>}
          </div>
        </section>
      </div>

      <div className="workbench-bottom">
        <div><span className="eyebrow">PROJECT GOAL</span><p>{project.goal}</p></div>
        <a href={`#projects/${id}`}>PROJECT BRIEF’GA QAYTISH ↗</a>
      </div>
    </section>
  );
}
