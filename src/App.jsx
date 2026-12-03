import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import ProjectLibrary, { ProjectPage } from "./ProjectLibrary.jsx";
import { UzbekistanFactDialog, UzbekistanFlagButton } from "./UzbekistanFlag.jsx";
const ProjectWorkbench = lazy(() => import("./ProjectWorkbench.jsx"));

const HeroScene = lazy(() => import("./HeroScene.jsx"));

const projects = [
  { id: "orbit", number: "01", title: "Orbit", type: "Generative identity", category: "spatial", tag: "3D / IDENTITY", year: "2026", tone: "project-lime", visual: "orbit", summary: "Brend identifikatsiyasini statik logotipdan tirik vizual tizimga aylantirish tajribasi.", details: ["Procedural 3D shakllar", "Moslashuvchan vizual til", "Motion-first identifikatsiya"], stack: ["THREE.JS", "WEBGPU", "TSL", "RUST / WASM"], output: "Generativ vizual identifikatsiya prototipi", role: "TALQERIN LAB · CONCEPT STUDY" },
  { id: "forma", number: "02", title: "Forma", type: "Spatial commerce", category: "web", tag: "WEB / EXPERIENCE", year: "2026", tone: "project-violet", visual: "form", summary: "Mahsulotni katalog elementi emas, raqamli makonning markaziy qahramoni sifatida ko‘rsatadigan interfeys.", details: ["Spatial product layout", "Interaktiv ma’lumot qatlamlari", "Mobile-first navigatsiya"], stack: ["REACT", "THREE.JS", "GSAP", "RESPONSIVE UX"], output: "Spatial commerce interfeys prototipi", role: "TALQERIN LAB · CONCEPT STUDY" },
  { id: "flux", number: "03", title: "Flux", type: "Motion language", category: "motion", tag: "MOTION / SYSTEMS", year: "2026", tone: "project-orange", visual: "flux", summary: "Scroll, tezlik va foydalanuvchi harakatiga javob beradigan motion tizimi bo‘yicha izlanish.", details: ["Velocity-driven motion", "Modular transitionlar", "Reduced-motion fallback"], stack: ["GSAP", "OBSERVER", "WEBGL", "MOTION SYSTEMS"], output: "Tezlikka moslashuvchi motion prototipi", role: "TALQERIN LAB · MOTION STUDY" },
  { id: "signal", number: "04", title: "Signal", type: "Editorial digital", category: "web", tag: "EDITORIAL / WEB", year: "2026", tone: "project-blue", visual: "signal", summary: "Murakkab ma’lumotni aniq ierarxiya va tipografiya yordamida o‘qiladigan raqamli hikoyaga aylantirish.", details: ["Editorial grid", "Kontent ierarxiyasi", "Accessible reading flow"], stack: ["REACT", "CONTENT DESIGN", "ACCESSIBILITY", "DATA VISUALS"], output: "Ma’lumotga yo‘naltirilgan editorial interfeys", role: "TALQERIN LAB · CONCEPT STUDY" }
];

const services = [
  { number: "01", title: "Digital identity", tag: "STRATEGY / DESIGN", copy: "Brendning raqamli xarakterini yagona vizual tizimga aylantiramiz.", includes: ["Art direction", "Visual identity", "Design system", "Motion principles"] },
  { number: "02", title: "Interactive web", tag: "WEB / EXPERIENCE", copy: "Foydalanuvchi shunchaki ko‘rmaydi — kashf qiladi, harakat qiladi va tushunadi.", includes: ["UX architecture", "Responsive interface", "Frontend development", "Performance"] },
  { number: "03", title: "Motion systems", tag: "GSAP / WEBGPU", copy: "Harakatni bezak emas, mazmun va navigatsiya vositasi sifatida ishlatamiz.", includes: ["Motion direction", "Scroll interaction", "3D / WebGL", "Micro-interactions"] },
  { number: "04", title: "Creative technology", tag: "GENERATIVE / 3D", copy: "Dizayn va kod kesishgan nuqtada yangi raqamli tajribalar yaratamiz.", includes: ["Procedural graphics", "Creative coding", "WebGPU experiments", "Prototyping"] }
];

const processSteps = [
  { no: "01", title: "Discover", time: "TUSHUNISH", copy: "Maqsad, auditoriya va muammoni aniqlaymiz. Yechimdan oldin savolni to‘g‘ri qo‘yamiz." },
  { no: "02", title: "Define", time: "YO‘NALISH", copy: "Axborot arxitekturasi, konsepsiya va vizual tilni shakllantiramiz." },
  { no: "03", title: "Build", time: "YARATISH", copy: "Interfeys, motion va texnologiyani bir tizimda ishlab chiqamiz." },
  { no: "04", title: "Refine", time: "SAYQALLASH", copy: "Turli ekranlarda sinaymiz, tezlik va foydalanish qulayligini yaxshilaymiz." }
];

const faqs = [
  { q: "TALQERIN qanday loyihalar ustida ishlaydi?", a: "Raqamli identifikatsiya, interaktiv web-saytlar, motion tizimlari va creative technology yo‘nalishlari. Har bir loyiha brief va imkoniyatlarga qarab baholanadi." },
  { q: "Loyiha boshlash uchun nimalar kerak?", a: "Dastlab g‘oya, maqsad va taxminiy muddat yetarli. Brief-konstruktor orqali yo‘nalishni tanlab, tayyor xulosani aloqa formasiga yuborishingiz mumkin." },
  { q: "Mobil qurilmalarda ham ishlaydimi?", a: "Ha. Interfeys mobile-first tamoyili bilan ishlab chiqiladi. 3D tajriba esa qurilma quvvatiga qarab soddalashtiriladi yoki CSS fallback bilan almashtiriladi." },
  { q: "Saytni keyinchalik kengaytirish mumkinmi?", a: "Arxitektura modulli tuzilgan: yangi sahifalar, funksiyalar va integratsiyalarni mavjud tajribani buzmasdan qo‘shish ko‘zda tutiladi." },
  { q: "Loyiha narxi qanday belgilanadi?", a: "Narx loyiha ko‘lami, funksiyalar, dizayn murakkabligi va muddatiga bog‘liq. Brief ma’lumotlari dastlabki baholash uchun ishlatiladi; bu sahifada avtomatik yoki kafolatlangan narx va’da qilinmaydi." }
];

function Arrow({ diagonal = false }) {
  return <svg viewBox="0 0 18 18" aria-hidden="true" className={diagonal ? "arrow-icon arrow-diagonal" : "arrow-icon"}><path d="M3 9h11M9 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SectionHeading({ index, title, note }) {
  return <div className="section-heading reveal"><span className="eyebrow">{index} / {title}</span><span className="section-note">{note}</span></div>;
}

function DeferredHeroScene() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => setReady(true), { timeout: 1400 });
      return () => window.cancelIdleCallback?.(idleId);
    }
    const timeoutId = window.setTimeout(() => setReady(true), 420);
    return () => window.clearTimeout(timeoutId);
  }, []);
  if (!ready) return <div className="hero-scene scene-loading" aria-hidden="true" />;
  return <Suspense fallback={<div className="hero-scene scene-loading" aria-hidden="true" />}><HeroScene /></Suspense>;
}

class SceneErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("TALQERIN visual scene failed; showing CSS fallback.", error); }
  render() {
    if (this.state.failed) return <div className="hero-scene scene-webgl-unavailable" role="img" aria-label="TALQERIN abstract visual fallback" />;
    return this.props.children;
  }
}

function Header({ onOpenUzbekistanFact }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [["#work", "Ishlar"], ["#projects", "TALQERIN LAB"], ["#services", "Xizmatlar"], ["#lab", "Playground"], ["#contact", "Aloqa"]];
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);
  return (
    <>
      <a className="skip-link" href="#main-content">Asosiy qismga o‘tish</a>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="TALQERIN bosh sahifa">TALQERIN</a>
        <nav id="main-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Asosiy navigatsiya">
          {links.map(([href, label], index) => (
            <span className="nav-entry" key={href}>
              <UzbekistanFlagButton compact onClick={() => { setMenuOpen(false); onOpenUzbekistanFact?.(); }} />
              <a href={href} onClick={() => setMenuOpen(false)}>{label}<sup>0{index + 1}</sup></a>
            </span>
          ))}
        </nav>
        <div className="header-cta-wrap">
          <UzbekistanFlagButton onClick={onOpenUzbekistanFact} />
          <a className="header-cta" href="#brief">Brief yaratish <Arrow /></a>
        </div>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Menyuni yopish" : "Menyuni ochish"} aria-controls="main-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><span /><span /></button>
      </header>
      {menuOpen && <button className="nav-scrim" aria-label="Navigatsiya fonini yopish" onClick={() => setMenuOpen(false)} />}
    </>
  );
}

function ProjectVisual({ project }) {
  return (
    <div className={"project-visual " + project.tone}>
      <div className={"visual-art art-" + project.visual} aria-hidden="true">
        {Array.from({ length: project.visual === "signal" ? 8 : 5 }, (_, i) => <i key={i} />)}
        <b />
      </div>
      <span className="visual-index">N°{project.number}</span>
      <span className="visual-open"><Arrow diagonal /></span>
      <span className="visual-coordinate">TALQERIN / {project.category.toUpperCase()}</span>
    </div>
  );
}

function Portfolio() {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("featured");
  const [activeProject, setActiveProject] = useState(null);
  const dialogRef = useRef(null);
  const filteredProjects = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    const matches = projects.filter((project) => {
      const categoryMatch = filter === "all" || project.category === filter;
      const searchable = [project.title, project.type, project.summary, project.tag, ...project.stack].join(" ").toLocaleLowerCase("uz");
      return categoryMatch && (!term || searchable.includes(term));
    });
    return sortMode === "az"
      ? [...matches].sort((left, right) => left.title.localeCompare(right.title))
      : matches;
  }, [filter, query, sortMode]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeProject && !dialog.open) dialog.showModal();
    if (!activeProject && dialog.open) dialog.close();
  }, [activeProject]);

  return (
    <section className="work section-wrap" id="work">
      <SectionHeading index="03" title="Selected work" note="TALQERIN LAB / EXPERIMENTS" />
      <div className="work-heading reveal">
        <div><span className="eyebrow eyebrow-acid">CONCEPTS, NOT CLIENT CLAIMS</span><h2>Ideas made<br /><em>tangible.</em></h2></div>
        <p>Har bir tajriba — yangi savol, yangi shakl va yangi imkoniyat. Konsept ishlarni texnologiyasi, yo‘nalishi va vazifasi bo‘yicha qidiring.</p>
      </div>
      <div className="portfolio-toolbar reveal">
        <div className="filter-list" role="group" aria-label="Loyihalarni tur bo‘yicha filtrlash">
          {[[ "all", "Hammasi" ], [ "web", "Web" ], [ "spatial", "3D / Identity" ], [ "motion", "Motion" ]].map(([value, label]) => <button type="button" key={value} className={filter === value ? "filter-button is-active" : "filter-button"} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        <span className="results-count" aria-live="polite">{String(filteredProjects.length).padStart(2, "0")} / 04 STUDIES</span>
      </div>
      <div className="portfolio-tools reveal">
        <label className="portfolio-search" htmlFor="portfolio-search">
          <span>QIDIRUV / PROJECT INDEX</span>
          <input id="portfolio-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Loyiha, yo‘nalish yoki texnologiya..." />
        </label>
        <label className="portfolio-sort" htmlFor="portfolio-sort">
          <span>SARALASH</span>
          <select id="portfolio-sort" value={sortMode} onChange={(event) => setSortMode(event.target.value)}>
            <option value="featured">Tanlangan tartib</option>
            <option value="az">A dan Z gacha</option>
          </select>
        </label>
      </div>
      {filteredProjects.length ? (
        <div className="project-grid" aria-live="polite">
          {filteredProjects.map((project) => (
            <article className="project-card reveal is-visible" key={project.id}>
              <button className="project-open" type="button" onClick={() => setActiveProject(project)} aria-label={project.title + " loyihasi tafsilotlari"}>
                <ProjectVisual project={project} />
                <span className="project-meta">
                  <span><span className="eyebrow">{project.tag}</span><strong>{project.title}</strong><span className="project-type">{project.type}</span></span>
                  <span className="project-year">{project.year}<Arrow diagonal /></span>
                </span>
                <span className="project-techline">{project.stack.slice(0, 3).join(" · ")}</span>
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="portfolio-empty" role="status">
          <span>NO MATCH / 00 RESULTS</span>
          <p>Bu so‘rov bo‘yicha loyiha topilmadi. Qidiruv so‘zini yoki tanlangan filtrni o‘zgartiring.</p>
          <button type="button" className="reset-button" onClick={() => { setQuery(""); setFilter("all"); setSortMode("featured"); }}>Filtrlarni tozalash ↺</button>
        </div>
      )}
      <dialog className="project-dialog" ref={dialogRef} onClose={() => setActiveProject(null)} aria-labelledby="project-dialog-title">
        {activeProject && (
          <div className="dialog-inner">
            <div className="dialog-top"><span className="eyebrow">{activeProject.role}</span><button type="button" className="icon-button" onClick={() => setActiveProject(null)} aria-label="Tafsilotlarni yopish">×</button></div>
            <ProjectVisual project={activeProject} />
            <div className="dialog-copy">
              <div><span className="eyebrow">{activeProject.tag} / {activeProject.number}</span><h2 id="project-dialog-title">{activeProject.title}</h2></div>
              <div><p>{activeProject.summary}</p><ul>{activeProject.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></div>
            </div>
            <div className="dialog-stack">
              <span className="eyebrow">TECHNOLOGY / CONCEPT OUTPUT</span>
              <div>{activeProject.stack.map((item) => <span key={item}>{item}</span>)}</div>
              <p>{activeProject.output}</p>
              <small>Bu TALQERIN LAB konsept tadqiqoti; ko‘rsatilgan texnologiyalar loyiha natijasi haqida mijozlik yoki tijoriy da’vo emas.</small>
            </div>
            <a className="button button-acid" href="#brief" onClick={() => setActiveProject(null)}>Shunga o‘xshash g‘oya yaratish <Arrow /></a>
          </div>
        )}
      </dialog>
    </section>
  );
}

function Playground() {
  const [shape, setShape] = useState("orbit");
  const [palette, setPalette] = useState("acid");
  const [density, setDensity] = useState(3);
  const colors = { acid: { name: "Acid", value: "#d4ff4d" }, violet: { name: "Ultraviolet", value: "#b9a3ff" }, coral: { name: "Signal coral", value: "#ff826d" } };
  const activeColor = colors[palette].value;
  return (
    <section className="playground section-wrap" id="lab">
      <SectionHeading index="06" title="Open laboratory" note="INTERACTION / PLAY / REPEAT" />
      <div className="playground-heading reveal"><div><span className="eyebrow eyebrow-acid">A SMALL INTERACTIVE STUDY</span><h2>Move the<br /><em>variables.</em></h2></div><p>Bu kichik playground’da shakl, rang va zichlikni o‘zgartirib, TALQERIN vizual tizimining jonli parametrlarini sinab ko‘ring.</p></div>
      <div className="playground-grid">
        <div className={"playground-stage is-" + shape} style={{ "--play-color": activeColor, "--play-density": density, "--play-speed": String(11 - density) + "s" }}>
          <div className="stage-noise" /><div className="stage-orbit orbit-a"><i /><i /><i /></div><div className="stage-orbit orbit-b"><i /><i /></div><div className="stage-core"><span>N</span></div>
          <div className="stage-readout"><span>FORM / {shape.toUpperCase()}</span><span>FIELD / 0{density}</span></div><div className="stage-coordinates">41°18' N — 69°16' E</div>
        </div>
        <div className="playground-controls">
          <div className="control-group"><div className="control-heading"><span>01 / FORM</span><span>SHAPE SYSTEM</span></div><div className="control-options">
            {[["orbit", "Orbit"], ["grid", "Grid"], ["wave", "Wave"]].map(([value, label]) => <button key={value} type="button" className={shape === value ? "choice-button is-active" : "choice-button"} aria-pressed={shape === value} onClick={() => setShape(value)}>{label}</button>)}
          </div></div>
          <div className="control-group"><div className="control-heading"><span>02 / COLOR</span><span>CHROMATIC FIELD</span></div><div className="color-options">
            {Object.entries(colors).map(([key, colorInfo]) => <button key={key} type="button" className={palette === key ? "color-choice is-active" : "color-choice"} onClick={() => setPalette(key)} aria-pressed={palette === key} aria-label={colorInfo.name + " rangini tanlash"}><i style={{ background: colorInfo.value }} /><span>{colorInfo.name}</span></button>)}
          </div></div>
          <div className="control-group"><div className="control-heading"><label htmlFor="density-range">03 / DENSITY</label><output htmlFor="density-range">0{density} / 05</output></div><input id="density-range" className="density-range" type="range" min="1" max="5" step="1" value={density} onChange={(event) => setDensity(Number(event.target.value))} /><div className="range-labels"><span>MINIMAL</span><span>COMPLEX</span></div></div>
          <p className="playground-note">Bu tajriba lokal ishlaydi — tanlovlaringiz serverga yuborilmaydi.</p>
          <button type="button" className="reset-button" onClick={() => { setShape("orbit"); setPalette("acid"); setDensity(3); }}>Parametrlarni tiklash ↺</button>
        </div>
      </div>
    </section>
  );
}

function BriefBuilder({ onApplyBrief }) {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState({ service: "Interactive web", outcome: "Yangi raqamli tajriba yaratish", scope: ["UX / strategiya", "Frontend development"], timeframe: "1–2 oy" });
  const [copied, setCopied] = useState(false);
  const steps = ["Yo‘nalish", "Maqsad", "Ko‘lam", "Muddat"];
  const serviceOptions = ["Interactive web", "Digital identity", "Motion systems", "Creative technology"];
  const outcomeOptions = ["Yangi raqamli tajriba yaratish", "Mahsulot yoki xizmatni taqdim etish", "Brendni yangilash", "Mavjud platformani takomillashtirish"];
  const scopeOptions = ["UX / strategiya", "Visual design", "Frontend development", "3D / motion", "CMS / integratsiya"];
  const timelineOptions = ["2–4 hafta", "1–2 oy", "3+ oy", "Muddat moslashuvchan"];

  const recommendation = useMemo(() => {
    const baseScores = {
      "Interactive web": 34,
      "Digital identity": 22,
      "Motion systems": 40,
      "Creative technology": 48
    };
    const score = Math.min(94, baseScores[brief.service] + brief.scope.length * 8
      + (brief.scope.includes("3D / motion") ? 8 : 0)
      + (brief.scope.includes("CMS / integratsiya") ? 9 : 0));
    const level = score >= 72 ? "Yuqori murakkablik" : score >= 48 ? "Kengaytirilgan" : "Standart";
    const stackByService = {
      "Interactive web": ["REACT", "VITE", "RESPONSIVE UX"],
      "Digital identity": ["FIGMA", "SVG", "DESIGN SYSTEM"],
      "Motion systems": ["GSAP", "THREE.JS", "MOTION DESIGN"],
      "Creative technology": ["THREE.JS", "WEBGPU / WEBGL", "WORKERS"]
    };
    const additions = [];
    if (brief.scope.includes("UX / strategiya")) additions.push("USER RESEARCH");
    if (brief.scope.includes("Visual design")) additions.push("VISUAL SYSTEM");
    if (brief.scope.includes("Frontend development")) additions.push("FRONTEND");
    if (brief.scope.includes("3D / motion")) additions.push("3D / MOTION");
    if (brief.scope.includes("CMS / integratsiya")) additions.push("SUPABASE / API");
    return {
      score,
      level,
      stack: [...new Set([...stackByService[brief.service], ...additions])],
      deliverables: [
        "Loyiha yo‘nalishi va qisqa texnik tavsif",
        brief.scope.includes("UX / strategiya") ? "UX oqimi va foydalanuvchi ssenariylari" : "Asosiy sahifa va kontent tuzilmasi",
        brief.scope.includes("Frontend development") ? "Responsive frontend prototipi" : "Vizual/prototip konsepsiyasi",
        brief.scope.includes("3D / motion") ? "Interaktiv 3D yoki motion tajribasi" : "Sinov va sifat nazorati rejasi"
      ]
    };
  }, [brief.service, brief.scope]);



  const toggleScope = (item) => setBrief((current) => ({
    ...current,
    scope: current.scope.includes(item) ? current.scope.filter((value) => value !== item) : [...current.scope, item]
  }));

  const summary = [
    "TALQERIN — LOYIHA BRIEFI",
    "Yo‘nalish: " + brief.service,
    "Maqsad: " + brief.outcome,
    "Kerakli qismlar: " + (brief.scope.length ? brief.scope.join(", ") : "Aniqlashtiriladi"),
    "Muddat: " + brief.timeframe,
    "Murakkablik indeksi: " + recommendation.score + "/100 — " + recommendation.level,
    "Tavsiya etilgan texnologiyalar: " + recommendation.stack.join(", "),
    "",
    "Bu avtomatik dastlabki tavsiya; narx yoki aniq muddat va’dasi emas."
  ].join("\n");

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="brief-section section-wrap" id="brief">
      <SectionHeading index="07" title="Project brief" note="FROM IDEA TO CLEAR DIRECTION" />
      <div className="brief-grid">
        <div className="brief-intro reveal"><span className="eyebrow eyebrow-acid">START WITH THE WHY</span><h2>Good ideas<br />need a <em>framework.</em></h2><p>To‘rt kichik qadamda loyiha yo‘nalishini belgilang. Yakunda tayyor brief’ni aloqa formasiga olib o‘tamiz.</p><div className="brief-side-note"><span className="brief-side-symbol">✳</span><span>01 — 04<br />GUIDED PROJECT SETUP</span></div></div>
        <div className="brief-builder reveal">
          <div className="brief-progress"><div className="brief-progress-top"><span>PROJECT CONFIGURATOR</span><span>{String(Math.min(step + 1, 4)).padStart(2, "0")} / 04</span></div><div className="progress-track"><span style={{ width: (Math.min(step + 1, 4) / 4 * 100) + "%" }} /></div><div className="step-labels">{steps.map((label, index) => <span className={index <= step ? "is-current" : ""} key={label}>{label}</span>)}</div></div>

          {step === 0 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">01 / YO‘NALISH</span><h3>Qanday ish ustida ishlaymiz?</h3><div className="brief-choice-grid">{serviceOptions.map((item) => <button type="button" key={item} className={brief.service === item ? "brief-choice is-selected" : "brief-choice"} aria-pressed={brief.service === item} onClick={() => setBrief((current) => ({ ...current, service: item }))}>{item}<span>↗</span></button>)}</div></div>}
          {step === 1 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">02 / MAQSAD</span><h3>Loyiha nimaga xizmat qilishi kerak?</h3><div className="brief-choice-stack">{outcomeOptions.map((item) => <button type="button" key={item} className={brief.outcome === item ? "brief-choice is-selected" : "brief-choice"} aria-pressed={brief.outcome === item} onClick={() => setBrief((current) => ({ ...current, outcome: item }))}>{item}<span>↗</span></button>)}</div></div>}
          {step === 2 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">03 / KO‘LAM</span><h3>Qaysi qismlar kerak bo‘lishi mumkin?</h3><p className="step-hint">Bir nechta variantni belgilash mumkin.</p><div className="scope-options">{scopeOptions.map((item) => <label className={brief.scope.includes(item) ? "scope-option is-selected" : "scope-option"} key={item}><input type="checkbox" checked={brief.scope.includes(item)} onChange={() => toggleScope(item)} /><span className="scope-check">✓</span>{item}</label>)}</div></div>}
          {step === 3 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">04 / MUDDAT</span><h3>Qachon tayyor bo‘lishi kerak?</h3><div className="brief-choice-stack">{timelineOptions.map((item) => <button type="button" key={item} className={brief.timeframe === item ? "brief-choice is-selected" : "brief-choice"} aria-pressed={brief.timeframe === item} onClick={() => setBrief((current) => ({ ...current, timeframe: item }))}>{item}<span>↗</span></button>)}</div></div>}

          {step < 4 && <div className="brief-actions"><button type="button" className="brief-back" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>← ORQAGA</button><button type="button" className="button button-acid" onClick={() => setStep((value) => Math.min(4, value + 1))}>{step < 3 ? "KEYINGI QADAM" : "BRIEF’NI KO‘RISH"} <Arrow /></button></div>}
          {step === 4 && <div className="brief-result" data-testid="brief-result"><div className="result-top"><span className="eyebrow">YOUR PROJECT OUTLINE</span><span className="result-mark">TALQERIN / 01</span></div><h3>Yo‘nalish aniq.</h3>
            <div className="brief-intelligence">
              <div className="brief-score"><div><span className="eyebrow">SCOPE COMPLEXITY</span><strong>{recommendation.score}<small>/100</small></strong><span>{recommendation.level}</span></div><div className="brief-score-track"><i style={{ width: recommendation.score + "%" }} /></div></div>
              <div className="brief-recommendation"><span className="eyebrow">TAVSIYA ETILGAN TEXNOLOGIYALAR</span><div>{recommendation.stack.map((item) => <span key={item}>{item}</span>)}</div></div>
              <div className="brief-recommendation"><span className="eyebrow">BRIEF NATIJALARI</span><ul>{recommendation.deliverables.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
            <pre>{summary}</pre><p className="brief-estimate-note">Indeks — tanlangan funksiyalar soni va xizmat turiga asoslangan qoida-dvigatelining ko‘rsatkichi. Bu narx, ish kunlari yoki kafolatlangan natija hisob-kitobi emas.</p><div className="result-actions"><button type="button" className="button button-acid" onClick={() => onApplyBrief(summary, brief.service)}>Formaga qo‘shish <Arrow /></button><button type="button" className="brief-copy" onClick={copyBrief}>{copied ? "NUSXALANDI ✓" : "BRIEF’NI NUSXALASH ↗"}</button></div><button type="button" className="brief-reset" onClick={() => { setStep(0); setCopied(false); }}>Qayta boshlash ↺</button></div>}
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section className="process-section section-wrap" id="process">
      <SectionHeading index="05" title="How we work" note="THOUGHTFUL BY DESIGN" />
      <div className="process-heading reveal"><h2>Clear steps.<br /><em>Better outcomes.</em></h2><p>Yaxshi natija tasodif emas. U izchil qarorlar va doimiy tekshiruvlardan quriladi.</p></div>
      <div className="process-grid">{processSteps.map((item) => <article className="process-card reveal" key={item.no}><div className="process-card-top"><span>{item.no}</span><span>{item.time}</span></div><div className="process-shape" aria-hidden="true"><i /><i /><i /></div><h3>{item.title}</h3><p>{item.copy}</p><span className="process-line" /></article>)}</div>
    </section>
  );
}

function Faq() {
  return (
    <section className="faq-section section-wrap" id="faq">
      <SectionHeading index="08" title="Questions" note="GOOD QUESTIONS, CLEAR ANSWERS" />
      <div className="faq-grid"><div className="faq-heading reveal"><span className="eyebrow eyebrow-acid">THE SHORT VERSION</span><h2>Curiosity<br />is <em>welcome.</em></h2><p>Loyiha haqida qaror qilishdan oldin savollaringiz bo‘lishi tabiiy.</p></div><div className="faq-list reveal">{faqs.map((item, index) => <details className="faq-item" key={item.q} open={index === 0}><summary><span className="faq-number">0{index + 1}</span><span>{item.q}</span><i aria-hidden="true">+</i></summary><p>{item.a}</p></details>)}</div></div>
    </section>
  );
}

function readProjectRoute() {
  const [route, id, ...extra] = window.location.hash.slice(1).split("/");
  return route === "projects" && /^\d{3}$/.test(id || "") && extra.length === 0 ? id : null;
}

function readWorkbenchRoute() {
  const [route, id, ...extra] = window.location.hash.slice(1).split("/");
  return route === "studio" && /^\d{3}$/.test(id || "") && extra.length === 0 ? id : null;
}

export default function App() {
  const rootRef = useRef(null);
  const [uzbekistanFactOpen, setUzbekistanFactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", project: "Interactive web", message: "", company: "" });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const progressRef = useRef(null);
  const [projectRoute, setProjectRoute] = useState(() => readProjectRoute());
  const [workbenchRoute, setWorkbenchRoute] = useState(() => readWorkbenchRoute());

  useEffect(() => {
    const handleHashChange = () => {
      setProjectRoute(readProjectRoute());
      setWorkbenchRoute(readWorkbenchRoute());
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (projectRoute || workbenchRoute) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const anchor = window.location.hash.slice(1);
    if (!anchor) return;
    window.requestAnimationFrame(() => {
      document.getElementById(anchor)?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
  }, [projectRoute, workbenchRoute]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let revealObserver;
    let mutationObserver;

    const revealElements = root.querySelectorAll(".reveal:not(.is-visible)");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
    } else {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      revealElements.forEach((element) => revealObserver.observe(element));
      mutationObserver = new MutationObserver(() => root.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => revealObserver.observe(element)));
      mutationObserver.observe(root, { childList: true, subtree: true });
    }

    let motionContext;
    let scrollObserver;
    let cancelled = false;
    async function initialiseMotion() {
      if (reducedMotion) return;
      try {
        const [{ gsap }, { Observer }] = await Promise.all([import("gsap"), import("gsap/Observer")]);
        if (cancelled) return;
        gsap.registerPlugin(Observer);
        motionContext = gsap.context(() => {
          gsap.from(".hero-kicker, .hero-title-line, .hero-description, .hero-actions", { y: 32, opacity: 0, duration: 0.95, stagger: 0.1, ease: "power3.out", delay: 0.12 });
          const track = document.querySelector(".ticker-track");
          if (track) {
            const ticker = gsap.to(track, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
            scrollObserver = Observer.create({
              target: window,
              type: "wheel,touch",
              tolerance: 8,
              onChangeY(self) { gsap.to(ticker, { timeScale: gsap.utils.clamp(1, 2, 1 + Math.abs(self.velocityY) / 2200), duration: 0.2, overwrite: true }); },
              onStop() { gsap.to(ticker, { timeScale: 1, duration: 0.65, overwrite: true }); }
            });
          }
        }, root);
      } catch (error) {
        console.warn("TALQERIN motion layer could not initialise; static content remains usable.", error);
      }
    }
    initialiseMotion();

    let frame = 0;
    const updateProgress = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        if (progressRef.current) progressRef.current.style.transform = "scaleX(" + progress / 100 + ")";
      });
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (frame) window.cancelAnimationFrame(frame);
      revealObserver?.disconnect();
      mutationObserver?.disconnect();
      scrollObserver?.kill();
      motionContext?.revert();
    };
  }, []);

  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const applyBrief = (summary, service) => {
    setForm((current) => ({ ...current, project: service, message: summary + "\n\nQo‘shimcha ma’lumot: " }));
    document.querySelector("#contact")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => document.querySelector("#contact input[name='name']")?.focus({ preventScroll: true }), 550);
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.company) return;
    setStatus({ type: "loading", text: "Xabar yuborilmoqda..." });
    let supabase;
    try {
      ({ supabase } = await import("./lib/supabase.js"));
    } catch (importError) {
      console.error("Contact client could not be loaded:", importError);
      setStatus({ type: "error", text: "Forma modulini yuklab bo‘lmadi. Qayta urinib ko‘ring." });
      return;
    }
    if (!supabase) {
      setStatus({ type: "error", text: "Ma’lumotlar bazasi hozircha mavjud emas." });
      return;
    }
    try {
      const { data, error } = await supabase.functions.invoke("talqerin-contact", {
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          projectType: form.project,
          message: form.message.trim(),
          website: form.company
        }
      });
      if (error) {
        if (error.context?.status === 429) {
          setStatus({ type: "error", text: "Bu emaildan yaqinda bir nechta xabar yuborilgan. 10 daqiqadan keyin qayta urinib ko‘ring." });
          return;
        }
        throw error;
      }
      if (!data?.ok) throw new Error("Contact endpoint returned an unexpected response.");
    } catch (submissionError) {
      console.error("Contact form submission failed:", submissionError);
      setStatus({ type: "error", text: "Xabar yuborilmadi. Birozdan keyin qayta urinib ko‘ring." });
      return;
    }
    setForm({ name: "", email: "", project: "Interactive web", message: "", company: "" });
    setStatus({ type: "success", text: "Rahmat! Xabaringiz muvaffaqiyatli yuborildi." });
  }

  return (
    <div className="app-shell" ref={rootRef}>
      <div className="reading-progress" ref={progressRef} aria-hidden="true" />
      <Header onOpenUzbekistanFact={() => setUzbekistanFactOpen(true)} />
      {uzbekistanFactOpen && <UzbekistanFactDialog onClose={() => setUzbekistanFactOpen(false)} />}
      {workbenchRoute ? (
        <Suspense fallback={<main id="main-content" className="workbench-loading" tabIndex="-1"><p>TALQERIN LAB / WORKBENCH LOADING…</p></main>}>
          <ProjectWorkbench id={workbenchRoute} key={workbenchRoute} />
        </Suspense>
      ) : projectRoute ? (
        <main id="main-content" tabIndex="-1">
          <ProjectPage id={projectRoute} />
        </main>
      ) : (
      <main id="main-content" tabIndex="-1">
        <section className="hero section-wrap" id="top">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-math-network" aria-hidden="true">
            <i className="network-formula formula-01">φ(n) = n · 137.5°</i>
            <i className="network-formula formula-02">∇ × F = 0</i>
            <i className="network-formula formula-03">O(n log n)</i>
            <i className="network-formula formula-04">x(t) = A cos(ωt + φ)</i>
            <i className="network-formula formula-05">∑ᵢ wᵢxᵢ</i>
            <i className="network-formula formula-06">r = √(x² + y²)</i>
            <i className="network-formula formula-07">∂u / ∂t = α∇²u</i>
            <i className="network-formula formula-08">41.31° N / 69.28° E</i>
            <i className="network-formula formula-09">lim n→∞</i>
          </div>
          <div className="hero-copy">
            <div className="hero-kicker"><span className="status-dot" />INDEPENDENT DIGITAL STUDIO / TASHKENT</div>
            <h1 className="hero-title"><span className="hero-title-line">DIGITAL</span><span className="hero-title-line title-second">BEYOND<span className="title-mark">®</span></span><span className="hero-title-line title-outline">ORDINARY<span className="title-period">.</span></span></h1>
            <p className="hero-description">Biz strategiya, dizayn va texnologiyani birlashtirib, ko‘rish bilan cheklanmaydigan raqamli tajribalar yaratamiz.</p>
            <div className="hero-actions"><a className="button button-acid" href="#work">Ishlarni ko‘rish <Arrow /></a><a className="text-link" href="#brief">G‘oyani shakllantirish <span>↘</span></a></div>
          </div>
          <div className="hero-art"><div className="art-label label-top">FIG. 001 / INTERACTIVE MATTER</div><SceneErrorBoundary><DeferredHeroScene /></SceneErrorBoundary><div className="art-label label-bottom"><span>ROTATE / EXPLORE</span><span>WEBGPU / TSL STUDY</span></div><div className="art-cross cross-one">+</div><div className="art-cross cross-two">+</div></div>
          <div className="hero-foot"><span>IDEAS INTO EXPERIENCES</span><span>TASHKENT / WORKING WORLDWIDE</span><a href="#studio">SCROLL TO EXPLORE ↓</a></div>
        </section>

        <div className="ticker" aria-label="TALQERIN digital studio values"><div className="ticker-track"><span>DESIGN WITH INTENT <i>✳</i> BUILD WITH FEELING <i>✳</i> MOVE THE FUTURE <i>✳</i></span><span>DESIGN WITH INTENT <i>✳</i> BUILD WITH FEELING <i>✳</i> MOVE THE FUTURE <i>✳</i></span></div></div>

        <section className="intro section-wrap" id="studio">
          <SectionHeading index="01" title="The approach" note="LESS NOISE. MORE MEANING." />
          <div className="intro-grid"><h2 className="intro-title reveal">Not just a website.<br /><em>A world to enter.</em></h2><div className="intro-copy reveal"><p>Biz interfeysni ekran ichidagi dizayn deb emas, foydalanuvchi bilan mahsulot o‘rtasidagi jonli aloqa deb ko‘ramiz. Har bir harakat, har bir piksel va har bir o‘tish — bitta g‘oyaga xizmat qiladi.</p><a className="under-link" href="#process">Yondashuvni ko‘rish <Arrow /></a></div></div>
          <div className="principle-grid reveal"><div><span>01</span><strong>Clarity first</strong><p>Avval maqsad. Keyin effekt.</p></div><div><span>02</span><strong>Systems over screens</strong><p>Bir sahifa emas, izchil tajriba.</p></div><div><span>03</span><strong>Performance matters</strong><p>Har qurilmada qulay ishlash.</p></div></div>
        </section>

        <section className="services section-wrap" id="services">
          <SectionHeading index="02" title="What we do" note="THOUGHTFUL BY DESIGN" />
          <div className="services-intro reveal"><h2>Strategy meets<br /><em>imagination.</em></h2><p>Yagona maqsad uchun to‘rtta yo‘nalish, bitta izchil jarayon.</p></div>
          <div className="service-list">{services.map((item) => <details className="service-row reveal" key={item.number}><summary><span className="service-number">{item.number}</span><span className="service-main"><strong>{item.title}</strong><small>{item.copy}</small></span><span className="service-tag">{item.tag}</span><span className="service-arrow">+</span></summary><div className="service-detail"><span className="eyebrow">POSSIBLE BUILDING BLOCKS</span><div>{item.includes.map((part) => <span key={part}>{part}</span>)}</div></div></details>)}</div>
        </section>

        <Portfolio />
        <ProjectLibrary />
        <Process />
        <Playground />
        <BriefBuilder onApplyBrief={applyBrief} />

        <section className="manifesto section-wrap"><div className="manifesto-top reveal"><span className="eyebrow">09 / THE TALQERIN PRINCIPLE</span><span className="section-note">MAKE IT MATTER.</span></div><div className="manifesto-copy reveal"><span className="manifesto-symbol">✳</span><p>Good design gets attention.<br /><em>Great experiences earn</em><br />a place in memory.</p></div><div className="manifesto-bottom"><span>IDEAS INTO EXPERIENCES</span><span>EST. 2026 — TASHKENT</span></div><div className="studio-orb" aria-hidden="true"><i /><i /><i /></div></section>

        <Faq />

        <section className="contact section-wrap" id="contact">
          <SectionHeading index="10" title="Start a conversation" note="HAVE A GOOD IDEA?" />
          <div className="contact-grid">
            <div className="contact-copy reveal"><span className="eyebrow eyebrow-acid">YOUR NEXT MOVE STARTS HERE</span><h2>Let's make<br /><em>something</em><br />matter.</h2><p>Brief tayyormi yoki hali g‘oya shakllanmadimi — suhbatni boshlash uchun aynan to‘g‘ri joydasiz.</p><a href="#top" className="under-link">Yuqoriga qaytish ↑</a></div>
            <form className="contact-form reveal" onSubmit={handleSubmit}>
              <label className="honeypot" aria-hidden="true">Company<input name="company" value={form.company} onChange={updateForm} tabIndex="-1" autoComplete="off" /></label>
              <div className="form-row"><label>Ismingiz<input name="name" value={form.name} onChange={updateForm} placeholder="Ism familiya" minLength="2" maxLength="90" autoComplete="name" required /></label><label>Email<input name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@example.com" minLength="5" maxLength="180" autoComplete="email" required /></label></div>
              <label>Loyiha yo‘nalishi<select name="project" value={form.project} onChange={updateForm}><option>Interactive web</option><option>Digital identity</option><option>Motion systems</option><option>Creative technology</option><option>Creative development</option><option>Other</option></select></label>
              <label>Qisqacha ma’lumot<textarea name="message" value={form.message} onChange={updateForm} placeholder="Maqsad, auditoriya va muhim talablar..." minLength="10" maxLength="3000" rows="5" required /></label>
              <div className="form-submit"><button className="button button-acid" type="submit" disabled={status.type === "loading"}>{status.type === "loading" ? "Yuborilmoqda..." : "Xabar yuborish"} <Arrow /></button><span className={"form-status " + status.type} role="status" aria-live="polite">{status.text}</span></div>
              <p className="form-privacy">Xabar faqat loyiha bo‘yicha bog‘lanish uchun ishlatiladi. Sayt brauzeringizdan ma’lumotlarni o‘qish yoki yuborish uchun maxsus ruxsat so‘ramaydi.</p>
            </form>
          </div>
        </section>
      </main>
      )}
      <footer className="site-footer section-wrap"><a className="wordmark" href="#top">TALQERIN</a><span>ADAPTIVE DIGITAL PLATFORM</span><div><a href="#work">WORK</a><a href="#projects">TALQERIN LAB</a><a href="#brief">BRIEF</a><a href="#faq">FAQ</a></div><span>© 2026 — BUILT TO MOVE.</span></footer>
      <a className="back-to-top" href="#top" aria-label="Sahifa boshiga qaytish">↑</a>
      <div className="page-grain" aria-hidden="true" />
    </div>
  );
}
