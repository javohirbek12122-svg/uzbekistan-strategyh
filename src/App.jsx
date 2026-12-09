import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { UzbekistanFactDialog, UzbekistanFlagButton } from "./UzbekistanFlag.jsx";

const ProjectLibrary = lazy(() => import("./ProjectLibrary.jsx"));
const ProjectPage = lazy(() => import("./ProjectLibrary.jsx").then((module) => ({ default: module.ProjectPage })));
const PilotWorkspace = lazy(() => import("./PilotWorkspace.jsx"));
const MediaPage = lazy(() => import("./IndependentSpaces.jsx").then((module) => ({ default: module.MediaPage })));
const ArticlesPage = lazy(() => import("./IndependentSpaces.jsx").then((module) => ({ default: module.ArticlesPage })));
const LibraryPage = lazy(() => import("./IndependentSpaces.jsx").then((module) => ({ default: module.LibraryPage })));
const ProofLabPage = lazy(() => import("./ProofLabPage.jsx"));
const CommandCenterPage = lazy(() => import("./CommandCenter.jsx"));
const HomepageAssistant = lazy(() => import("./HomepageAssistant.jsx"));
const AlgorithmicTree = lazy(() => import("./LivingTreeSection.jsx"));
const LivingAtlas = lazy(() => import("./LivingTreeSection.jsx").then((module) => ({ default: module.LivingAtlas })));

const ProjectWorkbench = lazy(() => import("./ProjectWorkbench.jsx"));
const TechnologyObservatory = lazy(() => import("./TechnologyObservatory.jsx"));

const HeroScene = lazy(() => import("./HeroScene.jsx"));

const projects = [
  {
    id: "parkent-emarket", number: "01", title: "Parkent E‑Market",
    type: "Hududiy marketplace", category: "own", tag: "OWN PROJECT / MARKETPLACE",
    year: "2026", tone: "project-lime", visual: "commerce",
    summary: "Parkent hududi uchun qishloq xo‘jaligi mahsulotlarini daladan xaridorgacha bog‘lashga mo‘ljallangan marketplace. Katalog, savat, buyurtma va yetkazib berish jarayonlari yagona platformada loyihalangan.",
    details: ["Mahsulot katalogi va sotuvchi boshqaruvi", "Savat, checkout va buyurtma oqimi", "Parkent yetkazib berish zonalari", "Payme, Click va naqd to‘lov oqimlari"],
    stack: ["NEXT.JS 15", "SUPABASE", "POSTGRES", "PAYME / CLICK"],
    output: "Parkent uchun hududiy e-commerce platformasi.",
    role: "TALQERIN / OWN PROJECT",
    maturityLabel: "SOURCE REPOSITORY / DEVELOPMENT",
    maturityNote: "Bu karta loyiha kod bazasiga olib boradi. Ommaviy production domeni ushbu tekshiruvda tasdiqlanmadi.",
    url: "https://github.com/javohirbek12122-svg/uzbekistan-strategyhu",
    urlLabel: "KOD BAZASINI OCHISH"
  },
  {
    id: "yoshlar-ishi", number: "02", title: "Yoshlar-Ishi",
    type: "Yoshlar imkoniyatlari platformasi", category: "own", tag: "OWN PROJECT / CIVIC TECH",
    year: "2026", tone: "project-blue", visual: "civic",
    summary: "Yoshlar uchun davlat imkoniyatlari va jamoat xizmatlarini topish, talablarni tushunish, hujjatga tayyorlanish va keyingi qadamlarni kuzatishga yordam beradigan mustaqil o‘zbek tilidagi platforma.",
    details: ["Imkoniyat va xizmatlarni qidirish", "Ishtirok shartlari va hujjat cheklistlari", "Ariza loyihasi va shaxsiy progress tarixi", "Startap yo‘li va jamoa hamkorligi modullari"],
    stack: ["HTML / CSS / JS", "SUPABASE", "VERCEL", "EDGE FUNCTIONS"],
    output: "Imkoniyatni topishdan natijani qayd etishgacha bo‘lgan mustaqil navigatsiya platformasi.",
    role: "TALQERIN / OWN PROJECT",
    maturityLabel: "SOURCE REPOSITORY / DEVELOPMENT",
    maturityNote: "Bu karta loyiha kod bazasiga olib boradi. Platforma davlat organi emas va rasmiy arizani avtomatik topshirishni va’da qilmaydi.",
    url: "https://github.com/javohirbek12122-svg/yoshlar-ishi",
    urlLabel: "KOD BAZASINI OCHISH"
  },
  {
    id: "github", number: "03", title: "GitHub",
    type: "Dasturiy hamkorlik platformasi", category: "global", tag: "GLOBAL REFERENCE / SOFTWARE",
    year: "GLOBAL", tone: "project-violet", visual: "github",
    summary: "Dasturchilar va jamoalar kodni saqlash, versiyalarni boshqarish, o‘zgarishlarni ko‘rib chiqish va ochiq loyihalarda hamkorlik qilish uchun foydalanadigan global platforma.",
    details: ["Git repository va versiya nazorati", "Pull request va code review", "Issues, Projects va jamoa hamkorligi", "Ochiq kodli loyihalar ekotizimi"],
    stack: ["GIT", "REPOSITORIES", "CODE REVIEW", "OPEN SOURCE"],
    output: "Global dasturiy hamkorlik va kod ekotizimiga misol.",
    role: "GLOBAL REFERENCE / NOT A TALQERIN PROJECT",
    maturityLabel: "EXTERNAL GLOBAL PLATFORM",
    maturityNote: "GitHub mustaqil tashqi platforma. Bu TALQERIN tomonidan yaratilgan yoki unga tegishli loyiha emas.",
    url: "https://github.com/",
    urlLabel: "GITHUB PLATFORMASINI OCHISH"
  },
  {
    id: "notion", number: "04", title: "Notion",
    type: "Bilim va ish maydoni", category: "global", tag: "GLOBAL REFERENCE / WORKSPACE",
    year: "GLOBAL", tone: "project-orange", visual: "notion",
    summary: "Hujjatlar, bilim bazalari, jamoa wiki sahifalari va loyiha vazifalarini bitta ish maydonida tartibga solishga mo‘ljallangan global platforma.",
    details: ["Hujjatlar va bilim bazasi", "Jamoa wiki va ichki qo‘llanmalar", "Ma’lumotlar bazasi ko‘rinishlari", "Loyiha va vazifa boshqaruvi"],
    stack: ["DOCS", "WIKI", "DATABASES", "WORKSPACE"],
    output: "Bilim va jamoa ish maydonini birlashtiruvchi global platformaga misol.",
    role: "GLOBAL REFERENCE / NOT A TALQERIN PROJECT",
    maturityLabel: "EXTERNAL GLOBAL PLATFORM",
    maturityNote: "Notion mustaqil tashqi platforma. Bu TALQERIN tomonidan yaratilgan yoki unga tegishli loyiha emas.",
    url: "https://www.notion.so/",
    urlLabel: "NOTION PLATFORMASINI OCHISH"
  }
];

const services = [
  { number: "01", title: "Digital identity", tag: "STRATEGY / DESIGN", copy: "Brend va raqamli mahsulot uchun tushunarli vizual til, UX tamoyillari va izchil dizayn tizimini ishlab chiqamiz.", includes: ["Problem framing", "Art direction", "Visual identity", "Design system"] },
  { number: "02", title: "Interactive web", tag: "PRODUCTS / PLATFORMS", copy: "Ta’lim, xizmat va biznes jarayonlarini foydalanuvchi uchun qulay, tezkor va mobilga mos raqamli platformalarga aylantiramiz.", includes: ["User research & UX", "Responsive frontend", "Accessibility", "API integrations"] },
  { number: "03", title: "Motion systems", tag: "DATA / EXPERIENCE", copy: "3D, xaritalar, ma’lumot vizualizatsiyasi va harakatni bezak emas, tushunishni yengillashtiruvchi vosita sifatida qo‘llaymiz.", includes: ["Data visualization", "3D / WebGL", "Motion systems", "Performance fallbacks"] },
  { number: "04", title: "Creative technology", tag: "RESEARCH / PROTOTYPING", copy: "AI, WebGPU va generativ texnologiyalarni avval kichik prototipda tekshiramiz; foydasi tasdiqlangan yechimgina keyingi bosqichga o‘tadi.", includes: ["Proof of concept", "Creative coding", "AI workflow experiments", "Technical validation"] }
];

const strategyPillars = [
  { number: "01", name: "STUDIO", title: "Real muammolar. Ishlaydigan mahsulotlar.", copy: "Tashkilot, biznes yoki foydalanuvchi ehtiyojini aniqlab, undan aniq ko‘lamli raqamli yechim yaratamiz.", outputs: ["Discovery va product strategy", "UX / UI va web-platformalar", "Integratsiya va ishga tushirish"] },
  { number: "02", name: "LAB", title: "Tadqiqot. Tajriba. Dalil.", copy: "AI, ma’lumotlar, 3D va yangi web-texnologiyalarni nazoratli prototiplarda sinab, ishlashini o‘lchaymiz.", outputs: ["Research va proof of concept", "WebGPU / 3D / data demos", "Sinov, hujjatlashtirish va xulosa"] },
  { number: "03", name: "PRODUCTS", title: "Bir marta emas. Qayta foydalaniladigan yechim.", copy: "Takroriy muammolar uchun modullar, ichki vositalar va mustaqil raqamli mahsulotlarni bosqichma-bosqich rivojlantiramiz.", outputs: ["Reusable komponentlar", "Ish jarayoni vositalari", "Mustaqil mahsulot prototiplari"] }
];

const processSteps = [
  { no: "01", title: "Discover", time: "MUAMMO", copy: "Kimga, qaysi vaziyatda va nima xalaqit berayotganini aniqlaymiz; taxminni faktlardan ajratamiz." },
  { no: "02", title: "Define", time: "MVP / MEZON", copy: "Maqsad, foydalanuvchi yo‘li, loyiha ko‘lami va muvaffaqiyat mezonlarini kelishib olamiz." },
  { no: "03", title: "Prototype", time: "TEKSHIRISH", copy: "Asosiy g‘oyani kichik prototipga aylantirib, foydalanuvchi bilan sinaymiz." },
  { no: "04", title: "Build & refine", time: "YETKAZISH", copy: "Tasdiqlangan yechimni ishlab chiqamiz, sifatini tekshiramiz va real fikr-mulohaza asosida takomillashtiramiz." }
];

const faqs = [
  { q: "TALQERIN nima bilan shug‘ullanadi?", a: "TALQERIN — mustaqil raqamli innovatsiya tashabbusi: real muammolar uchun web-platformalar yaratish, yangi texnologiyalarni prototipda tekshirish va foydali vositalarni mahsulotga aylantirishga yo‘naltirilgan." },
  { q: "Loyiha boshlash uchun nimalar kerak?", a: "Muammo, kim foydalanishi va kutilayotgan natija haqida qisqa ma’lumot yetarli. Brief-konstruktor ko‘lam va yo‘nalishni aniqlashtiradi; keyin imkoniyat, muddat va keyingi qadamlar alohida kelishiladi." },
  { q: "Kimlar bilan hamkorlik qilinadi?", a: "Ta’lim va yoshlar ekotizimi, kichik biznes, startaplar hamda jamoat xizmatlari yo‘nalishidagi tashkilotlar bilan aniq muammo va o‘lchanadigan natijaga ega pilot loyihalar ustuvor." },
  { q: "TALQERIN LAB’dagi 50 loyiha nimani anglatadi?", a: "Bu mustaqil o‘rganish va amaliyot katalogi: topshiriq yoki startap yo‘nalishi, unga mos tashqi reference va o‘z yechimingizni yaratish uchun boshlang‘ich nuqta." },
  { q: "Portfolio’dagi barcha ishlar mijoz loyihalarimi?", a: "Yo‘q. Konsept va tadqiqot ishlari alohida belgilangan. Haqiqiy hamkorlik loyihalari faqat tegishli ruxsat va tasdiqlanadigan natijalar mavjud bo‘lganda case study sifatida e’lon qilinadi." }
];

function Arrow({ diagonal = false }) {
  return <svg viewBox="0 0 18 18" aria-hidden="true" className={diagonal ? "arrow-icon arrow-diagonal" : "arrow-icon"}><path d="M3 9h11M9 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SectionHeading({ index, title, note }) {
  return <div className="section-heading reveal"><span className="eyebrow">{index} / {title}</span><span className="section-note">{note}</span></div>;
}

function DeferredHeroScene() {
  const [ready, setReady] = useState(false);
  const [manualStart, setManualStart] = useState(false);

  useEffect(() => {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const deviceMemory = Number(navigator.deviceMemory || 0);
    const coreCount = Number(navigator.hardwareConcurrency || 0);
    const constrained = connection?.saveData === true
      || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType)
      || (deviceMemory > 0 && deviceMemory <= 4)
      || (coreCount > 0 && coreCount <= 4)
      || window.matchMedia("(max-width: 700px)").matches
      || window.matchMedia("(pointer: coarse)").matches
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (constrained) {
      setManualStart(true);
      return undefined;
    }

    let idleId = 0;
    let timeoutId = 0;
    const activate = () => {
      window.clearTimeout(timeoutId);
      setReady(true);
    };

    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(activate, { timeout: 2800 });
    }
    timeoutId = window.setTimeout(activate, 3200);

    return () => {
      if (idleId) window.cancelIdleCallback?.(idleId);
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!ready && manualStart) {
    return (
      <div className="hero-scene scene-loading scene-deferred scene-deferred-manual">
        <span className="earth-css-fallback" aria-hidden="true" />
        <span className="scene-deferred-caption">YENGIL REJIM / 3D HOZIRCHA PAUZADA</span>
        <button className="scene-deferred-button" type="button" onClick={() => setReady(true)}>
          3D globusni yuklash <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  }

  if (!ready) return <div className="hero-scene scene-loading scene-deferred" aria-hidden="true"><span className="earth-css-fallback" /></div>;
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

function Header({ onOpenUzbekistanFact, standalonePage, independentRoute }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const homeBase = import.meta.env.BASE_URL;
  const groups = [
    {
      label: "STUDIO",
      number: "01",
      items: [
        { href: "#studio", label: "Missiya" },
        { href: "#strategy", label: "Model" },
        { href: "#services", label: "Xizmatlar" },
        { href: "#process", label: "Ish jarayoni" }
      ]
    },
    {
      label: "PORTFOLIO",
      number: "02",
      items: [
        { href: "#work", label: "Loyihalar" },
        { href: "#projects", label: "50 loyiha katalogi" }
      ]
    },
    {
      label: "LAB",
      number: "03",
      items: [
        { href: "#ai-assistant", label: "AI yordamchi", route: "assistant", note: "Shaxsiy suhbat maydoni" },
        { href: "#technology-observatory", label: "Chip Lab", route: "chip-lab", note: "Mikrochip texnologiyasi" },
        { href: "#algorithmic-tree", label: "Algoritmik daraxt", route: "tree", note: "Jonli generativ tizim" },
        { href: "#prooflab", label: "ProofLab", route: "prooflab", note: "Tajriba va dalil" }
      ]
    },
    {
      label: "RESURSLAR",
      number: "04",
      items: [
        { href: "#media", label: "Media", route: "media" },
        { href: "#articles", label: "Maqolalar", route: "articles" },
        { href: "#library", label: "Kutubxona", route: "library" }
      ]
    },
    {
      label: "BOSHQARUV",
      number: "05",
      items: [
        { href: "#command-center", label: "Boshqaruv markazi", route: "command-center" },
        { href: "#pilot-workspace", label: "Pilot ish maydoni" },
        { href: "#brief", label: "Loyiha brifi" },
        { href: "#faq", label: "Savol-javob" }
      ]
    }
  ];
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
        <a className="wordmark" href={standalonePage ? homeBase : "#top"} aria-label="TALQERIN bosh sahifa"><b>TALQERIN</b><sup>®</sup><small>INDEPENDENT DIGITAL STUDIO</small></a>
        <nav id="main-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Asosiy navigatsiya">
          <a className="nav-home" href={standalonePage ? homeBase : "#top"} onClick={() => setMenuOpen(false)}>BOSH SAHIFA</a>
          {groups.map((group) => (
            <details className="nav-dropdown" name="talqerin-nav-groups" key={group.label}>
              <summary>{group.label}<sup>{group.number}</sup></summary>
              <div className="nav-dropdown-panel">
                {group.items.map((item) => {
                  const href = item.route ? item.href : standalonePage ? homeBase + item.href : item.href;
                  const isActive = item.route && independentRoute === item.route;
                  return (
                    <a
                      href={href}
                      key={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(event) => {
                        setMenuOpen(false);
                        event.currentTarget.closest("details")?.removeAttribute("open");
                      }}
                    >
                      <span>{item.label}</span>
                      {item.note && <small>{item.note}</small>}
                    </a>
                  );
                })}
              </div>
            </details>
          ))}
        </nav>
        <div className="header-cta-wrap">
          <UzbekistanFlagButton onClick={onOpenUzbekistanFact} />
          <a className="header-cta" href={standalonePage ? `${homeBase}#contact` : "#contact"}>Bog‘lanish <Arrow /></a>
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
      <span className="visual-coordinate">{project.category === "own" ? "TALQERIN / OWN PROJECT" : "GLOBAL / REFERENCE"}</span>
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
    <section className="work section-wrap" id="work" data-enter="rise">
      <SectionHeading index="04" title="G‘oyadan amaliyotga" note="TALQERIN LOYIHALARI / GLOBAL PLATFORMALAR" />
      <div className="work-heading reveal">
        <div><span className="eyebrow eyebrow-acid">2 TA O‘Z LOYIHAMIZ + 2 TA GLOBAL REFERENCE</span><h2>G‘oyadan<br /><em>amaliyotga.</em></h2></div>
        <p>Parkent E‑Market va Yoshlar-Ishi — o‘zimizning loyihalarimiz. GitHub va Notion esa tajriba va mahsulot tuzilishini o‘rganish uchun tanlangan mustaqil global platformalardir.</p>
      </div>
      <div className="portfolio-toolbar reveal">
        <div className="filter-list" role="group" aria-label="Loyihalarni tur bo‘yicha filtrlash">
          {[[ "all", "Barchasi" ], [ "own", "Bizning loyihalar" ], [ "global", "Global platformalar" ]].map(([value, label]) => <button type="button" key={value} className={filter === value ? "filter-button is-active" : "filter-button"} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        <span className="results-count" aria-live="polite">{String(filteredProjects.length).padStart(2, "0")} / 04 PLATFORMS</span>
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
            <article className="project-card reveal" key={project.id} data-project-id={project.id} data-project-category={project.category} data-card-enter={String((Number(project.number) - 1) % 4)}>
              <button className="project-open" type="button" onClick={() => setActiveProject(project)} aria-label={project.title + " loyihasi tafsilotlari"}>
                <ProjectVisual project={project} />
                <span className="project-meta">
                  <span><span className="eyebrow">{project.tag}</span><strong>{project.title}</strong><span className="project-type">{project.type}</span></span>
                  <span className="project-year">{project.year}<Arrow diagonal /></span>
                </span>
                <span className="project-stage" data-testid="project-stage">{project.maturityLabel}</span>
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
              <span className="eyebrow">TECHNOLOGY / PLATFORM TYPE</span>
              <div>{activeProject.stack.map((item) => <span key={item}>{item}</span>)}</div>
              <p>{activeProject.output}</p>
              <div className="project-evidence"><span className="eyebrow">PROJECT STATUS</span><strong>{activeProject.maturityLabel}</strong><p>{activeProject.maturityNote}</p></div>
              <small>Haqiqiy pilot va production case study faqat ruxsat, sinov va tekshiriladigan dalillar mavjud bo‘lganda e’lon qilinadi.</small>
            </div>
            <div className="project-dialog-actions"><a className="button button-acid" href={activeProject.url} target="_blank" rel="noopener noreferrer">{activeProject.urlLabel} <Arrow diagonal /></a><a className="text-link" href="#brief" onClick={() => setActiveProject(null)}>O‘xshash loyiha briefi <span>↗</span></a></div>
          </div>
        )}
      </dialog>
    </section>
  );
}


function EvidenceFramework() {
  const stages = [
    { number: "01", title: "Concept", label: "G‘OYA", copy: "Muammo, foydalanuvchi va yechim gipotezasi shakllantiriladi. Bu bosqich hali ishlaydigan mahsulot yoki tasdiqlangan natijani anglatmaydi." },
    { number: "02", title: "Prototype", label: "PROTOTIP", copy: "Asosiy oqim yoki texnik imkoniyat ishchi namuna orqali tekshiriladi. Cheklovlar va sinov natijalari hujjatlashtiriladi." },
    { number: "03", title: "Pilot", label: "REAL SINOV", copy: "Ruxsat bergan real foydalanuvchi yoki hamkor bilan chegaralangan ko‘lamda sinov o‘tkaziladi; fikr va natijalar mezonlar bilan taqqoslanadi." },
    { number: "04", title: "Production", label: "ISHLATISH", copy: "Mahsulot belgilangan foydalanuvchilar uchun ishga tushiriladi. Xavfsizlik, egasi, monitoring, qo‘llab-quvvatlash va texnik xizmat ko‘zda tutiladi." }
  ];

  return (
    <section className="evidence-section section-wrap" id="evidence" aria-labelledby="evidence-title" data-enter="slide-left">
      <div className="section-heading reveal"><span className="eyebrow">05 / DALIL STANDARTI</span><span className="section-note">DALILSIZ DA’VO YO‘Q</span></div>
      <div className="evidence-heading reveal">
        <div><span className="eyebrow eyebrow-acid">LOYIHA BOSQICHLARI OCHIQ KO‘RSATILADI</span><h2 id="evidence-title">G‘oyadan<br /><em>dalilgacha.</em></h2></div>
        <p>Har bir loyiha qaysi bosqichda ekanini ochiq ko‘rsatamiz. Konsept, prototip, pilot va production bir xil narsa emas — ularni aralashtirmaymiz.</p>
      </div>
      <ol className="evidence-grid">
        {stages.map((stage) => (
          <li className="evidence-card reveal" key={stage.number}>
            <div className="evidence-card-top"><span>{stage.number}</span><span>{stage.label}</span></div>
            <h3>{stage.title}</h3>
            <p>{stage.copy}</p>
          </li>
        ))}
      </ol>
      <div className="evidence-current reveal" data-testid="current-evidence-status">
        <div><span className="eyebrow">CURRENT PUBLIC PORTFOLIO</span><strong>2 own projects + 2 global references</strong><p>Parkent E‑Market va Yoshlar-Ishi — TALQERIN bilan bog‘liq o‘z loyihalarimiz. GitHub va Notion esa tashqi global namunalardir; ular TALQERIN mahsuloti emas.</p></div>
        <a className="button button-acid" href="#brief">Discovery / Pilot Sprint <Arrow /></a>
      </div>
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
    <section className="playground section-wrap" id="lab" data-enter="zoom">
      <SectionHeading index="09" title="Open laboratory" note="INTERACTION / TEST / LEARN" />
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
  const [brief, setBrief] = useState({ service: "Interactive web", outcome: "Yangi raqamli tajriba yaratish", scope: ["UX / strategiya", "Frontend development"], timeframe: "1–2 oy", problem: "", audience: "", successSignal: "" });
  const [copied, setCopied] = useState(false);
  const steps = ["Yo‘nalish", "Maqsad", "Ko‘lam", "Muddat"];
  const serviceOptions = ["Discovery / Pilot Sprint", "Interactive web", "Digital identity", "Motion systems", "Creative technology"];
  const outcomeOptions = ["Muammo va yechim g‘oyasini tekshirish", "Yangi raqamli tajriba yaratish", "Mahsulot yoki xizmatni taqdim etish", "Brendni yangilash", "Mavjud platformani takomillashtirish"];
  const scopeOptions = ["UX / strategiya", "Muammo va foydalanuvchi tadqiqoti", "MVP / muvaffaqiyat mezonlari", "Visual design", "Frontend development", "3D / motion", "CMS / integratsiya"];
  const timelineOptions = ["2–4 hafta", "1–2 oy", "3+ oy", "Muddat moslashuvchan"];

  const recommendation = useMemo(() => {
    const baseScores = {
      "Discovery / Pilot Sprint": 26,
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
      "Discovery / Pilot Sprint": ["DISCOVERY", "USER RESEARCH", "MVP DEFINITION"],
      "Interactive web": ["REACT", "VITE", "RESPONSIVE UX"],
      "Digital identity": ["FIGMA", "SVG", "DESIGN SYSTEM"],
      "Motion systems": ["GSAP", "THREE.JS", "MOTION DESIGN"],
      "Creative technology": ["THREE.JS", "WEBGPU / WEBGL", "WORKERS"]
    };
    const additions = [];
    if (brief.scope.includes("UX / strategiya") || brief.scope.includes("Muammo va foydalanuvchi tadqiqoti")) additions.push("USER RESEARCH");
    if (brief.scope.includes("MVP / muvaffaqiyat mezonlari")) additions.push("MVP SUCCESS CRITERIA");
    if (brief.scope.includes("Visual design")) additions.push("VISUAL SYSTEM");
    if (brief.scope.includes("Frontend development")) additions.push("FRONTEND");
    if (brief.scope.includes("3D / motion")) additions.push("3D / MOTION");
    if (brief.scope.includes("CMS / integratsiya")) additions.push("SUPABASE / API");
    return {
      score,
      level,
      stack: [...new Set([...stackByService[brief.service], ...additions])],
      deliverables: brief.service === "Discovery / Pilot Sprint" ? [
        "Muammo, foydalanuvchi va tekshiriladigan taxminlar xaritasi",
        "Foydalanuvchi ssenariylari va MVP muvaffaqiyat mezonlari",
        "Ishchi yoki kliklanadigan prototip / texnik feasibility sinovi",
        "Sinov natijasi va davom etish, o‘zgartirish yoki to‘xtatish bo‘yicha xulosa"
      ] : [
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
    ...(brief.service === "Discovery / Pilot Sprint" ? [
      "Muammo: " + (brief.problem.trim() || "Aniqlashtiriladi"),
      "Maqsadli foydalanuvchi: " + (brief.audience.trim() || "Aniqlashtiriladi"),
      "Muvaffaqiyat mezoni: " + (brief.successSignal.trim() || "Pilot davomida kelishiladi")
    ] : []),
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
    <section className="brief-section section-wrap" id="brief" data-enter="mask">
      <SectionHeading index="10" title="Project brief" note="FROM IDEA TO CLEAR DIRECTION" />
      <div className="brief-grid">
        <div className="brief-intro reveal"><span className="eyebrow eyebrow-acid">START WITH THE WHY</span><h2>Good ideas<br />need a <em>framework.</em></h2><p>To‘rt kichik qadamda loyiha yo‘nalishini belgilang. Yakunda tayyor brief’ni aloqa formasiga olib o‘tamiz.</p><div className="brief-side-note"><span className="brief-side-symbol">✳</span><span>01 — 04<br />GUIDED PROJECT SETUP</span></div></div>
        <div className="brief-builder reveal">
          <div className="brief-progress"><div className="brief-progress-top"><span>PROJECT CONFIGURATOR</span><span>{String(Math.min(step + 1, 4)).padStart(2, "0")} / 04</span></div><div className="progress-track"><span style={{ width: (Math.min(step + 1, 4) / 4 * 100) + "%" }} /></div><div className="step-labels">{steps.map((label, index) => <span className={index <= step ? "is-current" : ""} key={label}>{label}</span>)}</div></div>

          {step === 0 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">01 / YO‘NALISH</span><h3>Qanday ish ustida ishlaymiz?</h3><div className="brief-choice-grid">{serviceOptions.map((item) => <button type="button" key={item} className={brief.service === item ? "brief-choice is-selected" : "brief-choice"} aria-pressed={brief.service === item} onClick={() => setBrief((current) => ({ ...current, service: item }))}>{item}<span>↗</span></button>)}</div></div>}
          {step === 1 && <div className="brief-step" data-testid="brief-step"><span className="eyebrow">02 / MAQSAD</span><h3>Loyiha nimaga xizmat qilishi kerak?</h3><div className="brief-choice-stack">{outcomeOptions.map((item) => <button type="button" key={item} className={brief.outcome === item ? "brief-choice is-selected" : "brief-choice"} aria-pressed={brief.outcome === item} onClick={() => setBrief((current) => ({ ...current, outcome: item }))}>{item}<span>↗</span></button>)}</div>{brief.service === "Discovery / Pilot Sprint" && <div className="pilot-context" aria-label="Pilot uchun muammo konteksti"><p className="step-hint">Pilotni aniqroq rejalash uchun quyidagilarni to‘ldiring. Barchasi ixtiyoriy.</p><label className="pilot-context-field"><span>MUAMMO / NIMA HAL QILINADI?</span><textarea rows="2" maxLength="500" value={brief.problem} onChange={(event) => setBrief((current) => ({ ...current, problem: event.target.value }))} placeholder="Qaysi vazifa yoki jarayon qiyin?" /></label><label className="pilot-context-field"><span>MAQSADLI FOYDALANUVCHI</span><input maxLength="180" value={brief.audience} onChange={(event) => setBrief((current) => ({ ...current, audience: event.target.value }))} placeholder="Kim bu yechimdan foydalanadi?" /></label><label className="pilot-context-field"><span>MUVAFFAQIYAT MEZONI</span><textarea rows="2" maxLength="500" value={brief.successSignal} onChange={(event) => setBrief((current) => ({ ...current, successSignal: event.target.value }))} placeholder="Natija qanday o‘lchanishini tasavvur qilyapsiz?" /></label></div>}</div>}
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
    <section className="process-section section-wrap" id="process" data-enter="slide-right">
      <SectionHeading index="08" title="Qanday ishlaymiz?" note="AVVAL SINOV / KEYIN KENGAYTIRISH" />
      <div className="process-heading reveal"><h2>Aniq qadamlar.<br /><em>Asosli natijalar.</em></h2><p>Avval muammoni va foydalanuvchini tushunamiz, keyin kichik prototipni sinaymiz. Faqat dalil bilan o‘zini oqlagan yechimni kengaytiramiz.</p></div>
      <div className="process-grid">{processSteps.map((item) => <article className="process-card reveal" key={item.no}><div className="process-card-top"><span>{item.no}</span><span>{item.time}</span></div><div className="process-shape" aria-hidden="true"><i /><i /><i /></div><h3>{item.title}</h3><p>{item.copy}</p><span className="process-line" /></article>)}</div>
    </section>
  );
}

function Faq() {
  return (
    <section className="faq-section section-wrap" id="faq" data-enter="tilt">
      <SectionHeading index="12" title="Questions" note="GOOD QUESTIONS, CLEAR ANSWERS" />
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

function readIndependentRoute() {
  const route = window.location.hash.slice(1);
  const aliases = {
    "ai-assistant": "assistant",
    "technology-observatory": "chip-lab",
    "algorithmic-tree": "tree"
  };
  const normalized = aliases[route] || route;
  return ["assistant", "chip-lab", "tree", "media", "articles", "library", "prooflab", "command-center"].includes(normalized)
    ? normalized
    : null;
}

const HOME_META = {
  title: "TALQERIN — Mustaqil raqamli innovatsiya studiyasi",
  description: "TALQERIN — real muammolarni tadqiqot, prototiplash va muhandislik orqali foydali raqamli yechimlarga aylantiradigan mustaqil innovatsiya studiyasi."
};

const INDEPENDENT_META = {
  assistant: {
    title: "TALQERIN AI — Shaxsiy yordamchi va suhbat maydoni",
    description: "TALQERIN AI yordamchisi: shaxsiy suhbatlar tarixini saqlash va boshqarish uchun mustaqil ish maydoni. Model javoblari provayder xavfsizligi tekshirilguncha vaqtincha o‘chiq."
  },
  "chip-lab": {
    title: "TALQERIN Chip Lab — Mikrochip texnologiyasi",
    description: "Mikrochip arxitekturasi, wafer xaritasi va yarimo‘tkazgich ishlab chiqarishning 12 bosqichini interaktiv o‘rganish."
  },
  tree: {
    title: "TALQERIN Generative Lab — Algoritmik daraxt",
    description: "Interaktiv 3D algoritmik daraxt, parametrli generativ shakllar va jarayonlarning vizual atlasi."
  },
  "command-center": {
    title: "TALQERIN Command Center — Boshqaruv markazi",
    description: "TALQERIN Studio, Lab va Products modullarini bir joydan ochish, vazifalarni tartibga solish va ish jarayonini boshqarish markazi."
  },
  media: {
    title: "TALQERIN Media — Video, audio va vizual manbalar",
    description: "TALQERIN Media: video, podkast va interaktiv vizual manbalarning mustaqil katalogi."
  },
  articles: {
    title: "TALQERIN Maqolalar — Mustaqil tahliliy qaydlar",
    description: "TALQERIN’ning fan, ta’lim, texnologiya va innovatsiya bo‘yicha o‘zbekcha tahliliy qaydlari."
  },
  library: {
    title: "TALQERIN Kutubxona — Ochiq bilim manbalari",
    description: "Frontend, backend, AI, data, dizayn, xavfsizlik va fan bo‘yicha saralangan o‘quv manbalari."
  },
  prooflab: {
    title: "TALQERIN ProofLab — Tajriba va dalil laboratoriyasi",
    description: "Gipoteza, o‘lchov va statistik tahlilni brauzerda bajarish uchun TALQERIN tadqiqot prototipi."
  }
};

function IndependentPageIntro({ number, eyebrow, title, description }) {
  return (
    <section className="independent-page-intro section-wrap">
      <div>
        <span className="eyebrow">{number} / {eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <a className="independent-home-link" href={import.meta.env.BASE_URL}>← BOSH SAHIFAGA QAYTISH</a>
    </section>
  );
}

function IndependentLabDirectory() {
  const modules = [
    {
      number: "01",
      title: "AI yordamchi",
      category: "TALQERIN INTELLIGENCE",
      description: "Shaxsiy suhbatlar, g‘oyalar va saqlangan ish tarixini boshqaring.",
      href: "#ai-assistant",
      symbol: "✳",
      tone: "assistant"
    },
    {
      number: "02",
      title: "Chip Lab",
      category: "TECHNOLOGY OBSERVATORY",
      description: "Mikrochip qanday tuzilishi va ishlab chiqarilishini bosqichma-bosqich o‘rganing.",
      href: "#technology-observatory",
      symbol: "▦",
      tone: "chip"
    },
    {
      number: "03",
      title: "Algoritmik daraxt",
      category: "GENERATIVE SYSTEMS",
      description: "Jonli 3D generativ daraxt va vizual jarayonlar atlasini kuzating.",
      href: "#algorithmic-tree",
      symbol: "✥",
      tone: "tree"
    }
  ];

  return (
    <section className="lab-directory section-wrap" aria-labelledby="lab-directory-title">
      <div className="lab-directory-topline">
        <span>LAB / INTERACTIVE SPACES</span>
        <span>THREE INDEPENDENT EXPERIENCES</span>
      </div>
      <div className="lab-directory-heading">
        <div>
          <span className="eyebrow">TALQERIN / LAB PORTALS</span>
          <h2 id="lab-directory-title">Murakkab tajribalar.<br /><em>O‘z sahifasida.</em></h2>
        </div>
        <p>Har bir laboratoriya alohida ish maydonida ochiladi. Bosh sahifa esa studiya, yondashuv va loyihalar haqida aniq tasavvur beradi.</p>
      </div>
      <div className="lab-directory-grid">
        {modules.map((item) => (
          <a className={"lab-portal-card lab-portal-" + item.tone} href={item.href} key={item.number}>
            <div className="lab-portal-top">
              <span>{item.number} / MODULE</span>
              <span className="lab-portal-arrow" aria-hidden="true">↗</span>
            </div>
            <span className="lab-portal-symbol" aria-hidden="true">{item.symbol}</span>
            <div className="lab-portal-copy">
              <span>{item.category}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <div className="lab-portal-bottom">
              <span>ALOHIDA SAHIFANI OCHISH</span>
              <span aria-hidden="true">→</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function LabModuleLoading({ label }) {
  return (
    <div className="route-loading section-wrap" role="status">
      <span className="eyebrow">TALQERIN / LAB LOADING</span>
      <h2>{label} yuklanmoqda.</h2>
      <p>Interaktiv modul resurslari tayyorlanmoqda...</p>
    </div>
  );
}

function RouteLoading({ label }) {
  return (
    <main id="main-content" className="route-loading section-wrap" tabIndex="-1" aria-live="polite">
      <span className="eyebrow">TALQERIN / LOADING</span>
      <h1>{label} yuklanmoqda.</h1>
      <p>Bo‘lim resurslari tayyorlanmoqda...</p>
    </main>
  );
}

function DeferredSection({ component: Section, anchorId, label, minHeight }) {
  const hostRef = useRef(null);
  const [ready, setReady] = useState(() => window.location.hash === `#${anchorId}`);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || ready) return undefined;

    const activateForAnchor = () => {
      if (window.location.hash === `#${anchorId}`) setReady(true);
    };
    window.addEventListener("hashchange", activateForAnchor);

    if (!("IntersectionObserver" in window)) {
      setReady(true);
      return () => window.removeEventListener("hashchange", activateForAnchor);
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "1100px 0px" });
    observer.observe(host);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", activateForAnchor);
    };
  }, [anchorId, ready]);

  useEffect(() => {
    if (!ready || window.location.hash !== `#${anchorId}`) return;
    window.requestAnimationFrame(() => {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: "auto", block: "start" });
    });
  }, [anchorId, ready]);

  return (
    <div id={anchorId} ref={hostRef} className="deferred-section" data-enter={anchorId === "projects" ? "flip-up" : "rise-wide"} style={!ready ? { minHeight } : undefined}>
      {ready ? (
        <Suspense fallback={<div className="deferred-section-loading" role="status">{label} yuklanmoqda…</div>}>
          <Section />
        </Suspense>
      ) : (
        <div className="deferred-section-placeholder" aria-hidden="true" />
      )}
    </div>
  );
}

export default function App() {
  const rootRef = useRef(null);
  const [uzbekistanFactOpen, setUzbekistanFactOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", project: "Interactive web", message: "", company: "" });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const progressRef = useRef(null);
  const [projectRoute, setProjectRoute] = useState(() => readProjectRoute());
  const [workbenchRoute, setWorkbenchRoute] = useState(() => readWorkbenchRoute());
  const [independentRoute, setIndependentRoute] = useState(() => readIndependentRoute());

  useEffect(() => {
    const handleHashChange = () => {
      setProjectRoute(readProjectRoute());
      setWorkbenchRoute(readWorkbenchRoute());
      setIndependentRoute(readIndependentRoute());
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (projectRoute || workbenchRoute || independentRoute) {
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
  }, [projectRoute, workbenchRoute, independentRoute]);

  useEffect(() => {
    const meta = independentRoute
      ? INDEPENDENT_META[independentRoute]
      : !projectRoute && !workbenchRoute
        ? HOME_META
        : null;
    if (!meta) return undefined;

    const previousTitle = document.title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionTag?.content;
    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    const previousOpenGraphDescription = openGraphDescription?.content;

    document.title = meta.title;
    if (descriptionTag) descriptionTag.content = meta.description;
    if (openGraphDescription) openGraphDescription.content = meta.description;

    return () => {
      document.title = previousTitle;
      if (descriptionTag && previousDescription !== undefined) descriptionTag.content = previousDescription;
      if (openGraphDescription && previousOpenGraphDescription !== undefined) openGraphDescription.content = previousOpenGraphDescription;
    };
  }, [independentRoute, projectRoute, workbenchRoute]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let revealObserver;
    let sectionEnterObserver;
    let mutationObserver;

    const revealElements = root.querySelectorAll(".reveal:not(.is-visible)");
    const sectionEnterElements = root.querySelectorAll("[data-enter]:not(.is-entered)");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((element) => element.classList.add("is-visible"));
      sectionEnterElements.forEach((element) => element.classList.add("is-entered"));
    } else {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      sectionEnterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-entered");
            sectionEnterObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
      revealElements.forEach((element) => revealObserver.observe(element));
      sectionEnterElements.forEach((element) => sectionEnterObserver.observe(element));
      mutationObserver = new MutationObserver(() => {
        root.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => revealObserver.observe(element));
        root.querySelectorAll("[data-enter]:not(.is-entered)").forEach((element) => sectionEnterObserver.observe(element));
      });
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
    let motionIdleId = 0;
    let motionTimerId = 0;
    let motionStarted = false;
    const startMotionWhenIdle = () => {
      if (motionStarted || cancelled) return;
      motionStarted = true;
      void initialiseMotion();
    };
    if ("requestIdleCallback" in window) {
      motionIdleId = window.requestIdleCallback(startMotionWhenIdle, { timeout: 2400 });
    }
    motionTimerId = window.setTimeout(startMotionWhenIdle, 2800);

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
      if (motionIdleId) window.cancelIdleCallback?.(motionIdleId);
      window.clearTimeout(motionTimerId);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (frame) window.cancelAnimationFrame(frame);
      revealObserver?.disconnect();
      sectionEnterObserver?.disconnect();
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
      <Header onOpenUzbekistanFact={() => setUzbekistanFactOpen(true)} standalonePage={Boolean(projectRoute || workbenchRoute || independentRoute)} independentRoute={independentRoute} />
      {uzbekistanFactOpen && <UzbekistanFactDialog onClose={() => setUzbekistanFactOpen(false)} />}
      {workbenchRoute ? (
        <Suspense fallback={<main id="main-content" className="workbench-loading" tabIndex="-1"><p>TALQERIN LAB / WORKBENCH LOADING…</p></main>}>
          <ProjectWorkbench id={workbenchRoute} key={workbenchRoute} />
        </Suspense>
      ) : projectRoute ? (
        <main id="main-content" tabIndex="-1">
          <Suspense fallback={<div className="route-loading section-wrap" role="status"><span className="eyebrow">TALQERIN / LOADING</span><h1>Loyiha sahifasi yuklanmoqda.</h1></div>}>
            <ProjectPage id={projectRoute} />
          </Suspense>
        </main>
      ) : independentRoute === "assistant" ? (
        <main id="main-content" className="independent-lab-main" tabIndex="-1">
          <IndependentPageIntro
            number="01"
            eyebrow="TALQERIN INTELLIGENCE"
            title="AI yordamchi"
            description="Shaxsiy suhbatlar, saqlangan tarix va g‘oyalar ustida ishlash uchun alohida ish maydoni. AI javoblari mos provayder tanlanguncha o‘chiq."
          />
          <Suspense fallback={<LabModuleLoading label="AI yordamchi" />}>
            <HomepageAssistant />
          </Suspense>
        </main>
      ) : independentRoute === "chip-lab" ? (
        <main id="main-content" className="independent-lab-main" tabIndex="-1">
          <IndependentPageIntro
            number="02"
            eyebrow="TECHNOLOGY OBSERVATORY"
            title="Chip Lab"
            description="Mikrochipning tuzilishi, qatlamlari va ishlab chiqarish jarayonini uch xil ko‘rinishda, 12 bosqichli interaktiv kuzatuv orqali o‘rganing."
          />
          <Suspense fallback={<LabModuleLoading label="Chip Lab" />}>
            <TechnologyObservatory />
          </Suspense>
        </main>
      ) : independentRoute === "tree" ? (
        <main id="main-content" className="independent-lab-main" tabIndex="-1">
          <IndependentPageIntro
            number="03"
            eyebrow="GENERATIVE SYSTEMS"
            title="Algoritmik daraxt"
            description="Parametrlar bilan boshqariladigan jonli 3D daraxt va vizual atlas orqali algoritmik tizimlarning qanday o‘sishi va bog‘lanishini kuzating."
          />
          <Suspense fallback={<LabModuleLoading label="Algoritmik daraxt" />}>
            <AlgorithmicTree />
          </Suspense>
          <Suspense fallback={<LabModuleLoading label="Vizual atlas" />}>
            <LivingAtlas />
          </Suspense>
        </main>
      ) : independentRoute === "media" ? (
        <Suspense fallback={<RouteLoading label="Media katalogi" />}>
          <MediaPage />
        </Suspense>
      ) : independentRoute === "articles" ? (
        <Suspense fallback={<RouteLoading label="Maqolalar" />}>
          <ArticlesPage />
        </Suspense>
      ) : independentRoute === "library" ? (
        <Suspense fallback={<RouteLoading label="Kutubxona" />}>
          <LibraryPage />
        </Suspense>
      ) : independentRoute === "prooflab" ? (
        <Suspense fallback={<RouteLoading label="ProofLab" />}>
          <ProofLabPage />
        </Suspense>
      ) : independentRoute === "command-center" ? (
        <Suspense fallback={<RouteLoading label="Command Center" />}>
          <CommandCenterPage />
        </Suspense>
      ) : (
      <main id="main-content" tabIndex="-1">
        <section className="hero section-wrap" id="top" data-enter="hero">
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
            <div className="hero-kicker"><span className="status-dot" />MUSTAQIL RAQAMLI INNOVATSIYA STUDIYASI <i>/</i> TOSHKENT, O‘ZBEKISTON</div>
            <h1 className="hero-title"><span className="hero-title-line">MUAMMODAN</span><span className="hero-title-line title-second">YECHIMGACHA<span className="title-period">.</span></span></h1>
            <p className="hero-description">Real muammolarni tadqiqot va prototip orqali tekshiramiz. Ta’lim, biznes va tashkilotlar uchun ishlaydigan raqamli platformalar hamda foydali texnologiyalar yaratamiz.</p>
            <div className="hero-audience-block" aria-label="TALQERIN ustuvor yo‘nalishlari">
              <span className="hero-audience-label">KIMLAR UCHUN</span>
              <div className="hero-audience">
                <span>Ta’lim va yoshlar</span>
                <span>Biznes va startaplar</span>
                <span>Tashkilotlar</span>
              </div>
            </div>
            <div className="hero-actions"><a className="button button-acid" href="#contact">Loyiha haqida gaplashish <Arrow /></a><a className="text-link" href="#process">Qanday ishlaymiz? <span>↘</span></a></div>
          </div>
          <div className="hero-art"><div className="art-label label-top">FIG. 001 / TALQERIN DIGITAL SYSTEMS</div><SceneErrorBoundary><DeferredHeroScene /></SceneErrorBoundary><div className="art-label label-bottom"><span>O‘RGANISH / INTERAKSIYA</span><span>3D / DATA VISUALISATION</span></div><div className="art-cross cross-one">+</div><div className="art-cross cross-two">+</div></div>
          <div className="hero-foot"><span>MUAMMO → TADQIQOT → PROTOTIP → SINOV</span><span>TOSHKENT / O‘ZBEKISTON</span><a href="#studio">YONDASHUVNI KO‘RISH ↓</a></div>
        </section>

        <div className="ticker" aria-label="TALQERIN ish tamoyillari"><div className="ticker-track"><span>MUAMMONI TUSHUNISH <i>✳</i> G‘OYANI SINASH <i>✳</i> FOYDALI YECHIM YARATISH <i>✳</i></span><span>MUAMMONI TUSHUNISH <i>✳</i> G‘OYANI SINASH <i>✳</i> FOYDALI YECHIM YARATISH <i>✳</i></span></div></div>

        <IndependentLabDirectory />




        <section className="intro section-wrap" id="studio" data-enter="soft-rise">
          <SectionHeading index="01" title="Missiyamiz" note="REAL MUAMMOLAR / FOYDALI TEXNOLOGIYA" />
          <div className="intro-grid"><h2 className="intro-title reveal">Real muammolar.<br /><em>Ishlaydigan yechimlar.</em></h2><div className="intro-copy reveal"><p>TALQERIN — mustaqil raqamli innovatsiya studiyasi. Biz avval muammoni va undan foydalanadigan insonlarni tushunamiz; keyin yechimni prototipda sinab, foydasi tasdiqlangan qismini mahsulotga aylantiramiz.</p><a className="under-link" href="#strategy">TALQERIN modelini ko‘rish <Arrow /></a></div></div>
          <div className="principle-grid reveal"><div><span>01</span><strong>Problem before pixels</strong><p>Avval foydalanuvchi muammosi, keyin interfeys.</p></div><div><span>02</span><strong>Evidence over claims</strong><p>Har bir da’vo tekshiriladigan natijaga tayanadi.</p></div><div><span>03</span><strong>Useful by design</strong><p>Tezlik, qulaylik va foydalanish qiymati birga.</p></div></div>
        </section>

        <section className="strategy-section section-wrap" id="strategy" aria-labelledby="strategy-title" data-enter="flip-up">
          <div className="section-heading reveal"><span className="eyebrow">02 / THE TALQERIN MODEL</span><span className="section-note">ONE MISSION / THREE ENGINES</span></div>
          <div className="strategy-heading reveal"><div><span className="eyebrow eyebrow-acid">STUDIO × LAB × PRODUCTS</span><h2 id="strategy-title">Bir maqsad.<br /><em>Uch yo‘nalish.</em></h2></div><p>Bu uch yo‘nalish bitta vazifaga xizmat qiladi: Studio real muammoni yechadi, Lab yangi usullarni tekshiradi, Products esa qayta foydalanish mumkin bo‘lgan raqamli vositalarni rivojlantiradi.</p></div>
          <div className="strategy-pillar-grid">
            {strategyPillars.map((pillar) => <article className="strategy-pillar reveal" key={pillar.number}>
              <div className="strategy-pillar-top"><span>{pillar.number} / {pillar.name}</span><i aria-hidden="true">↗</i></div>
              <h3>{pillar.title}</h3><p>{pillar.copy}</p>
              <ul>{pillar.outputs.map((output) => <li key={output}>{output}</li>)}</ul>
            </article>)}
          </div>
          <div className="strategy-audience reveal"><span>WHO WE BUILD WITH</span><p>Ta’lim va yoshlar ekotizimi <i>·</i> kichik biznes va startaplar <i>·</i> jamoat xizmatlari va tashkilotlar</p></div>
          <div className="strategy-focus reveal"><span className="eyebrow">CURRENT FOCUS / PILOT-LED</span><p>Avval aniq muammo va kichik pilot. Keyin foydalanuvchi sinovi, tasdiqlangan natija va shundan so‘ng kengaytirish.</p></div>
        </section>

        <section className="services section-wrap" id="services" data-enter="slide-left-soft">
          <SectionHeading index="03" title="Xizmatlarimiz" note="ANIQ IMKONIYATLAR / OCHIQ CHEGARALAR" />
          <div className="services-intro reveal"><h2>Strategy meets<br /><em>engineering.</em></h2><p>Har bir xizmat discovery’dan prototip va sifat tekshiruvigacha aniq ko‘lam bilan bajariladi.</p></div>
          <div className="service-list">{services.map((item) => <details className="service-row reveal" key={item.number}><summary><span className="service-number">{item.number}</span><span className="service-main"><strong>{item.title}</strong><small>{item.copy}</small></span><span className="service-tag">{item.tag}</span><span className="service-arrow">+</span></summary><div className="service-detail"><span className="eyebrow">POSSIBLE BUILDING BLOCKS</span><div>{item.includes.map((part) => <span key={part}>{part}</span>)}</div></div></details>)}</div>
        </section>

        <Portfolio />
        <EvidenceFramework />
        <DeferredSection component={PilotWorkspace} anchorId="pilot-workspace" label="Pilot ish maydoni" minHeight={880} />
        <DeferredSection component={ProjectLibrary} anchorId="projects" label="50 loyiha katalogi" minHeight={1080} />
        <Process />
        <Playground />
        <BriefBuilder onApplyBrief={applyBrief} />

        <section className="manifesto section-wrap" data-enter="fade-focus"><div className="manifesto-top reveal"><span className="eyebrow">11 / THE TALQERIN PRINCIPLE</span><span className="section-note">MAKE IT USEFUL.</span></div><div className="manifesto-copy reveal"><span className="manifesto-symbol">✳</span><p>Technology should solve<br /><em>something real.</em><br />Then scale with proof.</p></div><div className="manifesto-bottom"><span>FROM PROBLEM TO PRODUCT</span><span>EST. 2026 — TASHKENT</span></div><div className="studio-orb" aria-hidden="true"><i /><i /><i /></div></section>

        <Faq />

        <section className="contact section-wrap" id="contact" data-enter="rise-wide">
          <SectionHeading index="13" title="Start a conversation" note="LET’S BUILD WITH PURPOSE" />
          <div className="contact-grid">
            <div className="contact-copy reveal"><span className="eyebrow eyebrow-acid">YOUR NEXT MOVE STARTS HERE</span><h2>Let's make<br /><em>something</em><br />matter.</h2><p>Brief tayyormi yoki hali g‘oya shakllanmadimi — suhbatni boshlash uchun aynan to‘g‘ri joydasiz.</p><a href="#top" className="under-link">Yuqoriga qaytish ↑</a></div>
            <form className="contact-form reveal" onSubmit={handleSubmit}>
              <label className="honeypot" aria-hidden="true">Company<input name="company" value={form.company} onChange={updateForm} tabIndex="-1" autoComplete="off" /></label>
              <div className="form-row"><label>Ismingiz<input name="name" value={form.name} onChange={updateForm} placeholder="Ism familiya" minLength="2" maxLength="90" autoComplete="name" required /></label><label>Email<input name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@example.com" minLength="5" maxLength="180" autoComplete="email" required /></label></div>
              <label>Loyiha yo‘nalishi<select name="project" value={form.project} onChange={updateForm}><option>Interactive web</option><option>Discovery / Pilot Sprint</option><option>Digital identity</option><option>Motion systems</option><option>Creative technology</option><option>Creative development</option><option>Other</option></select></label>
              <label>Qisqacha ma’lumot<textarea name="message" value={form.message} onChange={updateForm} placeholder="Maqsad, auditoriya va muhim talablar..." minLength="10" maxLength="3000" rows="5" required /></label>
              <div className="form-submit"><button className="button button-acid" type="submit" disabled={status.type === "loading"}>{status.type === "loading" ? "Yuborilmoqda..." : "Xabar yuborish"} <Arrow /></button><span className={"form-status " + status.type} role="status" aria-live="polite">{status.text}</span></div>
              <p className="form-privacy">Xabar faqat loyiha bo‘yicha bog‘lanish uchun ishlatiladi. Sayt brauzeringizdan ma’lumotlarni o‘qish yoki yuborish uchun maxsus ruxsat so‘ramaydi.</p>
            </form>
          </div>
        </section>
      </main>
      )}
      <footer className="site-footer section-wrap"><a className="wordmark" href={import.meta.env.BASE_URL}>TALQERIN</a><span>INDEPENDENT DIGITAL INNOVATION STUDIO</span><div><a href={import.meta.env.BASE_URL + "#command-center"}>COMMAND CENTER</a><a href={import.meta.env.BASE_URL + "#strategy"}>MODEL</a><a href={import.meta.env.BASE_URL + "#work"}>WORK</a><a href={import.meta.env.BASE_URL + "#projects"}>TALQERIN LAB</a><a href={import.meta.env.BASE_URL + "#ai-assistant"}>AI YORDAMCHI</a><a href={import.meta.env.BASE_URL + "#technology-observatory"}>CHIP LAB</a><a href={import.meta.env.BASE_URL + "#algorithmic-tree"}>ALGORITHMIC TREE</a><a href={import.meta.env.BASE_URL + "#media"}>MEDIA</a><a href={import.meta.env.BASE_URL + "#articles"}>MAQOLALAR</a><a href={import.meta.env.BASE_URL + "#library"}>KUTUBXONA</a><a href={import.meta.env.BASE_URL + "#prooflab"}>PROOFLAB</a><a href={import.meta.env.BASE_URL + "#brief"}>BRIEF</a><a href={import.meta.env.BASE_URL + "#faq"}>FAQ</a></div><span>© 2026 — FROM PROBLEM TO PRODUCT.</span></footer>
      <a className="back-to-top" href="#top" aria-label="Sahifa boshiga qaytish">↑</a>
      <div className="page-grain" aria-hidden="true" />
    </div>
  );
}
