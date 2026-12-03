import { useEffect, useState } from "react";
import { analyseExperiment, parseObservationSeries } from "./lib/prooflab-engine.js";
import "./prooflab.css";

const STORAGE_KEY = "talqerin.prooflab.records.v1";

const DEMO = {
  title: "Kesh optimizatsiyasi",
  question: "Kesh mexanizmi sahifa yuklanish vaqtini kamaytiradimi?",
  hypothesis: "Kesh yoqilgan variantdagi yuklanish vaqti nazorat variantiga nisbatan pastroq bo‘ladi.",
  metric: "Sahifa yuklanish vaqti (soniya)",
  direction: "lower",
  assignment: "randomized",
  protocol: "Bir xil qurilma va tarmoq sharoitida, bir xil sahifani qayta-qayta o‘lchash. Guruhga ajratish tasodifiy bo‘lishi kerak.",
  successRule: "O‘rtacha vaqt kamida 10% qisqarsin; natija qo‘shimcha real sinov bilan takrorlansin.",
  sampleA: "2.8, 3.1, 2.9, 3.4, 3.0, 3.2, 2.7, 3.3",
  sampleB: "2.1, 2.3, 2.0, 2.4, 2.2, 2.1, 2.5, 2.0"
};

function readHistory() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((item) => item && item.id && item.form && item.result).slice(0, 8) : [];
  } catch {
    return [];
  }
}

function formatNumber(value, digits = 3) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: digits }).format(value);
}

function formatPValue(value) {
  if (!Number.isFinite(value)) return "—";
  if (value < 0.0001) return "< 0,0001";
  return formatNumber(value, 4);
}

function Metric({ label, value, note }) {
  return (
    <div className="prooflab-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

function barWidth(value, a, b) {
  const maximum = Math.max(Math.abs(a), Math.abs(b), 0.000001);
  return Math.max(2, Math.min(100, Math.abs(value) / maximum * 100));
}

function ResultPanel({ result, assignment, metric, title, successRule }) {
  const meetsThreshold = result.randomization.pValue < 0.05;
  const directionText = result.directionAligned ? "Kutilgan yo‘nalishga mos" : result.improvement === 0 ? "O‘zgarish yo‘q" : "Kutilgan yo‘nalishga mos emas";
  const signalText = meetsThreshold
    ? result.directionAligned ? "Kuzatilgan farq mezondan o‘tdi" : "Farq bor, lekin teskari yo‘nalishda"
    : "Belgilangan mezon uchun dalil yetarli emas";
  const relative = result.improvementPercent === null ? "Bazaviy o‘rtacha 0 — foiz hisoblanmadi" : formatNumber(result.improvementPercent, 2) + "%";
  const method = result.randomization.method === "exact" ? "BARCHA AJRATISHLAR HISOBLANDI" : result.randomization.permutations.toLocaleString("uz-UZ") + " TAKRORIY PERMUTATSIYA";

  return (
    <section className="prooflab-result-panel" id="prooflab-results" aria-labelledby="prooflab-results-title" aria-live="polite">
      <div className="prooflab-result-heading">
        <div>
          <span className="prooflab-kicker">02 / HISOBLANGAN NATIJA</span>
          <h2 id="prooflab-results-title">Natija va dalil.</h2>
        </div>
        <span className="prooflab-result-tag">{meetsThreshold ? "P < 0.05" : "P ≥ 0.05"}</span>
      </div>
      <div className="prooflab-conclusion">
        <span>TAHLIL XULOSASI / EHTIYOTKOR TALQIN</span>
        <strong>{signalText}</strong>
        <p>{directionText}. Bu statistik natija o‘z-o‘zidan sabab-oqibatni yoki texnologiyaning umumiy foydasini isbotlamaydi.</p>
      </div>
      <p className="prooflab-result-context"><strong>{title}</strong> · {metric}. Oldindan belgilangan mezon: {successRule}</p>
      <div className="prooflab-results-grid">
        <Metric label={"A guruhi · o‘rtacha (" + metric + ")"} value={formatNumber(result.groupA.mean)} note={"n = " + result.groupA.count + " · median " + formatNumber(result.groupA.median) + " · s = " + formatNumber(result.groupA.standardDeviation)} />
        <Metric label={"B guruhi · o‘rtacha (" + metric + ")"} value={formatNumber(result.groupB.mean)} note={"n = " + result.groupB.count + " · median " + formatNumber(result.groupB.median) + " · s = " + formatNumber(result.groupB.standardDeviation)} />
        <Metric label="Yo‘nalish bo‘yicha o‘zgarish" value={relative} note={result.improvement >= 0 ? "Kutilgan tomonga yoki o‘zgarmagan" : "Kutilgan tomonga emas"} />
        <Metric label="O‘rtacha farq (B − A)" value={formatNumber(result.difference)} note="Asl o‘lchov birligida" />
        <Metric label="Ikki tomonlama p-qiymat" value={formatPValue(result.randomization.pValue)} note="Permutatsiya taqqoslash testi" />
        <Metric label="Cohen’s d" value={formatNumber(result.cohensD)} note="Standartlashtirilgan farq; null = dispersiya 0" />
      </div>
      <div className="prooflab-ci">
        <div><span>95% BOOTSTRAP ORALIG‘I / B − A</span><strong>[{formatNumber(result.confidenceInterval.lower)}, {formatNumber(result.confidenceInterval.upper)}]</strong></div>
        <div><span>HISOBLASH USULI</span><strong>{method}</strong></div>
      </div>
      <div className="prooflab-group-compare" aria-label="A va B guruhlarining o‘rtacha qiymatlarini taqqoslash">
        <div className="prooflab-bar-row"><span>A / nazorat</span><div><i style={{ width: barWidth(result.groupA.mean, result.groupA.mean, result.groupB.mean) + "%" }} /></div><strong>{formatNumber(result.groupA.mean)}</strong></div>
        <div className="prooflab-bar-row"><span>B / sinov</span><div><i style={{ width: barWidth(result.groupB.mean, result.groupA.mean, result.groupB.mean) + "%" }} /></div><strong>{formatNumber(result.groupB.mean)}</strong></div>
      </div>
      {assignment !== "randomized" && (
        <p className="prooflab-warning">Guruhlar tasodifiy ajratilmagan yoki bu tasdiqlanmagan. p-qiymatni tasodifiy tajriba dalili yoki sababiy xulosa sifatida talqin qilmang.</p>
      )}
      {result.cautions.map((item) => <p className="prooflab-caution" key={item}>• {item}</p>)}
    </section>
  );
}

export default function ProofLabPage() {
  useEffect(() => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, []);

  const [form, setForm] = useState({
    title: "",
    question: "",
    hypothesis: "",
    metric: "",
    direction: "lower",
    assignment: "randomized",
    protocol: "",
    successRule: "",
    sampleA: "",
    sampleB: ""
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [history, setHistory] = useState(readHistory);
  const [historyOpen, setHistoryOpen] = useState(false);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setResult(null);
    setError("");
    setNotice("");
  }

  function loadDemo() {
    setForm(DEMO);
    setResult(null);
    setError("");
    setNotice("Namunaviy ma’lumotlar joylandi. Bular real o‘lchov emas.");
  }

  function runAnalysis(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const valuesA = parseObservationSeries(form.sampleA, "A / nazorat guruhi");
      const valuesB = parseObservationSeries(form.sampleB, "B / sinov guruhi");
      const calculated = analyseExperiment(valuesA, valuesB, form.direction);
      setResult({ ...calculated, valuesA, valuesB, analysedAt: new Date().toISOString() });
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "Ma’lumotlarni tekshirishda xatolik yuz berdi.");
    }
  }

  function makeSnapshot() {
    return {
      schemaVersion: 1,
      id: "proof-" + Date.now(),
      createdAt: new Date().toISOString(),
      form: { ...form },
      result
    };
  }

  function saveExperiment() {
    if (!result) {
      setError("Avval kuzatuvlarni hisoblang, keyin saqlang.");
      return;
    }
    const snapshot = makeSnapshot();
    const next = [snapshot, ...history.filter((item) => item.id !== snapshot.id)].slice(0, 8);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setHistory(next);
      setNotice("Tajriba shu qurilmaning brauzer xotirasiga saqlandi.");
      setError("");
    } catch {
      setError("Brauzer xotirasiga saqlab bo‘lmadi. Qurilmada joy yetarli ekanini tekshiring.");
    }
  }

  function exportReport() {
    if (!result) {
      setError("Avval tajribani hisoblang, keyin hisobotni eksport qiling.");
      return;
    }
    const report = {
      product: "TALQERIN ProofLab",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      experiment: { ...form },
      observations: { control: result.valuesA, intervention: result.valuesB },
      analysis: result,
      interpretation: [
        "p-qiymat sabab-oqibatni o‘z-o‘zidan isbotlamaydi.",
        "Randomizatsiya testi faqat tajriba dizayni va almashinuvchanlik taxminlari mos bo‘lganda design-based dalil beradi.",
        "Bootstrap oralig‘i namuna hajmi, mustaqil kuzatuv va o‘lchov sifatiga bog‘liq."
      ]
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "talqerin-prooflab-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice("JSON hisobot tayyorlandi. Unda xom kuzatuvlar va hisoblash tafsilotlari bor.");
    setError("");
  }

  function loadSnapshot(snapshot) {
    setForm(snapshot.form);
    setResult(snapshot.result);
    setError("");
    setNotice("Saqlangan tajriba ochildi.");
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function removeSnapshot(id) {
    const next = history.filter((item) => item.id !== id);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setHistory(next);
      setNotice("Tajriba brauzer tarixidan o‘chirildi.");
    } catch {
      setError("Tarixni yangilab bo‘lmadi.");
    }
  }

  return (
    <main id="main-content" className="editorial-route-main prooflab-route-main" tabIndex="-1">
      <section className="prooflab-page section-wrap" data-space="prooflab" aria-labelledby="prooflab-title">
        <div className="prooflab-topline">
          <span>03 / TALQERIN LAB · PROOFLAB</span>
          <span>LOCAL COMPUTE / NO SERVER UPLOAD</span>
        </div>
        <div className="prooflab-heading">
          <div>
            <span className="prooflab-kicker">EXPERIMENTAL INTELLIGENCE / RESEARCH TOOL</span>
            <h1 id="prooflab-title">G‘oyani sinang.<br /><em>Dalilni o‘lchang.</em></h1>
          </div>
          <p>Gipotezani yozing, nazorat va sinov guruhlaridan sonli kuzatuvlarni kiriting. ProofLab farqni, noaniqlikni va randomizatsiya testini hisoblaydi — xulosani esa dalildan ortiq ko‘rsatmaydi.</p>
        </div>

        <div className="prooflab-status-strip">
          <div><span className="prooflab-status-dot" /><strong>ENGINE READY</strong><small>Deterministik hisoblash · brauzer ichida</small></div>
          <div><strong>2</strong><small>Taqqoslash guruhi</small></div>
          <div><strong>12,000</strong><small>Monte Carlo maksimumi</small></div>
          <div><strong>2,000</strong><small>Bootstrap qayta tanlash</small></div>
        </div>

        <div className="prooflab-section-intro">
          <span>01 / TAJRIBA PROTOKOLI</span>
          <button type="button" onClick={loadDemo}>Namunaviy tajribani yuklash ↗</button>
        </div>

        <form className="prooflab-form" onSubmit={runAnalysis}>
          <section className="prooflab-card prooflab-protocol-card" aria-labelledby="prooflab-protocol-title">
            <div className="prooflab-card-title"><span>01A / DEFINE</span><h2 id="prooflab-protocol-title">Savol va gipoteza</h2></div>
            <label className="prooflab-field">Tajriba nomi
              <input id="prooflab-title-input" value={form.title} onChange={(event) => updateField("title", event.target.value)} maxLength={100} required placeholder="Masalan: yangi algoritm samaradorligi" />
            </label>
            <label className="prooflab-field">Tadqiqot savoli
              <input id="prooflab-question" value={form.question} onChange={(event) => updateField("question", event.target.value)} maxLength={220} required placeholder="Nimani aniqlamoqchisiz?" />
            </label>
            <label className="prooflab-field">Tekshiriladigan gipoteza
              <textarea id="prooflab-hypothesis" value={form.hypothesis} onChange={(event) => updateField("hypothesis", event.target.value)} maxLength={700} rows={3} required placeholder="Qaysi natijani kutyapsiz va nima sababdan?" />
            </label>
            <div className="prooflab-field-grid">
              <label className="prooflab-field">O‘lchanadigan ko‘rsatkich
                <input id="prooflab-metric" value={form.metric} onChange={(event) => updateField("metric", event.target.value)} maxLength={80} required placeholder="Masalan: vaqt (soniya)" />
              </label>
              <label className="prooflab-field">Yaxshi natija yo‘nalishi
                <select id="prooflab-direction" value={form.direction} onChange={(event) => updateField("direction", event.target.value)}>
                  <option value="lower">Ko‘rsatkich kamayishi yaxshi</option>
                  <option value="higher">Ko‘rsatkich oshishi yaxshi</option>
                </select>
              </label>
            </div>
            <div className="prooflab-field-grid">
              <label className="prooflab-field">Guruhlar qanday ajratildi?
                <select id="prooflab-assignment" value={form.assignment} onChange={(event) => updateField("assignment", event.target.value)}>
                  <option value="randomized">Tasodifiy (randomizatsiya)</option>
                  <option value="not-randomized">Tasodifiy emas</option>
                  <option value="unknown">Aniq bilmayman</option>
                </select>
              </label>
              <label className="prooflab-field">Oldindan belgilangan muvaffaqiyat mezoni
                <input id="prooflab-success-rule" value={form.successRule} onChange={(event) => updateField("successRule", event.target.value)} maxLength={240} required placeholder="Masalan: kamida 10% yaxshilanish" />
              </label>
            </div>
            <label className="prooflab-field">Tajriba sharoiti va nazorat qilinadigan omillar
              <textarea id="prooflab-protocol" value={form.protocol} onChange={(event) => updateField("protocol", event.target.value)} maxLength={600} rows={3} required placeholder="Qurilma, muhit, o‘lchash usuli va boshqa omillar..." />
            </label>
          </section>

          <section className="prooflab-card prooflab-observation-card" aria-labelledby="prooflab-data-title">
            <div className="prooflab-card-title"><span>01B / MEASURE</span><h2 id="prooflab-data-title">O‘lchovlar</h2></div>
            <p className="prooflab-card-description">Har bir guruhga kamida 2 ta son kiriting. Sonlarni vergul, nuqtali vergul yoki yangi qatordan ajrating. O‘nli kasrda nuqta ishlating.</p>
            <label className="prooflab-field">A / Nazorat guruhi
              <textarea id="prooflab-sample-a" value={form.sampleA} onChange={(event) => updateField("sampleA", event.target.value)} rows={6} required placeholder="2.8, 3.1, 2.9, 3.4..." />
              <small>Amaldagi yoki boshlang‘ich usul natijalari</small>
            </label>
            <label className="prooflab-field">B / Sinov guruhi
              <textarea id="prooflab-sample-b" value={form.sampleB} onChange={(event) => updateField("sampleB", event.target.value)} rows={6} required placeholder="2.1, 2.3, 2.0, 2.4..." />
              <small>Yangi usul yoki prototip natijalari</small>
            </label>
            <div className="prooflab-data-rule"><strong>MAXFIYLIK / XAVFSIZLIK</strong><p>Shaxsiy, maxfiy yoki boshqa odamni aniqlaydigan ma’lumotlarni kiritmang. Hisoblash brauzerda bajariladi; bu sahifa kuzatuvlarni serverga yubormaydi.</p></div>
            <button className="prooflab-run-button" type="submit">Tajriba natijasini hisoblash <span>↗</span></button>
            <p className="prooflab-input-limit">CHEGARA: HAR BIR GURUHDA 2–150 TA SON · FAQAT SONLI KUZATUVLAR</p>
          </section>
        </form>

        {error && <p className="prooflab-message is-error" role="alert">{error}</p>}
        {notice && <p className="prooflab-message" role="status">{notice}</p>}

        {result && <ResultPanel result={result} assignment={form.assignment} metric={form.metric} title={form.title} successRule={form.successRule} />}

        <section className="prooflab-next-steps" aria-label="Keyingi tadqiqot qadamlari">
          <div><span>03 / REPRODUCE</span><strong>Qayta tekshir</strong><p>Hisobotni JSON shaklida eksport qiling. Boshqa tadqiqotchi ayni ma’lumot bilan natijani qayta hisoblay oladi.</p></div>
          <div><span>04 / REVIEW</span><strong>Cheklovlarni yoz</strong><p>O‘lchov sharoiti, tanlanma va tashqi omillarni alohida tekshiring. Bir martalik farqni katta kashfiyot deb e’lon qilmang.</p></div>
          <div><span>05 / PUBLISH</span><strong>Dalil bilan ulash</strong><p>Sinov protokoli va ruxsat etilgan natijalarni hujjatlashtiring. Shaxsiy yoki maxfiy xom ma’lumotni ommaga chiqarmang.</p></div>
        </section>

        <section className="prooflab-history">
          <div className="prooflab-history-heading">
            <div><span>LOCAL EXPERIMENT VAULT</span><h2>Saqlangan tajribalar</h2></div>
            <button type="button" onClick={() => setHistoryOpen((value) => !value)} aria-expanded={historyOpen}>{historyOpen ? "Yopish" : "Tarixni ko‘rish (" + history.length + ")"}</button>
          </div>
          {result && <div className="prooflab-action-row"><button type="button" onClick={saveExperiment}>Brauzerda saqlash ↓</button><button type="button" onClick={exportReport}>JSON hisobotni eksport qilish ↗</button></div>}
          {historyOpen && (
            history.length ? <div className="prooflab-history-list">
              {history.map((item) => (
                <article className="prooflab-history-item" key={item.id}>
                  <div><span>{new Date(item.createdAt).toLocaleString("uz-UZ")}</span><strong>{item.form.title || "Nomsiz tajriba"}</strong><small>{item.form.metric} · p = {formatPValue(item.result.randomization.pValue)}</small></div>
                  <div><button type="button" onClick={() => loadSnapshot(item)}>Ochish</button><button type="button" onClick={() => removeSnapshot(item.id)} aria-label={item.form.title + " tajribasini o‘chirish"}>O‘chirish</button></div>
                </article>
              ))}
            </div> : <p className="prooflab-history-empty">Hozircha saqlangan tajriba yo‘q. Hisoblangan natijani brauzer xotirasiga saqlashingiz mumkin.</p>
          )}
        </section>

        <div className="prooflab-boundary">
          <strong>PROTOTIP HOLATI / RESEARCH TOOL — V1</strong>
          <p>Bu mustaqil tajriba prototipi, sertifikatlangan ilmiy dastur yoki ekspert tekshiruvi o‘rnini bosuvchi vosita emas. U ikki mustaqil guruhning sonli ko‘rsatkichlarini taqqoslash uchun mo‘ljallangan; murakkab eksperimental dizaynlar, vaqt qatorlari, klasterlangan ma’lumotlar va ko‘p omilli tahlillarni hozircha qo‘llamaydi.</p>
        </div>
      </section>
    </main>
  );
}
