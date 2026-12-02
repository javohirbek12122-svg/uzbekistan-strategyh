import { useEffect, useMemo, useState } from "react";
import { projects, projectCategories } from "./data/projects.js";
import "./project-library.css";

const projectKindLabel = (project) => project.startup ? "STARTAP G‘OYASI" : "AMALIY TOPSHIRIQ";
const initials = (name = "") => name.trim().slice(0, 2).toUpperCase();
const PAGE_SIZE = 12;
const SAVED_KEY = "talqerin-lab-saved-projects-v1";

function readSavedProjects() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((id) => projects.some((project) => project.id === id)) : [];
  } catch {
    return [];
  }
}

function ReferenceLogo({ reference, large = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={large ? "project-logo project-logo-large" : "project-logo"} aria-hidden="true">
      {!failed ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(reference.logoDomain || reference.domain)}&sz=128`}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="project-logo-fallback">{initials(reference.name)}</span>
      )}
    </span>
  );
}

export default function ProjectLibrary() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [sort, setSort] = useState("number");
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState(readSavedProjects);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // The library remains fully usable when browser storage is unavailable.
    }
  }, [savedIds]);

  const startupCount = useMemo(() => projects.filter((project) => project.startup).length, []);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("uz-UZ");
    const selected = projects.filter((project) => {
      const kindMatches = kind === "all" || (kind === "startup" ? project.startup : !project.startup);
      const categoryMatches = category === "all" || project.cat === category;
      const levelMatches = level === "all" || project.level === level;
      const savedMatches = !savedOnly || savedSet.has(project.id);
      const searchMatches = !needle || [
        project.id, project.title, project.cat, project.goal, project.reference?.name,
        project.reference?.kind, project.reference?.summary, project.levelName
      ].some((value) => String(value || "").toLocaleLowerCase("uz-UZ").includes(needle));
      return kindMatches && categoryMatches && levelMatches && savedMatches && searchMatches;
    });

    if (sort === "title") return selected.sort((a, b) => a.title.localeCompare(b.title, "uz"));
    if (sort === "startup") return selected.sort((a, b) => Number(b.startup) - Number(a.startup) || a.id.localeCompare(b.id));
    if (sort === "level") return selected.sort((a, b) => a.level.localeCompare(b.level) || a.id.localeCompare(b.id));
    return selected.sort((a, b) => a.id.localeCompare(b.id));
  }, [query, kind, category, level, sort, savedOnly, savedSet]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, kind, category, level, sort, savedOnly]);

  const visibleProjects = filtered.slice(0, visibleCount);

  function toggleSaved(projectId) {
    setSavedIds((current) => current.includes(projectId)
      ? current.filter((id) => id !== projectId)
      : [...current, projectId]);
  }

  function clearFilters() {
    setQuery("");
    setKind("all");
    setCategory("all");
    setLevel("all");
    setSort("number");
    setSavedOnly(false);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <section className="projects-section section-wrap" id="projects" aria-labelledby="projects-title">
      <div className="section-heading">
        <span className="eyebrow">04 / TALQERIN LAB · PROJECT INDEX</span>
        <span className="section-note">PRACTICE · BUILD · LEARN</span>
      </div>
      <div className="projects-intro">
        <div>
          <span className="eyebrow eyebrow-acid">TALQERIN LAB / {projects.length} PROJECTS</span>
          <h2 id="projects-title">50 projects. One platform.<br /><em>Real-world references.</em></h2>
        </div>
        <p>
          50 ta original amaliy va startap loyihasi yagona laboratoriyada jamlangan. Har birida aniq maqsad,
          bajarish bosqichlari, qabul testi va vazifaga mos real platforma namunasi bor. O‘rganing,
          keyin o‘z mustaqil yechimingizni yarating.
        </p>
      </div>

      <div className="projects-stat-grid" aria-label="Loyiha kutubxonasi statistikasi">
        <div><strong>{String(projects.length).padStart(2, "0")}</strong><span>JAMI LOYIHA</span></div>
        <div><strong>{String(startupCount).padStart(2, "0")}</strong><span>STARTAP G‘OYASI</span></div>
        <div><strong>{String(projects.length - startupCount).padStart(2, "0")}</strong><span>AMALIY TOPSHIRIQ</span></div>
        <div><strong>{String(savedIds.length).padStart(2, "0")}</strong><span>SAQLANGAN</span></div>
      </div>

      <div className="projects-toolbar">
        <label className="projects-search">
          <span className="sr-only">Loyiha yoki sayt nomini qidirish</span>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Loyiha, yo‘nalish yoki saytni qidiring..."
            autoComplete="off"
            maxLength={100}
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Qidiruvni tozalash">×</button>}
        </label>
        <label className="projects-category">
          <span className="sr-only">Yo‘nalish bo‘yicha filtrlash</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Barcha yo‘nalishlar</option>
            {projectCategories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="projects-category">
          <span className="sr-only">Murakkablik darajasi</span>
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            <option value="all">Barcha darajalar</option>
            <option value="A">Asosiy</option>
            <option value="B">O‘rta</option>
          </select>
        </label>
        <label className="projects-category projects-sort">
          <span className="sr-only">Loyihalarni saralash</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="number">Tartib raqami</option>
            <option value="title">Nom bo‘yicha</option>
            <option value="startup">Avval startaplar</option>
            <option value="level">Daraja bo‘yicha</option>
          </select>
        </label>
      </div>

      <div className="project-library-toolbar">
        <div className="project-kind-filter" role="group" aria-label="Loyiha turini tanlash">
          <button type="button" className={kind === "all" ? "is-active" : ""} aria-pressed={kind === "all"} onClick={() => setKind("all")}>Hammasi</button>
          <button type="button" className={kind === "practical" ? "is-active" : ""} aria-pressed={kind === "practical"} onClick={() => setKind("practical")}>Amaliy</button>
          <button type="button" className={kind === "startup" ? "is-active" : ""} aria-pressed={kind === "startup"} onClick={() => setKind("startup")}>Startap</button>
        </div>
        <button
          type="button"
          className={savedOnly ? "saved-filter is-active" : "saved-filter"}
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly((value) => !value)}
        >
          <span aria-hidden="true">☆</span> Saqlanganlar ({savedIds.length})
        </button>
      </div>

      <div className="projects-results" aria-live="polite">
        <span>{String(filtered.length).padStart(2, "0")} / {projects.length} NATIJA</span>
        <span>{String(visibleProjects.length).padStart(2, "0")} TA KO‘RSATILMOQDA</span>
      </div>

      <div className="project-card-grid">
        {visibleProjects.map((project) => {
          const isSaved = savedSet.has(project.id);
          return (
            <article className="project-card" key={project.id}>
              <a className="project-card-main" href={`#projects/${project.id}`} aria-label={`Loyiha ${project.id}: ${project.title}`}>
                <div className="project-card-top">
                  <span className="project-number">PROJECT {project.id}</span>
                  <span className={project.startup ? "project-type project-type-startup" : "project-type"}>{project.startup ? "STARTAP" : "AMALIY"}</span>
                </div>
                <h3>{project.title}</h3>
                <div className="project-card-reference">
                  <ReferenceLogo reference={project.reference} />
                  <span>
                    <strong>{project.reference.name}</strong>
                    <small>{project.reference.kind}</small>
                  </span>
                  <span className="project-card-arrow" aria-hidden="true">↗</span>
                </div>
              </a>
              <div className="project-card-bottom">
                <span>{project.cat}</span>
                <span>{project.levelName || "Amaliy"}</span>
                <button
                  type="button"
                  className={isSaved ? "project-save is-saved" : "project-save"}
                  aria-label={isSaved ? project.title + " loyihasini saqlanganlardan olib tashlash" : project.title + " loyihasini saqlash"}
                  aria-pressed={isSaved}
                  onClick={() => toggleSaved(project.id)}
                >{isSaved ? "★" : "☆"}</button>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="projects-empty">
          <strong>Natija topilmadi.</strong>
          <span>Qidiruv so‘zini yoki filtrlarni o‘zgartiring.</span>
          <button type="button" onClick={clearFilters}>Filtrlarni tozalash</button>
        </div>
      )}

      {filtered.length > visibleCount && (
        <div className="project-library-more">
          <button type="button" className="project-more-button" onClick={() => setVisibleCount((value) => Math.min(filtered.length, value + PAGE_SIZE))}>
            Yana {Math.min(PAGE_SIZE, filtered.length - visibleCount)} ta loyihani ko‘rish <span>↓</span>
          </button>
          <button type="button" className="project-show-all" onClick={() => setVisibleCount(filtered.length)}>
            Barchasini ko‘rish ({filtered.length})
          </button>
        </div>
      )}

      <p className="projects-footnote">Saqlangan loyihalar faqat shu brauzer qurilmasida saqlanadi. Tashqi saytlar mustaqil manbalardir; TALQERIN ular bilan hamkorlik yoki integratsiyani da’vo qilmaydi. Mavjudlik, narx va foydalanish shartlari o‘zgarishi mumkin.</p>
    </section>
  );
}

export function ProjectPage({ id }) {
  const project = projects.find((item) => item.id === id);
  const index = projects.findIndex((item) => item.id === id);
  const previous = index > 0 ? projects[index - 1] : null;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = project ? `N°${project.id} — ${project.title} | TALQERIN` : "Loyiha topilmadi | TALQERIN";
    return () => { document.title = previousTitle; };
  }, [project]);

  if (!project) {
    return (
      <section className="project-page section-wrap">
        <a className="project-back-link" href="#projects">← TALQERIN LAB’GA QAYTISH</a>
        <div className="project-not-found"><span className="eyebrow">404 / NOT FOUND</span><h1>Loyiha topilmadi.</h1><p>Bu raqamda loyiha mavjud emas.</p></div>
      </section>
    );
  }

  const reference = project.reference;
  return (
    <section className="project-page section-wrap" aria-labelledby="project-page-title">
      <a className="project-back-link" href="#projects">← TALQERIN LAB’GA QAYTISH</a>
      <div className="project-detail-top">
        <div className="project-detail-kicker">
          <span className="eyebrow eyebrow-acid">TALQERIN LAB / PROJECT LIBRARY</span>
          <span className="section-note">PROJECT {project.id} / 050</span>
        </div>
        <div className="project-detail-title-row">
          <div>
            <div className="project-detail-meta">
              <span className="project-number">PROJECT {project.id}</span>
              <span className={project.startup ? "project-type project-type-startup" : "project-type"}>{projectKindLabel(project)}</span>
              <span className="project-level">{project.levelName || "Amaliy"}</span>
            </div>
            <h1 id="project-page-title">{project.title}</h1>
            <p className="project-category-label">{project.cat}</p>
          </div>
          <ReferenceLogo reference={reference} large />
        </div>
      </div>

      <div className="project-detail-grid">
        <article className="project-brief">
          <div className="project-block">
            <span className="eyebrow">01 / LOYIHA MAQSADI</span>
            <p className="project-goal">{project.goal}</p>
          </div>
          <div className="project-block">
            <span className="eyebrow">02 / BAJARISH BOSQICHLARI</span>
            <ol className="project-step-list">
              {(project.steps || []).map((step, stepIndex) => (
                <li key={stepIndex}><span>{String(stepIndex + 1).padStart(2, "0")}</span><p>{step}</p></li>
              ))}
            </ol>
          </div>
          {project.test && (
            <div className="project-test-block">
              <span className="eyebrow">03 / QABUL TESTI</span>
              <p>{project.test}</p>
            </div>
          )}
          {project.startup && (
            <div className="project-startup-grid">
              {project.client && <div><span className="eyebrow">MIJOZLAR</span><p>{project.client}</p></div>}
              {project.revenue && <div><span className="eyebrow">DAROMAD MODELI</span><p>{project.revenue}</p></div>}
            </div>
          )}
          {project.multimodal && <div className="project-small-note"><strong>Qo‘shimcha:</strong> {project.multimodal}</div>}
          {project.note && <div className="project-small-note">{project.note}</div>}
        </article>

        <aside className="project-reference-panel">
          <span className="eyebrow">04 / REAL-WORLD REFERENCE</span>
          <div className="project-reference-brand">
            <ReferenceLogo reference={reference} large />
            <div><h2>{reference.name}</h2><span>{reference.domain}</span></div>
          </div>
          <span className="project-reference-kind">{reference.kind}</span>
          <p>{reference.summary}</p>
          <a className="project-reference-link" href={reference.url} target="_blank" rel="noopener noreferrer">
            Rasmiy saytni ochish <span aria-hidden="true">↗</span>
          </a>
          <a className="project-workbench-cta" href={`#studio/${project.id}`}>
            TALQERIN WORKBENCH’NI OCHISH <span aria-hidden="true">→</span>
          </a>
          {reference.availabilityNote && <p className="project-availability-note">{reference.availabilityNote}</p>}
          <div className="project-reference-rule">
            <span className="eyebrow">TALQERIN STANDARD</span>
            <p>Bu platformani ko‘rib chiqing, uning yechimini tahlil qiling va o‘z mustaqil prototipingizni yarating. Tayyor saytni ko‘chirmang.</p>
          </div>
          <div className="project-external-note">Tashqi sayt. TALQERIN ushbu xizmatga egalik qilmaydi va u bilan integratsiya qilinmagan.</div>
        </aside>
      </div>

      <nav className="project-pagination" aria-label="Loyihalar orasida yurish">
        {previous ? <a href={`#projects/${previous.id}`}><small>PREVIOUS PROJECT</small><span>← {previous.title}</span></a> : <span />}
        {next ? <a href={`#projects/${next.id}`}><small>NEXT PROJECT</small><span>{next.title} →</span></a> : <span />}
      </nav>
    </section>
  );
}
