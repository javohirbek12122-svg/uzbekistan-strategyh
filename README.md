# TALQERIN — Independent Digital Innovation Studio

TALQERIN is an independent digital innovation initiative based in Tashkent, built around one mission: turn real problems into useful digital products. Its model combines three connected engines — **Studio** (problem-led digital delivery), **Lab** (applied research and prototypes), and **Products** (reusable tools and independent product experiments).

The public experience is intentionally transparent: concept studies are labelled as concepts, practice references are not presented as partners, and client outcomes are only published when they can be verified and shared with permission. TALQERIN is being developed from Uzbekistan with an international outlook. It does not claim an established client roster, institutional affiliation, or measured impact that has not been evidenced.

The project is an independent implementation: it studies interaction patterns and motion craft without copying third-party source code, assets, or proprietary components.

## Strategic direction

- **Mission:** make useful technology by solving a real user or organisational problem.
- **Vision:** develop a trusted, internationally collaborative digital studio originating in Uzbekistan.
- **Studio:** discover, design, build and maintain scoped digital solutions.
- **Lab:** test emerging technology through documented, measurable prototypes.
- **Products:** turn repeated needs into reusable tools and independent products.
- **Initial focus:** education and youth ecosystems, small businesses/startups, and carefully scoped public-service pilots.
- **Commercial path:** discovery and product definition → paid or sponsored pilot → verified case study → repeatable product or ongoing support. Pricing, timing and delivery are agreed per project; no guaranteed result is implied.
- **Proof standard:** distinguish concept, prototype, pilot and production. Publish metrics only when the measurement method, period and source are clear.

Full positioning, audience, operating model and a 90-day execution roadmap are documented in docs/TALQERIN-STRATEGY.md. The pilot discovery method is in docs/PILOT-PLAYBOOK.md.

## Product experience

- **Clear studio positioning** — a single mission supported by Studio, Lab and Products pillars, plus a transparent pilot-led collaboration model.
- **Interactive Earth hero** — a clean Three.js globe using NASA Blue Marble imagery by default, optional NASA GIBS MODIS imagery, draggable rotation, click-to-select coordinates, country lookup and Google Maps directions. Decorative orbit rings, floating promo art, math overlays and the rectangular frame are intentionally removed; WebGL/CSS recovery remains.
- **Interactive portfolio** — category filters and accessible case-study dialogs. Entries are clearly presented as TALQERIN Lab concept studies, not client claims; future client work requires permission and evidence.
- **Pilot Operations Workspace** — a browser-only pilot charter builder with a 7-point readiness gate, neutral interview questions, decision rules and Markdown export; it sends no entered content to the server.
- **Command Center** — a photographic alpine operations console with ten working Studio / Lab / Products modules (five on each side), a local command router, local task queue and optional click-to-speak voice input. It clearly labels that general-purpose generative AI and cloud task sync are not connected.
- **TALQERIN Lab** — a 50-item practical/startup exercise catalogue based on the Yoshlar-Ishi source. External websites are learning references only and do not imply a formal partnership or endorsement.
- **Service system** — expandable service descriptions and deliverable building blocks.
- **Creative playground** — users can change shape, colour palette and visual density in a local interactive study.
- **Project brief configurator** — a four-step workflow for service, outcome, scope and timeline; the result can be copied or transferred directly into the contact form.
- **Process timeline** — discover, define, build and refine.
- **FAQ** — native accessible disclosure elements.
- **Living system visual layer** — a procedural Three.js tree with wind, growth, drag/zoom and branch selection controls, followed by four original interactive vector diagrams explaining discovery, architecture, prototyping and evidence.
- **TALQERIN personal workspace** — the header’s **Kirish** entry opens Supabase email/password sign-in, account creation and password recovery. Authenticated users can manage a profile and per-user conversation history protected by row-level security. Model-generated replies remain paused until a provider with terms suitable for the site audience is confirmed.
- **Project start workflow** — the hero’s **Loyihani boshlash** button opens the guided brief builder; the separate contact form remains available for direct enquiries.
- **Independent editorial spaces** — three separate public routes, each containing 100 curated entries: Media (40 videos, 25 podcasts/audio resources, 35 visual/interactive sources), Articles (100 original Uzbek editorial notes linked to their primary sources), and Library (100 learning resources in ten categories). Third-party media and article text are not mirrored; the original publisher remains credited and linked. See docs/EDITORIAL-CATALOGUE-100.md and docs/EDITORIAL-SPACES-ARCHITECTURE.md. The catalogues render 12 items at a time with a “load more” control, and their code/data are split into route-level lazy chunks so the homepage does not load all 300 records up front.
- **TALQERIN ProofLab V1** — browser-side experiment workspace for pre-writing a hypothesis and protocol, comparing two numeric groups, calculating descriptive statistics, an exact or seeded Monte Carlo permutation comparison, and a percentile-bootstrap interval. History stays in localStorage; JSON reports can be exported. The tool shows methodological limits and does not claim causal proof. See docs/PROOFLAB-V1.md.
- **Editorial architecture** — separate content models and a documented path toward a role-protected publishing CMS without changing the existing contact-message schema. See docs/EDITORIAL-SPACES-ARCHITECTURE.md.
- **Responsive experience** — keyboard navigation, reduced-motion support, mobile menu, reading progress and mobile-specific layout.

## Production stack

- **React 19.3.1 + Vite 8.4.0 + TypeScript 7.0.2** — application shell, bundling and strict compute-engine checks.
- **Three.js WebGPURenderer + TSL** — node-based procedural material and vertex displacement.
- **Rust 1.100.1 + WebAssembly** — a deterministic O(N) Fibonacci-lattice particle sampler compiled for `wasm32-unknown-unknown`.
- **TypeScript 7.0.2 + Web Worker** — strict typed orchestration and off-main-thread compute, with a numerically equivalent TypeScript fallback.
- **WebGL 2 fallback** — progressive enhancement; unsupported or failed renderers fall back to a CSS artwork.
- **GSAP + Observer** — entrance motion and velocity-aware ticker.
- **Supabase** — contact message storage with Row Level Security.
- **GitHub Actions + GitHub Pages** — dependency audit, build, smoke tests, Playwright desktop/mobile tests, and post-deploy asset checks.

## Graphics strategy

The hero is an interactive Three.js Earth Observatory. Its historical base layer uses NASA Blue Marble: Next Generation, January 2004 (5,400 × 2,700, 8 km/pixel); an optional daily MODIS Terra Corrected Reflectance True Color layer can be requested from NASA GIBS with its exact observation date displayed. The MODIS layer is a near-real-time daily composite, not live video; cloud cover and orbital gaps may remain. The globe includes Tashkent/Samarkand/Bukhara/Khiva/Nukus focus controls, click-to-inspect latitude/longitude, Google Maps handoff, cloud/atmosphere/grid/city/orbit visibility controls, drag rotation and reduced-motion-aware auto-rotation. NASA's historical base map and local procedural fallback remain available when a remote layer cannot load. The CSS recovery state retains an Earth map when GPU rendering is unavailable.

The navigation uses animated miniature Uzbekistan flags. Each flag opens a random source-linked fact about Uzbekistan and a relevant TALQERIN section. Statistics are explicitly date-labelled rather than presented as live values.

See `docs/EARTH-OBSERVATORY.md` for imagery sources and acknowledgements.

NASA source and credits: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/ . Blue Marble: Next Generation is credited to NASA's Earth Observatory / Goddard Space Flight Center and the contributing satellite, land and ocean data teams.

The TSL node-material atmosphere keeps the WebGPU/WGSL path and a WebGL 2 route. Its particle field uses deterministic Fibonacci-lattice sampling with bounded radial jitter. Rust/WASM computes the production field in a dedicated Worker; a typed TypeScript implementation produces the same seeded field when the Worker or WASM module is unavailable. Results are transferred as a typed array, and backend, compute duration and point count are exposed as runtime diagnostics on the scene element.

The scene is lazy-loaded and adapts pixel ratio, geometry and particles based on memory, CPU, data saver, viewport and reduced-motion preferences. Rendering pauses when the scene is not visible or the page is hidden.

## Local development

```bash
npm install
npm run dev

# Optional local native engine toolchain (Rust 1.100.1 + wasm32 target):
rustup target add wasm32-unknown-unknown
npm run engine:test
npm run engine:build
npm run typecheck
```

Production validation:

```bash
npm run engine:test
npm run typecheck
npm run engine:build
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

## Supabase and data safety

The browser only writes contact submissions to the existing legacy table `public.nova_contact_messages`. Its database identifier is intentionally retained to preserve the existing Supabase schema while the public brand is TALQERIN. RLS is enabled; anonymous visitors have INSERT permission only and no SELECT privilege. Only a Supabase publishable key is used in browser code. Never place secret/service-role keys in frontend files.

The connected Supabase project contains other applications and tables. Their schema, functions and policies are not modified by TALQERIN changes.

## Deployment

Pushes to `main` build and publish the site to GitHub Pages. A second step checks the deployed HTML, assets, PWA manifest, service worker, robots file and sitemap.

Public site: https://javohirbek12122-svg.github.io/uzbekistan-strategyh/

## TALQERIN LAB — 50 project workbench

Every PROJECT 001–050 has a dedicated editor route. The workbench includes local autosave, snapshots, CodeMirror editing, isolated HTML/CSS/JavaScript preview, ZIP import/export, Supabase cloud revisions, a curated passive reference inspector and an optional AI rebuild proposal flow.

- Workbench guide, security limits and AI setup: docs/TALQERIN-LAB-WORKBENCH.md
- Reference inspector Edge Function: supabase/functions/talqerin-reference-inspect/index.ts
- AI rebuild Edge Function: supabase/functions/talqerin-lab-ai/index.ts

The hosted inspector is passive HTML metadata/resource inventory, not a full website source-code downloader or REA runtime. For authorized deep browser observation and captured script export, use the official local REA project and follow its browser capture/export guides. AI provider secrets belong in Supabase Edge Function Secrets, never in the browser or repository.


## First product validation

TALQERIN is testing one focused product hypothesis: a project-evidence workflow for vocational and short-course providers. This is not yet a validated product, customer commitment or revenue claim. The discovery work is designed to confirm whether a real workflow gap exists before building an MVP.

- Product hypothesis and competitive boundary: [docs/FIRST-VALIDATED-PRODUCT.md](docs/FIRST-VALIDATED-PRODUCT.md)
- Customer discovery interview plan: [docs/CUSTOMER-DISCOVERY-PLAN.md](docs/CUSTOMER-DISCOVERY-PLAN.md)
- One-provider pilot specification: [docs/PROJECTPROOF-PILOT.md](docs/PROJECTPROOF-PILOT.md)
- Investor readiness and evidence gates: [docs/INVESTOR-READINESS.md](docs/INVESTOR-READINESS.md)

## Evidence and pilot pathway

TALQERIN distinguishes four maturity levels: concept, prototype, pilot and production. A concept is not a client case; a prototype has limited validation; a pilot requires permission and real-user feedback; a production release requires an accountable owner, security, monitoring and a support plan. The current public portfolio lists four concept studies and does not claim a published partner pilot.

The project brief builder includes an optional **Discovery / Pilot Sprint** path to define a problem, target users, MVP success criteria and a testable prototype before a full build. Its generated complexity indicator is not a quotation or delivery promise.

- Evidence standard: see the public site's “From concept to evidence” section.
- Case-study publishing checklist: `docs/CASE-STUDY-TEMPLATE.md`.


Homepage personal-workspace notes: `docs/HOMEPAGE-AI-ASSISTANT.md`. Never store provider credentials in Vite variables, the browser bundle, GitHub files, or user-visible chat logs.
