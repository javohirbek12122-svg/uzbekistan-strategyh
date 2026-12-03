import { useEffect, useMemo, useState } from "react";
import { projects, projectCategories } from "./data/projects.js";
import "./project-library.css";

const PAGE_SIZE = 12;
const projectKindLabel = (project) => project.startup ? "STARTAP G‘OYASI" : "AMALIY TOPSHIRIQ";
const initials = (name = "") => name.trim().slice(0, 2).toUpperCase();

function ReferenceLogo({ reference, large = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={large ? "project-logo project-logo-large" : "project-logo"} aria-hidden="true">
      {!failed ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(reference.logoDomain || reference.domain)}&sz=128`}
          alt=""
          loading="lazy"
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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      const kindMatches = kind === "all" || (kind === "startup" ? project.startup : !project.startup);
      const categoryMatches = category === "all" || project.cat === category;
      const searchMatches = !needle || [
        project.id, project.title, project.cat, project.goal, project.reference?.name,
        project.reference?.kind, project.reference?.summary
      ].some((value) => String(value || "").toLowerCase().includes(needle));
      return kindMatches && categoryMatches && searchMatches;
    });
  }, [query, kind, category]);
  const visibleProjects = filtered.slice(0, visibleCount);
  const remainingCount = Math.max(0, filtered.length - visibleProjects.length);

  const updateQuery = (event) => {
    setQuery(event.target.value);
    setVisibleCount(PAGE_SIZE);
  };
  const updateCategory = (event) => {
    setCategory(event.target.value);
    setVisibleCount(PAGE_SIZE);
  };
  const updateKind = (value) => {
    setKind(value);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section className="projects-section section-wrap" id="projects" aria-labelledby="projects-title">
      <div className="section-heading">
        <span className="eyebrow">07 / TALQERIN LAB · PRACTICE INDEX</span>
        <span className="section-note">PRACTICE · BUILD · LEARN</span>
      </div>
      <div className="projects-intro">
        <div>
          <span className="eyebrow eyebrow-acid">TALQERIN LAB / 50 PROJECTS</span>
          <h2 id="projects-title">50 loyiha yo‘nalishi.<br /><em>Real amaliyot.</em></h2>
        </div>
        <p>
          Yoshlar-Ishi manbasidagi 50 ta amaliy va startap yo‘nalishi TALQERIN LAB’da mustaqil mashq katalogi sifatida jamlangan.
          Har bir topshiriq muammoni o‘rganish, yechimni rejalash va o‘z prototipingizni yaratish uchun boshlang‘ich nuqta.
        </p>
      </div>
      <div className="projects-trust-note"><strong>REFERENCE, NOT AFFILIATION</strong><span>Tashqi saytlar o‘rganish uchun berilgan misollar. Ular bilan rasmiy hamkorlik, homiylik yoki tasdiq mavjudligini anglatmaydi.</span></div>

      <div className="projects-toolbar">
        <label className="projects-search">
          <span className="sr-only">Loyiha yoki sayt nomini qidirish</span>
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={updateQuery} placeholder="Loyiha, yo‘nalish yoki saytni qidiring..." />
        </label>
        <label className="projects-category">
          <span className="sr-only">Yo‘nalish bo‘yicha saralash</span>
          <select value={category} onChange={updateCategory}>
            <option value="all">Barcha yo‘nalishlar</option>
            {projectCategories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <div className="project-kind-filter" role="group" aria-label="Loyiha turini tanlash">
          <button type="button" className={kind === "all" ? "is-active" : ""} aria-pressed={kind === "all"} onClick={() => updateKind("all")}>Hammasi</button>
          <button type="button" className={kind === "practical" ? "is-active" : ""} aria-pressed={kind === "practical"} onClick={() => updateKind("practical")}>Amaliy</button>
          <button type="button" className={kind === "startup" ? "is-active" : ""} aria-pressed={kind === "startup"} onClick={() => updateKind("startup")}>Startap</button>
        </div>
      </div>

      <div className="projects-results" aria-live="polite">
        <span>{String(visibleProjects.length).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")} KO‘RSATILMOQDA</span>
        <span>{String(filtered.length).padStart(2, "0")} / 50 LOYIHA · 12 STARTAP · 38 AMALIY</span>
      </div>

      <div className="project-card-grid" id="project-card-grid">
        {visibleProjects.map((project) => (
          <a className="project-card" href={`#projects/${project.id}`} key={project.id} aria-label={`Loyiha ${project.id}: ${project.title}`}>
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
            <div className="project-card-bottom">
              <span>{project.cat}</span>
              <span>{project.levelName || "Amaliy"}</span>
            </div>
          </a>
        ))}
      </div>
      {remainingCount > 0 && (
        <div className="projects-load-more">
          <span>{visibleProjects.length} / {filtered.length} ta loyiha ko‘rsatildi</span>
          <button type="button" aria-controls="project-card-grid" onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, filtered.length))}>
            Yana {Math.min(PAGE_SIZE, remainingCount)} ta ko‘rsatish
          </button>
        </div>
      )}
      {filtered.length === 0 && (
        <div className="projects-empty">
          <strong>Natija topilmadi.</strong>
          <span>Qidiruv so‘zini yoki filtrlarni o‘zgartiring.</span>
          <button type="button" onClick={() => { setQuery(""); setKind("all"); setCategory("all"); setVisibleCount(PAGE_SIZE); }}>Filtrlarni tozalash</button>
        </div>
      )}
      <p className="projects-footnote">Tashqi saytlar mustaqil manbalardir. TALQERIN ular bilan hamkorlik yoki integratsiyani da’vo qilmaydi; mavjudlik, narx va foydalanish shartlari o‘zgarishi mumkin.</p>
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
