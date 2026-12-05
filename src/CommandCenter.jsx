import { useEffect, useMemo, useRef, useState } from "react";
import "./command-center.css";

const STORAGE_KEY = "talqerin-command-center-tasks-v1";
const ROOM_IMAGE = "https://images.unsplash.com/photo-1782795799329-9afa0b801c5c?auto=format&fit=crop&fm=jpg&q=72&w=1800";

const LEFT_MODULES = [
  { number: "01", symbol: "⌂", name: "Bosh sahifa", note: "OVERVIEW", href: "#top" },
  { number: "02", symbol: "◇", name: "Studio", note: "PORTFOLIO", href: "#work" },
  { number: "03", symbol: "▦", name: "50 loyiha", note: "LAB / BUILD", href: "#projects" },
  { number: "04", symbol: "◉", name: "ProofLab", note: "RESEARCH", href: "#prooflab" },
  { number: "05", symbol: "▤", name: "Media", note: "CONTENT", href: "#media" }
];

const RIGHT_MODULES = [
  { number: "06", symbol: "↗", name: "Pilot", note: "OPERATIONS", href: "#pilot-workspace" },
  { number: "07", symbol: "⌘", name: "Xizmatlar", note: "DELIVERY", href: "#services" },
  { number: "08", symbol: "⌕", name: "Kutubxona", note: "KNOWLEDGE", href: "#library" },
  { number: "09", symbol: "▧", name: "Maqolalar", note: "INSIGHTS", href: "#articles" },
  { number: "10", symbol: "＋", name: "Yangi brief", note: "START PROJECT", href: "#brief" }
];

const ALL_MODULES = [...LEFT_MODULES, ...RIGHT_MODULES];

const COMMAND_ROUTES = [
  { pattern: /brief|taklif|loyiha boshlash|yangi loyiha/, href: "#brief", label: "Loyiha briefi" },
  { pattern: /prooflab|tajriba|statistika|dalil|isbot/, href: "#prooflab", label: "ProofLab" },
  { pattern: /pilot|sinov/, href: "#pilot-workspace", label: "Pilot ish maydoni" },
  { pattern: /50\s*loyiha|talqerin\s*lab|^\s*lab\b/, href: "#projects", label: "50 loyiha katalogi" },
  { pattern: /studio|portfolio|ishlar|case\s*study/, href: "#work", label: "Studio / Portfolio" },
  { pattern: /media|video|podkast|audio|kontent/, href: "#media", label: "Media" },
  { pattern: /kutub|resurs|kitob|knowledge/, href: "#library", label: "Kutubxona" },
  { pattern: /maqola|article|yangilik/, href: "#articles", label: "Maqolalar" },
  { pattern: /xizmat|service/, href: "#services", label: "Xizmatlar" },
  { pattern: /bosh sahifa|overview|home|asosiy/, href: "#top", label: "Bosh sahifa" },
  { pattern: /vazifa|task|navbat/, href: "#cc-task-queue", label: "Vazifalar navbati" },
  { pattern: /aloqa|kontakt|bog.?lan|contact/, href: "#contact", label: "Bog‘lanish" }
];

function readTasks() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === "string" && typeof item.text === "string")
      .slice(0, 20);
  } catch {
    return [];
  }
}

function formatTaskDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sana ko‘rsatilmagan";
  return new Intl.DateTimeFormat("uz-UZ", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Tashkent"
  }).format(date);
}

function getTashkentTime(date) {
  return new Intl.DateTimeFormat("uz-UZ", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Tashkent"
  }).format(date);
}

function getTashkentDate(date) {
  return new Intl.DateTimeFormat("uz-UZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Tashkent"
  }).format(date);
}

function ModuleLink({ item }) {
  return (
    <a
      className="cc-module-link"
      href={item.href}
      aria-label={item.name + " bo‘limini ochish"}
      data-module-number={item.number}
    >
      <span className="cc-module-icon" aria-hidden="true">{item.symbol}</span>
      <span className="cc-module-copy">
        <strong>{item.name}</strong>
        <small>{item.note}</small>
      </span>
      <span className="cc-module-number">{item.number}</span>
      <span className="cc-module-arrow" aria-hidden="true">↗</span>
    </a>
  );
}

export default function CommandCenterPage() {
  const [tasks, setTasks] = useState(readTasks);
  const [command, setCommand] = useState("");
  const [notice, setNotice] = useState("Buyruq kiriting yoki 10 ta moduldan birini tanlang.");
  const [listening, setListening] = useState(false);
  const [voiceAvailable, setVoiceAvailable] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceAvailable(typeof SpeechRecognition === "function");

    const clockId = window.setInterval(() => setNow(new Date()), 30_000);
    return () => {
      window.clearInterval(clockId);
      try { recognitionRef.current?.stop?.(); } catch { /* recognition already stopped */ }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.slice(0, 20)));
    } catch {
      setNotice("Brauzer xotirasi band. Vazifani saqlab bo‘lmadi.");
    }
  }, [tasks]);

  const openTasks = useMemo(() => tasks.filter((task) => !task.done).length, [tasks]);
  const doneTasks = tasks.length - openTasks;
  const dateLabel = getTashkentDate(now);
  const timeLabel = getTashkentTime(now);

  function routeCommand(value) {
    const normalized = value.trim().toLocaleLowerCase("uz-UZ");
    const destination = COMMAND_ROUTES.find((entry) => entry.pattern.test(normalized));
    if (!destination) return false;
    setNotice(destination.label + " bo‘limi ochilmoqda.");
    window.location.hash = destination.href;
    return true;
  }

  function addTask(value) {
    const task = {
      id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      text: value,
      done: false,
      createdAt: new Date().toISOString()
    };
    setTasks((current) => [task, ...current].slice(0, 20));
    setCommand("");
    setNotice("Vazifa ushbu qurilmada saqlandi. U bulutga yuborilmadi.");
  }

  function submitCommand(event) {
    event.preventDefault();
    const value = command.trim().slice(0, 180);
    if (!value) {
      setNotice("Avval buyruq yoki vazifa matnini kiriting.");
      inputRef.current?.focus();
      return;
    }
    if (!routeCommand(value)) addTask(value);
  }

  function launchQuickCommand(value) {
    setCommand(value);
    if (!routeCommand(value)) {
      inputRef.current?.focus();
      setNotice("Buyruq maydoniga matn joylandi.");
    }
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  function removeTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function toggleVoice() {
    if (listening) {
      try { recognitionRef.current?.stop?.(); } catch { /* recognition already stopped */ }
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (typeof SpeechRecognition !== "function") {
      setNotice("Bu brauzerda ovozli buyruq qo‘llab-quvvatlanmaydi. Matn orqali foydalaning.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "uz-UZ";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => {
        setListening(true);
        setNotice("Tinglayapman. Buyruqni ayting; matn yuborilishidan oldin o‘zingiz tasdiqlaysiz.");
      };
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setCommand(transcript.slice(0, 180));
          setNotice("Ovoz matnga aylantirildi. Yuborishdan oldin uni tekshiring.");
          inputRef.current?.focus();
        }
      };
      recognition.onerror = (event) => {
        setNotice(event.error === "not-allowed"
          ? "Mikrofon ruxsati berilmadi. Matn orqali davom etishingiz mumkin."
          : "Ovozli buyruq bajarilmadi. Matn orqali urinib ko‘ring.");
      };
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setNotice("Ovozli buyruqni ishga tushirib bo‘lmadi. Matn orqali foydalaning.");
    }
  }

  return (
    <main id="main-content" className="editorial-route-main command-route-main" tabIndex="-1">
      <section className="command-center-page section-wrap" aria-labelledby="command-center-title">
        <div className="cc-page-heading">
          <div>
            <span className="cc-eyebrow">TALQERIN / OPERATIONS LAYER</span>
            <h1 id="command-center-title">Command Center<span>.</span></h1>
            <p>Studio, Lab va Products ishlarini bitta markazdan boshlash, kuzatish va tartibga solish uchun yagona boshqaruv muhiti.</p>
          </div>
          <div className="cc-page-meta">
            <span className="cc-live-dot" />
            <span>10 MODULES / LOCAL SESSION</span>
          </div>
        </div>

        <section
          className="cc-stage"
          aria-label="TALQERIN interaktiv boshqaruv markazi"
          style={{ "--cc-scene": "url('" + ROOM_IMAGE + "')" }}
        >
          <div className="cc-stage-topbar">
            <div className="cc-stage-brand">
              <span className="cc-stage-overline">COMMAND CENTER / 001</span>
              <strong>OPERATIONAL OVERVIEW</strong>
            </div>
            <div className="cc-stage-core-label">
              <span className="cc-stage-diamond">✦</span>
              <span>TALQERIN COMMAND CORE</span>
              <span className="cc-stage-local">LOCAL</span>
            </div>
            <div className="cc-stage-date">
              <strong>{timeLabel} / TASHKENT</strong>
              <span>{dateLabel}</span>
            </div>
          </div>

          <div className="cc-stage-statusline" aria-label="Tizim holati">
            <span><i className="cc-status-indicator" /> 10 MODUL FAOL</span>
            <span>STUDIO × LAB × PRODUCTS</span>
            <span>LOCAL ROUTER / V1</span>
          </div>

          <div className="cc-rails">
            <nav className="cc-rail cc-left-rail" aria-label="Workspace modullari">
              <span className="cc-rail-label">01–05 / WORKSPACE</span>
              {LEFT_MODULES.map((item) => <ModuleLink key={item.number} item={item} />)}
            </nav>
            <nav className="cc-rail cc-right-rail" aria-label="Operations modullari">
              <span className="cc-rail-label">06–10 / OPERATIONS</span>
              {RIGHT_MODULES.map((item) => <ModuleLink key={item.number} item={item} />)}
            </nav>
          </div>

          <div className="cc-center-content">
            <div className="cc-orb-wrap">
              <button
                type="button"
                className={listening ? "cc-orb-button is-listening" : "cc-orb-button"}
                onClick={() => inputRef.current?.focus()}
                aria-label="Buyruq maydoniga o‘tish"
                title="Buyruq maydoniga o‘tish"
              >
                <span className="cc-orb-halo" />
                <span className="cc-orb-ring cc-orb-ring-a" />
                <span className="cc-orb-ring cc-orb-ring-b" />
                <span className="cc-orb-core"><span>✦</span></span>
                <span className="cc-orb-sparks" aria-hidden="true"><i /><i /><i /><i /></span>
              </button>
              <span className="cc-orb-caption">TALQERIN / COMMAND CORE</span>
            </div>

            <div className="cc-welcome">
              <span className="cc-welcome-kicker">ASSALOMU ALAYKUM / OPERATOR</span>
              <h2>Bugun nimani<br /><em>qurib chiqamiz?</em></h2>
              <p>Bo‘lim nomini yozing — tegishli ish maydoni ochiladi. Yangi vazifani esa navbatga saqlash mumkin.</p>
            </div>

            <form className="cc-command-form" onSubmit={submitCommand}>
              <label className="cc-sr-only" htmlFor="cc-command-input">Buyruq yoki yangi vazifa</label>
              <span className="cc-input-symbol" aria-hidden="true">⌘</span>
              <input
                id="cc-command-input"
                ref={inputRef}
                type="text"
                value={command}
                onChange={(event) => setCommand(event.target.value)}
                maxLength={180}
                placeholder="Masalan: ProofLabni och yoki yangi vazifa yoz..."
                autoComplete="off"
              />
              <button
                className={listening ? "cc-voice-button is-active" : "cc-voice-button"}
                type="button"
                onClick={toggleVoice}
                disabled={!voiceAvailable}
                aria-label={listening ? "Ovozli buyruqni to‘xtatish" : "Ovozli buyruq"}
                aria-pressed={listening}
                title={voiceAvailable ? "Ovozli buyruq (mikrofon ruxsati so‘raladi)" : "Bu brauzerda ovozli buyruq mavjud emas"}
              >
                {listening ? "Ⅱ" : "♩"}
              </button>
              <button className="cc-submit-button" type="submit" aria-label="Buyruqni bajarish">↗</button>
            </form>

            <div className="cc-command-examples" aria-label="Tezkor ishga tushirish">
              <span>QUICK LAUNCH</span>
              <button type="button" onClick={() => launchQuickCommand("50 loyihani och")}>50 LOYIHA</button>
              <button type="button" onClick={() => launchQuickCommand("ProofLabni och")}>PROOFLAB</button>
              <button type="button" onClick={() => launchQuickCommand("Pilot ish maydonini och")}>PILOT</button>
              <button type="button" onClick={() => launchQuickCommand("Vazifalar navbatini och")}>VAZIFALAR</button>
            </div>

            <p className="cc-command-notice" role="status" aria-live="polite">{notice}</p>
          </div>

          <div className="cc-stage-footer">
            <span>LOCAL TASKS / {String(tasks.length).padStart(2, "0")}</span>
            <a href="https://unsplash.com/photos/modern-living-room-with-mountain-views-and-a-dining-area-hCu5ygWMvyI" target="_blank" rel="noopener noreferrer">PHOTO: LACHLAN WANG / UNSPLASH</a>
            <span>NO AUDIO STORED</span>
          </div>
        </section>

        <div className="cc-dashboard">
          <section className="cc-task-panel" id="cc-task-queue" aria-labelledby="cc-task-title">
            <div className="cc-panel-heading">
              <div>
                <span className="cc-eyebrow">01 / OPERATOR QUEUE</span>
                <h2 id="cc-task-title">Vazifalar navbati</h2>
              </div>
              <span className="cc-queue-count">{openTasks} ACTIVE / {doneTasks} DONE</span>
            </div>
            {tasks.length ? (
              <ul className="cc-task-list">
                {tasks.slice(0, 7).map((task) => (
                  <li className={task.done ? "cc-task-item is-done" : "cc-task-item"} key={task.id}>
                    <button
                      className="cc-task-check"
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={task.done ? "Vazifani qayta ochish" : "Vazifani bajarilgan deb belgilash"}
                      aria-pressed={task.done}
                    >{task.done ? "✓" : "○"}</button>
                    <span className="cc-task-copy">
                      <strong>{task.text}</strong>
                      <small>{formatTaskDate(task.createdAt)} · {task.done ? "BAJARILDI" : "KUTILMOQDA"}</small>
                    </span>
                    <button className="cc-task-remove" type="button" onClick={() => removeTask(task.id)} aria-label="Vazifani o‘chirish">×</button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="cc-empty-queue">
                <span aria-hidden="true">＋</span>
                <strong>Navbat hozircha bo‘sh.</strong>
                <p>Buyruq maydonida vazifani yozing. U shu qurilmada saqlanadi.</p>
              </div>
            )}
            <p className="cc-storage-note">LOCAL STORAGE / Faqat shu brauzer. Bulutli sinxronlash yoqilmagan.</p>
          </section>

          <aside className="cc-status-panel" aria-labelledby="cc-status-title">
            <div className="cc-panel-heading">
              <div>
                <span className="cc-eyebrow">02 / SYSTEM STATUS</span>
                <h2 id="cc-status-title">Ish holati</h2>
              </div>
              <span className="cc-status-mark">● LOCAL</span>
            </div>
            <div className="cc-metric-grid">
              <div><strong>{String(ALL_MODULES.length).padStart(2, "0")}</strong><span>ULANGAN MODUL</span></div>
              <div><strong>{String(openTasks).padStart(2, "0")}</strong><span>OCHIQ VAZIFA</span></div>
              <div><strong>{String(doneTasks).padStart(2, "0")}</strong><span>BAJARILGAN</span></div>
            </div>
            <div className="cc-status-rule">
              <span className="cc-status-led" />
              <div><strong>LOCAL COMMAND ROUTER</strong><small>10 ta modulga yo‘naltirish va vazifa saqlash faol.</small></div>
            </div>
            <div className="cc-status-rule cc-status-limited">
              <span className="cc-status-led is-muted" />
              <div><strong>GENERAL AI AGENT</strong><small>Hozircha ulanmagan. Markaz buyruqlarni lokal yo‘naltiradi, generativ javob bermaydi.</small></div>
            </div>
            <a className="cc-brief-link" href="#brief">Yangi loyiha briefi yaratish <span>↗</span></a>
          </aside>
        </div>

        <div className="cc-disclaimer">
          <span>CONTROL BOUNDARY</span>
          <p>Buyruqlar lokal yo‘naltirgich orqali bajariladi. Ovoz faqat foydalanuvchi tugmani bosganda taniladi; audio saqlanmaydi. Vazifalar faqat shu brauzerda qoladi.</p>
        </div>
      </section>
    </main>
  );
}
