import { useEffect, useMemo, useState } from "react";
import { missions, missionCategories } from "./data/missions.js";
import "./mission-hub.css";

const missionKindLabel = (mission) => mission.startup ? "STARTAP G‘OYASI" : "AMALIY TOPSHIRIQ";
const initials = (name = "") => name.trim().slice(0, 2).toUpperCase();

function MissionLogo({ reference, large = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={large ? "mission-logo mission-logo-large" : "mission-logo"} aria-hidden="true">
      {!failed ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(reference.logoDomain || reference.domain)}&sz=128`}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="mission-logo-fallback">{initials(reference.name)}</span>
      )}
    </span>
  );
}

export default function MissionHub() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return missions.filter((mission) => {
      const kindMatches = kind === "all" || (kind === "startup" ? mission.startup : !mission.startup);
      const categoryMatches = category === "all" || mission.cat === category;
      const searchMatches = !needle || [
        mission.id, mission.title, mission.cat, mission.goal, mission.reference?.name,
        mission.reference?.kind, mission.reference?.summary
      ].some((value) => String(value || "").toLowerCase().includes(needle));
      return kindMatches && categoryMatches && searchMatches;
    });
  }, [query, kind, category]);

  return (
    <section className="missions-section section-wrap" id="missions" aria-labelledby="missions-title">
      <div className="section-heading">
        <span className="eyebrow">04 / 50 ORIGINAL MISSIONS</span>
        <span className="section-note">PRACTICE · BUILD · LEARN</span>
      </div>
      <div className="missions-intro">
        <div>
          <span className="eyebrow eyebrow-acid">FROM YOSHLAR-ISHI TO NOVA</span>
          <h2 id="missions-title">Fifty ideas.<br /><em>Real-world references.</em></h2>
        </div>
        <p>
          Yoshlar-Ishi loyihasidagi 50 ta asl bilet saqlangan. Har biriga shu vazifaga mos,
          alohida va real platforma biriktirilgan. Saytni o‘rganing, keyin o‘z mustaqil
          yechimingizni yarating.
        </p>
      </div>

      <div className="missions-toolbar">
        <label className="missions-search">
          <span className="sr-only">Bilet yoki sayt nomini qidirish</span>
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Bilet, yo‘nalish yoki saytni qidiring..." />
        </label>
        <label className="missions-category">
          <span className="sr-only">Yo‘nalish bo‘yicha saralash</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Barcha yo‘nalishlar</option>
            {missionCategories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <div className="mission-kind-filter" role="group" aria-label="Bilet turini tanlash">
          <button type="button" className={kind === "all" ? "is-active" : ""} onClick={() => setKind("all")}>Hammasi</button>
          <button type="button" className={kind === "practical" ? "is-active" : ""} onClick={() => setKind("practical")}>Amaliy</button>
          <button type="button" className={kind === "startup" ? "is-active" : ""} onClick={() => setKind("startup")}>Startap</button>
        </div>
      </div>

      <div className="missions-results" aria-live="polite">
        <span>{String(filtered.length).padStart(2, "0")} / 50 BILET</span>
        <span>12 STARTAP · 38 AMALIY</span>
      </div>

      <div className="mission-card-grid">
        {filtered.map((mission) => (
          <a className="mission-card" href={`#missions/${mission.id}`} key={mission.id} aria-label={`Bilet ${mission.id}: ${mission.title}`}>
            <div className="mission-card-top">
              <span className="mission-number">N°{mission.id}</span>
              <span className={mission.startup ? "mission-type mission-type-startup" : "mission-type"}>{mission.startup ? "STARTAP" : "AMALIY"}</span>
            </div>
            <h3>{mission.title}</h3>
            <div className="mission-card-reference">
              <MissionLogo reference={mission.reference} />
              <span>
                <strong>{mission.reference.name}</strong>
                <small>{mission.reference.kind}</small>
              </span>
              <span className="mission-card-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="mission-card-bottom">
              <span>{mission.cat}</span>
              <span>{mission.levelName || "Amaliy"}</span>
            </div>
          </a>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="missions-empty">
          <strong>Natija topilmadi.</strong>
          <span>Qidiruv so‘zini yoki filtrlarni o‘zgartiring.</span>
          <button type="button" onClick={() => { setQuery(""); setKind("all"); setCategory("all"); }}>Filtrlarni tozalash</button>
        </div>
      )}
      <p className="missions-footnote">Tashqi saytlar mustaqil manbalardir. NOVA ular bilan hamkorlik yoki integratsiyani da’vo qilmaydi; mavjudlik, narx va foydalanish shartlari o‘zgarishi mumkin.</p>
    </section>
  );
}

export function MissionPage({ id }) {
  const mission = missions.find((item) => item.id === id);
  const index = missions.findIndex((item) => item.id === id);
  const previous = index > 0 ? missions[index - 1] : null;
  const next = index >= 0 && index < missions.length - 1 ? missions[index + 1] : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = mission ? `N°${mission.id} — ${mission.title} | NOVA` : "Bilet topilmadi | NOVA";
    return () => { document.title = previousTitle; };
  }, [mission]);

  if (!mission) {
    return (
      <section className="mission-page section-wrap">
        <a className="mission-back-link" href="#missions">← 50 ta biletga qaytish</a>
        <div className="mission-not-found"><span className="eyebrow">404 / NOT FOUND</span><h1>Bilet topilmadi.</h1><p>Bu raqamda bilet mavjud emas.</p></div>
      </section>
    );
  }

  const reference = mission.reference;
  return (
    <section className="mission-page section-wrap" aria-labelledby="mission-page-title">
      <a className="mission-back-link" href="#missions">← 50 ta biletga qaytish</a>
      <div className="mission-detail-top">
        <div className="mission-detail-kicker">
          <span className="eyebrow eyebrow-acid">NOVA / PRACTICAL LIBRARY</span>
          <span className="section-note">MISSION {mission.id} / 050</span>
        </div>
        <div className="mission-detail-title-row">
          <div>
            <div className="mission-detail-meta">
              <span className="mission-number">N°{mission.id}</span>
              <span className={mission.startup ? "mission-type mission-type-startup" : "mission-type"}>{missionKindLabel(mission)}</span>
              <span className="mission-level">{mission.levelName || "Amaliy"}</span>
            </div>
            <h1 id="mission-page-title">{mission.title}</h1>
            <p className="mission-category-label">{mission.cat}</p>
          </div>
          <MissionLogo reference={reference} large />
        </div>
      </div>

      <div className="mission-detail-grid">
        <article className="mission-brief">
          <div className="mission-block">
            <span className="eyebrow">01 / LOYIHA MAQSADI</span>
            <p className="mission-goal">{mission.goal}</p>
          </div>
          <div className="mission-block">
            <span className="eyebrow">02 / BAJARISH BOSQICHLARI</span>
            <ol className="mission-step-list">
              {(mission.steps || []).map((step, stepIndex) => (
                <li key={stepIndex}><span>{String(stepIndex + 1).padStart(2, "0")}</span><p>{step}</p></li>
              ))}
            </ol>
          </div>
          {mission.test && (
            <div className="mission-test-block">
              <span className="eyebrow">03 / QABUL TESTI</span>
              <p>{mission.test}</p>
            </div>
          )}
          {mission.startup && (
            <div className="mission-startup-grid">
              {mission.client && <div><span className="eyebrow">MIJOZLAR</span><p>{mission.client}</p></div>}
              {mission.revenue && <div><span className="eyebrow">DAROMAD MODELI</span><p>{mission.revenue}</p></div>}
            </div>
          )}
          {mission.multimodal && <div className="mission-small-note"><strong>Qo‘shimcha:</strong> {mission.multimodal}</div>}
          {mission.note && <div className="mission-small-note">{mission.note}</div>}
        </article>

        <aside className="mission-reference-panel">
          <span className="eyebrow">04 / REAL-WORLD REFERENCE</span>
          <div className="mission-reference-brand">
            <MissionLogo reference={reference} large />
            <div><h2>{reference.name}</h2><span>{reference.domain}</span></div>
          </div>
          <span className="mission-reference-kind">{reference.kind}</span>
          <p>{reference.summary}</p>
          <a className="mission-reference-link" href={reference.url} target="_blank" rel="noopener noreferrer">
            Rasmiy saytni ochish <span aria-hidden="true">↗</span>
          </a>
          {reference.availabilityNote && <p className="mission-availability-note">{reference.availabilityNote}</p>}
          <div className="mission-reference-rule">
            <span className="eyebrow">NOVA QOIDASI</span>
            <p>Bu platformani ko‘rib chiqing, uning yechimini tahlil qiling va o‘z mustaqil prototipingizni yarating. Tayyor saytni ko‘chirmang.</p>
          </div>
          <div className="mission-external-note">Tashqi sayt. NOVA ushbu xizmatga egalik qilmaydi va u bilan integratsiya qilinmagan.</div>
        </aside>
      </div>

      <nav className="mission-pagination" aria-label="Biletlar orasida yurish">
        {previous ? <a href={`#missions/${previous.id}`}><small>OLDINGI BILET</small><span>← {previous.title}</span></a> : <span />}
        {next ? <a href={`#missions/${next.id}`}><small>KEYINGI BILET</small><span>{next.title} →</span></a> : <span />}
      </nav>
    </section>
  );
}
