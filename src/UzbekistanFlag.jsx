import { useEffect, useId, useRef, useState } from "react";
import { pickUzbekistanFact } from "./data/uzbekistanFacts.js";

const STAR_POSITIONS = [
  [32, 6], [38, 6], [44, 6],
  [29, 11], [35, 11], [41, 11], [47, 11],
  [26, 16], [32, 16], [38, 16], [44, 16], [50, 16]
];

export function UzbekistanFlagButton({ onClick, compact = false }) {
  const clipId = "uz-flag-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <button
      className={compact ? "uz-flag-trigger is-compact" : "uz-flag-trigger"}
      type="button"
      aria-label="O‘zbekiston haqida tasodifiy ma’lumot"
      title="O‘zbekiston haqida tasodifiy ma’lumot"
      onClick={onClick}
    >
      <svg className="uz-flag-art" viewBox="0 0 68 42" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <path d="M3 4 C13 1 21 7 32 4 S52 1 65 4 V38 C53 41 44 35 33 38 S14 41 3 38 Z" />
          </clipPath>
          <linearGradient id={clipId + "-shine"} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".48" />
            <stop offset=".45" stopColor="#ffffff" stopOpacity=".03" />
            <stop offset="1" stopColor="#06131a" stopOpacity=".28" />
          </linearGradient>
        </defs>
        <g clipPath={"url(#" + clipId + ")"} className="uz-flag-fabric">
          <rect width="68" height="42" fill="#1eb9e8" />
          <rect y="14" width="68" height="14" fill="#ffffff" />
          <rect y="28" width="68" height="14" fill="#1eb45a" />
          <path d="M0 13.1 H68 M0 28.9 H68" stroke="#e3212b" strokeWidth="1.35" fill="none" />
          <circle cx="15.5" cy="9" r="5.1" fill="#ffffff" />
          <circle cx="18.1" cy="7.4" r="4.7" fill="#1eb9e8" />
          {STAR_POSITIONS.map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="1.05" fill="#ffffff" />)}
          <path d="M0 2 C18 8 27 1 41 5 S58 7 68 3 V13 C51 18 44 10 30 14 S12 15 0 11 Z" fill={"url(#" + clipId + "-shine)"} opacity=".26" />
        </g>
        <path d="M3 4 C13 1 21 7 32 4 S52 1 65 4 V38 C53 41 44 35 33 38 S14 41 3 38 Z" fill="none" stroke="rgba(222,242,255,.5)" strokeWidth="1" />
      </svg>
      <span className="uz-flag-spark" aria-hidden="true" />
    </button>
  );
}

export function UzbekistanFactDialog({ onClose }) {
  const [fact, setFact] = useState(() => pickUzbekistanFact());
  const dialogRef = useRef(null);
  const previousIdRef = useRef(fact.id);

  const nextFact = () => {
    const next = pickUzbekistanFact(previousIdRef.current);
    previousIdRef.current = next.id;
    setFact(next);
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") nextFact();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="uz-fact-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="uz-fact-dialog"
        role="dialog"
        aria-label="O‘zbekiston haqida ma’lumot"
        aria-modal="true"
        aria-labelledby="uz-fact-title"
        aria-describedby="uz-fact-body"
        tabIndex={-1}
      >
        <div className="uz-fact-topline">
          <span className="uz-fact-kicker"><i />UZBEKISTAN / DISCOVERY ENGINE</span>
          <button className="uz-fact-close" type="button" onClick={onClose} aria-label="Oynani yopish">×</button>
        </div>
        <div className="uz-fact-flag-large" aria-hidden="true">
          <div className="uz-fact-flag-shimmer" />
          <span>UZ</span>
        </div>
        <div className="uz-fact-category">{fact.category} / RANDOM FACT</div>
        <h2 id="uz-fact-title">{fact.title}</h2>
        <p id="uz-fact-body">{fact.body}</p>
        <div className="uz-fact-source">
          <span>MANBA / VERIFIED REFERENCE</span>
          <a href={fact.sourceUrl} target="_blank" rel="noopener noreferrer">{fact.sourceLabel} ↗</a>
        </div>
        <div className="uz-fact-actions">
          <a className="uz-fact-internal" href={fact.sectionHref} onClick={onClose}>{fact.sectionLabel} ↗</a>
          <button className="uz-fact-next" type="button" onClick={nextFact}>KEYINGI FAKT <span>↻</span></button>
        </div>
        <span className="uz-fact-foot">TALQERIN / UZBEKISTAN KNOWLEDGE LAYER</span>
      </section>
    </div>
  );
}
