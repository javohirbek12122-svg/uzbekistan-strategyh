const state = {
  token: "",
  nodeReady: false,
  reaReady: false,
  browserRunning: false,
  targets: [],
  busy: false,
};

const $ = (selector) => document.querySelector(selector);
const elements = {
  nodeStatus: $("#node-status"),
  nodeDetail: $("#node-detail"),
  reaStatus: $("#rea-status"),
  reaDetail: $("#rea-detail"),
  browserStatus: $("#browser-status"),
  browserDetail: $("#browser-detail"),
  start: $("#start-browser"),
  stop: $("#stop-browser"),
  refresh: $("#refresh-targets"),
  targetSelect: $("#target-select"),
  targetCount: $("#target-count"),
  selectedTarget: $("#selected-target"),
  project: $("#project-select"),
  observation: $("#observation-select"),
  authorized: $("#authorized"),
  secrets: $("#secrets-acknowledged"),
  capture: $("#capture"),
  resultPanel: $("#result-panel"),
  resultSummary: $("#result-summary"),
  resultMetrics: $("#result-metrics"),
  evidenceDownload: $("#evidence-download"),
  zipDownload: $("#zip-download"),
  workbench: $("#workbench-link"),
  toast: $("#toast"),
};

function toast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 5200);
}

async function api(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-TALQERIN-TOKEN": state.token,
    },
    body: JSON.stringify(body || {}),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || "Local Companion so‘rovi bajarilmadi.");
  }
  return payload;
}

function setBusy(isBusy) {
  state.busy = isBusy;
  elements.start.disabled = isBusy || state.browserRunning;
  elements.stop.disabled = isBusy || !state.browserRunning;
  elements.refresh.disabled = isBusy || !state.browserRunning;
  updateCaptureButton();
}

function updateCaptureButton() {
  elements.capture.disabled = state.busy
    || !state.browserRunning
    || !elements.targetSelect.value
    || !elements.authorized.checked
    || !elements.secrets.checked;
}

function setBrowserRunning(running, label = "Dedicated profile") {
  state.browserRunning = Boolean(running);
  elements.browserStatus.textContent = running ? "Ishlayapti" : "Yopiq";
  elements.browserDetail.textContent = label;
  elements.start.disabled = state.busy || state.browserRunning;
  elements.stop.disabled = state.busy || !state.browserRunning;
  elements.refresh.disabled = state.busy || !state.browserRunning;
  if (!running) {
    state.targets = [];
    elements.targetSelect.innerHTML = '<option value="">Avval Chrome oynasini oching</option>';
    elements.targetSelect.disabled = true;
    elements.selectedTarget.hidden = true;
    elements.targetCount.textContent = "Hali target topilmadi";
  }
  updateCaptureButton();
}

function renderTargets(targets) {
  state.targets = targets;
  elements.targetSelect.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = targets.length ? "Tahlil qilinadigan sahifani tanlang" : "Ochiq sahifalar topilmadi";
  elements.targetSelect.append(placeholder);

  for (const target of targets) {
    const option = document.createElement("option");
    option.value = target.id;
    option.textContent = target.title + " · " + target.url;
    elements.targetSelect.append(option);
  }

  elements.targetSelect.disabled = targets.length === 0;
  elements.targetCount.textContent = targets.length + " ta page target";
  elements.selectedTarget.hidden = true;
  updateCaptureButton();
}

function countValue(counts, key) {
  const value = Number(counts?.[key] || 0);
  return Number.isFinite(value) ? value.toLocaleString("uz-UZ") : "0";
}

function renderCapture(result) {
  elements.resultPanel.hidden = false;
  elements.resultSummary.textContent = result.target.title + " · " + result.target.url;
  const metrics = [
    ["Frames", "frames"],
    ["DOM nodes", "dom_nodes"],
    ["Accessibility", "accessibility_nodes"],
    ["Scripts", "scripts"],
    ["Resources", "resources"],
    ["Network", "network_requests"],
    ["Console", "console_events"],
    ["Workers", "workers"],
  ];
  elements.resultMetrics.replaceChildren();
  for (const [label, key] of metrics) {
    const card = document.createElement("div");
    card.className = "metric";
    const number = document.createElement("strong");
    number.textContent = countValue(result.evidence?.summary?.counts, key);
    const caption = document.createElement("small");
    caption.textContent = label;
    card.append(number, caption);
    elements.resultMetrics.append(card);
  }

  elements.evidenceDownload.href = result.evidenceUrl;
  elements.zipDownload.href = result.zipUrl || "#";
  elements.zipDownload.hidden = !result.zipUrl;
  elements.evidenceDownload.onclick = (event) => {
    event.preventDefault();
    void downloadArtifact(result.evidenceUrl, "REA-EVIDENCE.json").catch((error) => toast(error.message, true));
  };
  elements.zipDownload.onclick = (event) => {
    event.preventDefault();
    if (result.zipUrl) void downloadArtifact(result.zipUrl, "REA-SCRIPTS.zip").catch((error) => toast(error.message, true));
  };
  elements.workbench.href = result.workbenchUrl;

  const note = result.importedScriptCount
    ? result.importedScriptCount + " ta script source kichik UTF-8 fayl sifatida ZIP’ga kiritildi."
    : "REA bu capture’dan Workbench import limitlariga mos source fayl topmadi. Evidence summary tayyor.";
  const skipped = result.skippedScriptCount
    ? " " + result.skippedScriptCount + " ta source cheklov yoki mavjud emasligi sabab chetlatildi."
    : "";
  toast(note + skipped);
}

async function downloadArtifact(path, filename) {
  if (!path || !state.token) throw new Error("Download uchun local session tayyor emas.");
  const response = await fetch(path, {
    headers: { "X-TALQERIN-TOKEN": state.token },
    cache: "no-store",
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Download bajarilmadi.");
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

async function startBrowser() {
  setBusy(true);
  elements.start.textContent = "Brauzer ochilmoqda…";
  try {
    const result = await api("/api/browser/start");
    setBrowserRunning(true, result.browser + " · alohida profil");
    toast("Alohida " + result.browser + " oynasi ochildi. Kerakli sahifaga o‘zing o‘t.");
  } catch (error) {
    toast(error.message, true);
  } finally {
    elements.start.innerHTML = 'Chrome / Edge’ni ochish <span>↗</span>';
    setBusy(false);
  }
}

async function refreshTargets() {
  setBusy(true);
  elements.refresh.textContent = "Qidirilmoqda…";
  try {
    const result = await api("/api/browser/targets");
    renderTargets(result.targets || []);
    toast(result.targets?.length
      ? result.targets.length + " ta browser sahifasi topildi."
      : "Ochiq page topilmadi. Alohida Chrome oynasida sahifaga o‘t.");
  } catch (error) {
    toast(error.message, true);
  } finally {
    elements.refresh.textContent = "Targetlarni yangilash ↻";
    setBusy(false);
  }
}

async function captureSelectedTarget() {
  const targetId = elements.targetSelect.value;
  if (!targetId) return toast("Avval browser sahifasini tanlang.", true);
  setBusy(true);
  elements.capture.textContent = "REA kuzatuv va export bajaryapti…";
  elements.resultPanel.hidden = true;
  try {
    const result = await api("/api/browser/capture", {
      targetId,
      projectId: elements.project.value,
      observationMs: Number(elements.observation.value),
      authorized: elements.authorized.checked,
      secretsAcknowledged: elements.secrets.checked,
    });
    renderCapture(result);
  } catch (error) {
    toast(error.message, true);
  } finally {
    elements.capture.innerHTML = 'REA capture + export <span>↗</span>';
    setBusy(false);
  }
}

async function stopBrowser() {
  if (!window.confirm("Companion ochgan alohida Chrome oynasini yopasizmi? Asosiy Chrome profilingizga tegilmaydi.")) return;
  setBusy(true);
  try {
    const result = await api("/api/browser/stop");
    setBrowserRunning(false);
    toast(result.message || "Browser yopildi.");
  } catch (error) {
    toast(error.message, true);
  } finally {
    setBusy(false);
  }
}

async function bootstrap() {
  for (let number = 1; number <= 50; number += 1) {
    const value = String(number).padStart(3, "0");
    const option = document.createElement("option");
    option.value = value;
    option.textContent = "PROJECT " + value;
    elements.project.append(option);
  }

  try {
    const response = await fetch("/api/bootstrap", { cache: "no-store" });
    if (!response.ok) throw new Error("Local status endpoint javob bermadi.");
    const data = await response.json();
    state.token = data.token;
    state.nodeReady = data.nodeReady;
    state.reaReady = data.reaReady;

    elements.nodeStatus.textContent = data.nodeReady ? "Tayyor" : "Versiya eski";
    elements.nodeDetail.textContent = "Node.js " + data.nodeVersion;
    elements.reaStatus.textContent = data.reaReady ? "O‘rnatilgan" : "Topilmadi";
    elements.reaDetail.textContent = data.reaReady
      ? "rea-agents " + data.reaVersion
      : "Rasmiy paketni bir marta o‘rnating";
    if (data.reaReady) {
      elements.reaDetail.textContent = "rea-agents " + data.reaVersion;
    } else {
      elements.reaDetail.textContent = "npm install --global rea-agents@7.0.0";
    }
    setBrowserRunning(data.browserRunning);
    if (!data.nodeReady) {
      toast("Node.js REA talabiga mos emas. Qo‘llab-quvvatlanadigan Node 22/24/26 versiyasini o‘rnating.", true);
    } else if (!data.reaReady) {
      toast("REA CLI topilmadi. Rasmiy npm paketini o‘rnatgach Companion’ni qayta ishga tushiring.", true);
    }
  } catch (error) {
    toast(error.message, true);
  }
}

elements.start.addEventListener("click", startBrowser);
elements.stop.addEventListener("click", stopBrowser);
elements.refresh.addEventListener("click", refreshTargets);
elements.capture.addEventListener("click", captureSelectedTarget);
elements.targetSelect.addEventListener("change", () => {
  const selected = state.targets.find((target) => target.id === elements.targetSelect.value);
  if (selected) {
    elements.selectedTarget.hidden = false;
    elements.selectedTarget.textContent = selected.title + "\n" + selected.url;
  } else {
    elements.selectedTarget.hidden = true;
  }
  updateCaptureButton();
});
elements.authorized.addEventListener("change", updateCaptureButton);
elements.secrets.addEventListener("change", updateCaptureButton);

void bootstrap();
