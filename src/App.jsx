import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
const HeroScene = lazy(() => import("./HeroScene.jsx"));

const services = [
  { number: "01", title: "Digital identity", copy: "Brendning raqamli xarakterini shakllantiramiz — har bir detal maqsadga xizmat qiladi.", tag: "STRATEGY / DESIGN" },
  { number: "02", title: "Interactive web", copy: "Foydalanuvchi shunchaki ko‘rmaydi. U kashf qiladi, harakat qiladi va his qiladi.", tag: "WEB / EXPERIENCE" },
  { number: "03", title: "Motion systems", copy: "Scroll, pointer va vaqt bilan ishlaydigan puxta motion tizimlari.", tag: "GSAP / WEBGL" }
];

const projects = [
  { index: "01", type: "INTERACTIVE CONCEPT", name: "Beyond the frame", year: "2026", tone: "project-lime", shape: "orbit" },
  { index: "02", type: "DIGITAL EXPERIMENT", name: "New dimensions", year: "2026", tone: "project-violet", shape: "cube" },
  { index: "03", type: "MOTION STUDY", name: "Future in motion", year: "2026", tone: "project-orange", shape: "rays" }
];

function Arrow() {
  return <svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M9 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function DeferredHeroScene() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => setReady(true), { timeout: 1400 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(() => setReady(true), 420);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!ready) return <div className="hero-scene scene-loading" aria-hidden="true"/>;

  return (
    <Suspense fallback={<div className="hero-scene scene-loading" aria-hidden="true"/>}>
      <HeroScene />
    </Suspense>
  );
}


class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("NOVA 3D scene failed; displaying the visual fallback.", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          className="hero-scene scene-webgl-unavailable"
          role="img"
          aria-label="NOVA abstract visual fallback"
        />
      );
    }
    return this.props.children;
  }
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <a className="skip-link" href="#main-content">Asosiy qismga o‘tish</a>
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="NOVA bosh sahifa">NOVA<span>®</span></a>
      <nav
        id="main-navigation"
        className={menuOpen ? "main-nav is-open" : "main-nav"}
        aria-label="Asosiy navigatsiya"
        onKeyDown={(event) => {
          if (event.key === "Escape") setMenuOpen(false);
        }}
      >
        <a href="#work" onClick={() => setMenuOpen(false)}>Loyihalar <sup>03</sup></a>
        <a href="#studio" onClick={() => setMenuOpen(false)}>Studio</a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>Aloqa</a>
      </nav>
      <a className="header-cta" href="#contact">Loyihani boshlash <Arrow /></a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? "Menyuni yopish" : "Menyuni ochish"}
        aria-controls="main-navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <span/><span/>
      </button>
    </header>
    </>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="project-card reveal">
      <div className={`project-visual ${project.tone}`}>
        <div className={`visual-art art-${project.shape}`} aria-hidden="true">
          {project.shape === "orbit" && <><i/><i/><i/><b/></>}
          {project.shape === "cube" && <><i/><i/><i/><b/></>}
          {project.shape === "rays" && <><i/><i/><i/><i/><b/></>}
        </div>
        <span className="visual-index">N°{project.index}</span>
        <span className="visual-open"><Arrow/></span>
      </div>
      <div className="project-meta">
        <div><span className="eyebrow">{project.type}</span><h3>{project.name}</h3></div>
        <span className="project-year">{project.year}</span>
      </div>
    </article>
  );
}

export default function App() {
  const rootRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", project: "Web experience", message: "", company: "" });
  const [status, setStatus] = useState({ type: "idle", text: "" });
  const [menuStatus] = useState("AVAILABLE FOR SELECT PROJECTS");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let context;
    let observer;
    let cancelled = false;

    async function initialiseMotion() {
      try {
        const [{ gsap }, { ScrollTrigger }, { Observer }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("gsap/Observer")
        ]);

        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger, Observer);

        context = gsap.context(() => {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

          gsap.from(".hero-kicker, .hero-title-line, .hero-description, .hero-actions", {
            y: reduce ? 0 : 34,
            opacity: 0,
            duration: reduce ? 0.2 : 1.05,
            stagger: 0.12,
            ease: "power3.out",
            delay: 0.12
          });

          gsap.utils.toArray(".reveal").forEach((element) => {
            gsap.fromTo(element,
              { y: reduce ? 0 : 44, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: reduce ? 0 : 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 88%",
                  once: true
                }
              }
            );
          });

          if (!reduce) {
            const tickerTween = gsap.to(".ticker-track", {
              xPercent: -50,
              duration: 28,
              ease: "none",
              repeat: -1
            });

            gsap.to(".studio-orb", {
              rotate: 360,
              duration: 34,
              ease: "none",
              repeat: -1
            });

            observer = Observer.create({
              target: window,
              type: "wheel,touch",
              tolerance: 8,
              onChangeY(self) {
                const speed = gsap.utils.clamp(1, 2.1, 1 + Math.abs(self.velocityY) / 1900);
                gsap.to(tickerTween, {
                  timeScale: speed,
                  duration: 0.18,
                  overwrite: true
                });
              },
              onStop() {
                gsap.to(tickerTween, {
                  timeScale: 1,
                  duration: 0.7,
                  ease: "power2.out",
                  overwrite: true
                });
              }
            });
          }
        }, root);
      } catch (error) {
        console.warn("Motion enhancements could not be loaded; content remains available.", error);
      }
    }

    initialiseMotion();

    return () => {
      cancelled = true;
      observer?.kill();
      context?.revert();
    };
  }, []);

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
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
      setStatus({ type: "error", text: "Ma'lumotlar bazasi hozircha mavjud emas." });
      return;
    }

    try {
      const { error } = await supabase.from("nova_contact_messages").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        project_type: form.project,
        message: form.message.trim(),
        source: "nova-web"
      });

      if (error) throw error;
    } catch (submissionError) {
      console.error("Contact form submission failed:", submissionError);
      setStatus({ type: "error", text: "Xabar yuborilmadi. Birozdan keyin qayta urinib ko‘ring." });
      return;
    }

    setForm({ name: "", email: "", project: "Web experience", message: "", company: "" });
    setStatus({ type: "success", text: "Rahmat! Xabaringiz muvaffaqiyatli yuborildi." });
  }

  return (
    <div className="app-shell" ref={rootRef}>
      <Header />
      <main id="main-content" tabIndex="-1">
        <section className="hero section-wrap" id="top">
          <div className="hero-grid" aria-hidden="true"/>
          <div className="hero-copy">
            <div className="hero-kicker"><span className="status-dot"/>{menuStatus}</div>
            <h1 className="hero-title">
              <span className="hero-title-line">DIGITAL</span>
              <span className="hero-title-line title-second">BEYOND<span className="title-mark">®</span></span>
              <span className="hero-title-line title-outline">ORDINARY<span className="title-period">.</span></span>
            </h1>
            <p className="hero-description">Biz raqamli tajribani shunchaki ko‘rinishdan chiqarib, uni his qilinadigan darajaga olib chiqamiz.</p>
            <div className="hero-actions">
              <a className="button button-acid" href="#work">Ishlarni ko‘rish <Arrow/></a>
              <a className="text-link" href="#studio">Bizning yondashuv <span>↘</span></a>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-label label-top">FIG. 001 / INTERACTIVE MATTER</div>
            <SceneErrorBoundary><DeferredHeroScene /></SceneErrorBoundary>
            <div className="art-label label-bottom"><span>ROTATE / EXPLORE</span><span>WEBGL STUDY — 2026</span></div>
            <div className="art-cross cross-one">+</div><div className="art-cross cross-two">+</div>
          </div>
          <div className="hero-foot"><span>INDEPENDENT DIGITAL STUDIO</span><span>TASHKENT / WORKING WORLDWIDE</span><span>SCROLL TO EXPLORE ↓</span></div>
        </section>

        <div className="ticker" aria-label="NOVA digital studio">
          <div className="ticker-track">
            {Array.from({ length: 4 }, (_, index) => <span key={index}>DESIGN WITH INTENT <i>✳</i> BUILD WITH FEELING <i>✳</i> MOVE THE FUTURE <i>✳</i></span>)}
          </div>
        </div>

        <section className="intro section-wrap" id="studio">
          <div className="section-heading reveal"><span className="eyebrow">01 / OUR APPROACH</span><span className="section-note">LESS NOISE. MORE MEANING.</span></div>
          <div className="intro-grid">
            <h2 className="intro-title reveal">Not just a website.<br/><em>A world to enter.</em></h2>
            <div className="intro-copy reveal"><p>Biz strategiya, dizayn va texnologiyani yagona raqamli tajribaga birlashtiramiz. Har bir harakat, har bir piksel va har bir o‘tish — bitta g‘oyaga xizmat qiladi.</p><a className="under-link" href="#contact">Birgalikda yaratamiz <Arrow/></a></div>
          </div>
        </section>

        <section className="services section-wrap">
          <div className="section-heading reveal"><span className="eyebrow">02 / WHAT WE DO</span><span className="section-note">THOUGHTFUL BY DESIGN</span></div>
          <div className="service-list">
            {services.map((item) => <article className="service-row reveal" key={item.number}><span className="service-number">{item.number}</span><div className="service-main"><h3>{item.title}</h3><p>{item.copy}</p></div><span className="service-tag">{item.tag}</span><span className="service-arrow"><Arrow/></span></article>)}
          </div>
        </section>

        <section className="work section-wrap" id="work">
          <div className="section-heading reveal"><span className="eyebrow">03 / SELECTED EXPERIMENTS</span><span className="section-note">A CONTINUOUS EXPLORATION</span></div>
          <div className="work-heading reveal"><h2>Curiosity<br/><span>in motion.</span></h2><p>Har bir loyiha — yangi savol, yangi shakl va yangi imkoniyat.</p></div>
          <div className="project-grid">{projects.map((project) => <ProjectCard project={project} key={project.index}/>)}</div>
        </section>

        <section className="manifesto section-wrap">
          <div className="manifesto-top reveal"><span className="eyebrow">04 / THE NOVA PRINCIPLE</span><span className="section-note">MAKE IT MATTER.</span></div>
          <div className="manifesto-copy reveal"><span className="manifesto-symbol">✳</span><p>Good design gets attention.<br/><em>Great experiences earn</em><br/>a place in memory.</p></div>
          <div className="manifesto-bottom"><span>IDEAS INTO EXPERIENCES</span><span>EST. 2026 — TASHKENT</span></div>
          <div className="studio-orb" aria-hidden="true"><i/><i/><i/></div>
        </section>

        <section className="contact section-wrap" id="contact">
          <div className="section-heading reveal"><span className="eyebrow">05 / START A CONVERSATION</span><span className="section-note">HAVE A GOOD IDEA?</span></div>
          <div className="contact-grid">
            <div className="contact-copy reveal"><h2>Let's make<br/><em>something</em><br/>matter.</h2><p>G‘oyangiz bormi? Keling, uni birgalikda raqamli tajribaga aylantiramiz.</p><a href="#top" className="under-link">Yuqoriga qaytish ↑</a></div>
            <form className="contact-form reveal" onSubmit={handleSubmit}>
              <label className="honeypot" aria-hidden="true">Company<input name="company" value={form.company} onChange={updateForm} tabIndex="-1" autoComplete="off"/></label>
              <div className="form-row"><label>Ismingiz<input name="name" value={form.name} onChange={updateForm} placeholder="Ism familiya" minLength="2" maxLength="90" required/></label><label>Email<input name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@example.com" minLength="5" maxLength="180" autoComplete="email" required/></label></div>
              <label>Loyiha turi<select name="project" value={form.project} onChange={updateForm}><option>Web experience</option><option>Digital identity</option><option>Motion design</option><option>Creative development</option><option>Other</option></select></label>
              <label>G‘oyangiz<textarea name="message" value={form.message} onChange={updateForm} placeholder="Loyihangiz haqida qisqacha..." minLength="10" maxLength="3000" rows="4" required/></label>
              <div className="form-submit"><button className="button button-acid" type="submit" disabled={status.type === "loading"}>{status.type === "loading" ? "Yuborilmoqda..." : "Xabar yuborish"} <Arrow/></button><span className={`form-status ${status.type}`} role="status">{status.text}</span></div>
            </form>
          </div>
        </section>
      </main>
      <footer className="site-footer section-wrap"><a className="wordmark" href="#top">NOVA<span>®</span></a><span>INDEPENDENT DIGITAL STUDIO</span><span>© 2026 — BUILT TO MOVE.</span><a href="#top">BACK TO TOP ↑</a></footer>
      <div className="page-grain" aria-hidden="true"/>
    </div>
  );
}
