import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { findCountryAtCoordinate } from "../src/lib/countryAtPoint.js";

const distUrl = new URL("../dist/", import.meta.url);

async function readDist(path) {
  return readFile(new URL(path, distUrl), "utf8");
}

test("production HTML contains a valid TALQERIN entry point", async () => {
  const html = await readDist("index.html");
  assert.match(html, /<html lang="uz"/);
  assert.match(html, /TALQERIN/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /manifest\.webmanifest/);

  const scriptMatch = html.match(/src="([^"]+\.js)"/);
  assert.ok(scriptMatch, "Vite JavaScript entry bundle is referenced");
  const assetPath = new URL(scriptMatch[1], "https://talqerin.invalid").pathname;
  const assetName = assetPath.split("/assets/").at(-1);
  assert.ok(assetName && !assetName.includes(".."), "entry bundle path is safe");
  await access(new URL(`assets/${assetName}`, distUrl));
});

test("PWA manifest and icon are emitted", async () => {
  const manifest = JSON.parse(await readDist("manifest.webmanifest"));
  assert.equal(manifest.name, "TALQERIN — Mustaqil raqamli innovatsiya studiyasi");
  assert.equal(manifest.display, "standalone");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
  await access(new URL("icon.svg", distUrl));
  await access(new URL("talqerin-studio-card.svg", distUrl));
  await access(new URL("sw.js", distUrl));
});

test("production CSS and JavaScript assets are present", async () => {
  const assets = await readdir(new URL("assets/", distUrl));
  assert.ok(assets.some((file) => file.endsWith(".js")), "JavaScript bundle exists");
  assert.ok(assets.some((file) => file.endsWith(".css")), "CSS bundle exists");
});

test("TALQERIN public Supabase client uses a publishable key only", async () => {
  const source = await readFile(new URL("../src/lib/supabase.js", import.meta.url), "utf8");
  assert.match(source, /sb_publishable_/);
  assert.doesNotMatch(source, /service_role|sb_secret_/i);

  const workflow = await readFile(new URL("../.github/workflows/deploy.yml", import.meta.url), "utf8");
  assert.doesNotMatch(workflow, /VITE_SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SERVICE_ROLE_KEY|sb_secret_/i);
});
test("SEO crawler files are emitted and point to the public site", async () => {
  const robots = await readDist("robots.txt");
  const sitemap = await readDist("sitemap.xml");
  assert.ok(robots.includes("User-agent: *"));
  assert.ok(robots.includes("sitemap.xml"));
  assert.ok(sitemap.includes("<urlset"));
  assert.ok(sitemap.includes("https://javohirbek12122-svg.github.io/uzbekistan-strategyh/"));
});

test("expanded studio experience sections are included in the production source", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  for (const marker of [
    'className="project-dialog"',
    'id="brief"',
    'id="faq"',
    'data-testid="brief-result"',
    'className="process-grid"'
  ]) {
    assert.ok(app.includes(marker), "Expected TALQERIN feature marker: " + marker);
  }
  assert.ok(!app.includes('id="lab"'), "The removed variables playground must not return");
  assert.ok(!app.includes('className="playground-grid"'), "Unused playground markup must stay removed");
});

test("Rust/WASM engine exports a deterministic particle algorithm", async () => {
  const wasmBytes = await readFile(new URL("talqerin_core.wasm", distUrl));
  const { instance } = await WebAssembly.instantiate(wasmBytes, {});
  const engine = instance.exports;
  assert.equal(engine.talqerin_engine_version(), 1);
  assert.ok(engine.talqerin_particle_capacity() >= 720);

  const count = 64;
  const pointer = engine.talqerin_particle_buffer_ptr();
  assert.ok(Number.isInteger(pointer) && pointer > 0);

  const generated = engine.talqerin_generate_fibonacci_shell(count, 0x54414c51, 2.8);
  assert.equal(generated, count);
  const first = Array.from(new Float32Array(engine.memory.buffer, pointer, count * 3));

  assert.equal(engine.talqerin_generate_fibonacci_shell(count, 0x54414c51, 2.8), count);
  const second = Array.from(new Float32Array(engine.memory.buffer, pointer, count * 3));
  assert.deepEqual(second, first);
  assert.ok(first.every(Number.isFinite));

  const changedSeed = engine.talqerin_generate_fibonacci_shell(count, 0x54414c52, 2.8);
  assert.equal(changedSeed, count);
  const third = Array.from(new Float32Array(engine.memory.buffer, pointer, count * 3));
  assert.notDeepEqual(third, first);
});

test("offline worker ignores non-GET and cross-origin requests", async () => {
  const worker = await readDist("sw.js");
  assert.match(worker, /request\.method !== "GET"/);
  assert.match(worker, /requestUrl\.origin !== self\.location\.origin/);
  assert.match(worker, /talqerin-static-v[0-9]+/);
  assert.ok(worker.includes("talqerin_core.wasm"));
  assert.ok(worker.includes("talqerin-studio-card.svg"));
});


test("O‘zbekiston flag knowledge layer and verified facts module are included", async () => {
  const flag = await readFile(new URL("../src/UzbekistanFlag.jsx", import.meta.url), "utf8");
  const facts = await readFile(new URL("../src/data/uzbekistanFacts.js", import.meta.url), "utf8");
  assert.match(flag, /role="dialog"/);
  assert.match(flag, /target="_blank"/);
  assert.match(facts, /https:\/\/gov\.uz\/en\/pages\/symbols/);
  assert.match(facts, /https:\/\/whc\.unesco\.org/);
});

test("the frameless Earth dock retains NASA imagery and source attribution", async () => {
  const hero = await readFile(new URL("../src/HeroScene.jsx", import.meta.url), "utf8");
  const helper = await readFile(new URL("../src/lib/nasaGibs.js", import.meta.url), "utf8");
  const docs = await readFile(new URL("../docs/EARTH-OBSERVATORY.md", import.meta.url), "utf8");
  assert.match(hero, /earth-control-dock/);
  assert.match(hero, /NASA BLUE MARBLE/);
  assert.match(hero, /NASA MODIS/);
  assert.match(hero, /buildGoogleMapsDirectionsUrl/);
  assert.doesNotMatch(hero, /earth-observatory-panel|earth-hud|earth-panel-group|ringSpecs|posterGroup|equationLines|mathField|createEarthGraticule|createEarthMarkers/);
  assert.match(helper, /MODIS_Terra_CorrectedReflectance_TrueColor/);
  assert.match(docs, /NASA's Global Imagery Browse Services/);
});


test("editorial and research routes are lazy-loaded and progressively rendered", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const editorial = await readFile(new URL("../src/IndependentSpaces.jsx", import.meta.url), "utf8");
  assert.match(app, /const MediaPage = lazy\(\(\) => import\("\.\/IndependentSpaces\.jsx"\)/);
  assert.match(app, /const ArticlesPage = lazy\(\(\) => import\("\.\/IndependentSpaces\.jsx"\)/);
  assert.match(app, /const LibraryPage = lazy\(\(\) => import\("\.\/IndependentSpaces\.jsx"\)/);
  assert.match(app, /const ProofLabPage = lazy\(\(\) => import\("\.\/ProofLabPage\.jsx"\)/);
  assert.match(editorial, /const PAGE_SIZE = 12/);
  assert.match(editorial, /function LoadMore/);
  assert.match(editorial, /CATALOG RECORDS/);
});


test("project library and pilot workspace are lazy and deferred below the fold", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const library = await readFile(new URL("../src/ProjectLibrary.jsx", import.meta.url), "utf8");
  assert.ok(app.includes('const ProjectLibrary = lazy(() => import("./ProjectLibrary.jsx"))'));
  assert.ok(app.includes('const PilotWorkspace = lazy(() => import("./PilotWorkspace.jsx"))'));
  assert.ok(app.includes("function DeferredSection"));
  assert.ok(app.includes('rootMargin: "650px 0px"'));
  assert.ok(app.includes('anchorId="projects"'));
  assert.ok(app.includes('anchorId="pilot-workspace"'));
  assert.ok(app.includes('<div id={anchorId} ref={hostRef}'));
  assert.ok(library.includes("const PAGE_SIZE = 12"));
  assert.ok(library.includes("visibleProjects = filtered.slice"));
  assert.ok(library.includes("projects-load-more"));
});

 
test("hero 3D Earth starts automatically and uses an adaptive low-power profile", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const hero = await readFile(new URL("../src/HeroScene.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/style.css", import.meta.url), "utf8");

  assert.match(app, /requestIdleCallback\(activate, \{ timeout: 1100 \}\)/);
  assert.match(app, /}, 700\);/);
  assert.ok(app.includes('const HeroScene = lazy(() => import("./HeroScene.jsx"))'));
  assert.doesNotMatch(app, /manualStart|scene-deferred-button|3D globusni yuklash/);
  assert.match(hero, /const lowPower = isMobile \|\| reducedMotion/);
  assert.match(hero, /maxFps: lowPower \? 20 : 30/);
  assert.match(hero, /pixelRatioCap: lowPower/);
  assert.match(hero, /sphereSegments: lowPower \? 48 : 72/);
  assert.match(hero, /host\.dataset\.globeScene = "minimal-earth"/);
  assert.doesNotMatch(hero, /ringSpecs|generateFibonacciShell|generateParticleField|equationLines|mathField|posterGroup/);
  assert.match(hero, /powerPreference: lowPower \? "low-power" : "high-performance"/);
  assert.match(hero, /loadHistoricalEarthTexture/);
  assert.match(hero, /canvas\.width = 1024;\s*canvas\.height = 512;/);
  assert.match(hero, /antialias: false/);
  assert.match(hero, /slow-2g/);
  assert.ok(!hero.includes("highResolutionTextureTimer"));
  assert.ok(!hero.includes("highResolutionTextureIdle"));
  assert.match(styles, /\.scene-deferred \.earth-css-fallback/);
  assert.doesNotMatch(styles, /\.scene-deferred-button/);
  assert.doesNotMatch(styles, /url\(["']https:\/\/assets\.science\.nasa\.gov/);
});

test("winter snow and external fonts do not block scrolling or first paint", async () => {
  const winter = await readFile(new URL("../src/winter.css", import.meta.url), "utf8");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

  assert.match(winter, /@keyframes talqerin-snow-drift\s*\{\s*from \{ transform: translate3d/);
  assert.doesNotMatch(winter, /background-position: 28px 420px/);
  assert.match(html, /rel="preload" href="https:\/\/fonts\.googleapis\.com\/css2/);
  assert.match(html, /media="print" onload="this\.media='all'"/);
});

test("winter control system covers specialist workspaces and catalogue routes", async () => {
  const winter = await readFile(new URL("../src/winter.css", import.meta.url), "utf8");
  for (const selector of [
    'html[data-season="winter"] .workbench-page',
    'html[data-season="winter"] .workbench-button-acid',
    'html[data-season="winter"] .pilot-workspace',
    'html[data-season="winter"] .editorial-page',
    'html[data-season="winter"] .projects-section',
    'html[data-season="winter"] .prooflab-page',
    'html[data-season="winter"] .brief-choice'
  ]) {
    assert.ok(winter.includes(selector), "Missing winter theme coverage: " + selector);
  }
  assert.match(winter, /backdrop-filter: blur\(12px\)/);
  assert.match(winter, /prefers-reduced-motion: reduce/);

  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(worker, /talqerin-static-v[0-9]+/);
});


test("the first screen explains TALQERIN and routes each primary action to its purpose", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const assistant = await readFile(new URL("../src/HomepageAssistant.jsx", import.meta.url), "utf8");
  assert.match(app, /aria-label="Shaxsiy hisobga kirish yoki yangi hisob yaratish">Kirish/);
  assert.match(app, /href="#ai-assistant"/);
  assert.match(app, /href="#brief">Loyihani boshlash/);
  assert.match(app, /href="#work">Ish namunalarini ko‘rish/);
  assert.match(app, /TALQERIN — ta’lim, yoshlar, biznes va tashkilotlar uchun web-platformalar/);
  assert.match(app, /<HomepageAssistant promptAuthOnOpen \/>/);
  assert.match(assistant, /promptAuthOnOpen = false/);
  assert.match(assistant, /setAuthOpen\(true\)/);
  assert.match(assistant, /signInWithPassword/);
  assert.match(assistant, /auth\.signUp/);
  assert.match(assistant, /resetPasswordForEmail/);
});

test("the hero globe contains no promotional card or decorative orbit artwork", async () => {
  const hero = await readFile(new URL("../src/HeroScene.jsx", import.meta.url), "utf8");
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/style.css", import.meta.url), "utf8");
  assert.doesNotMatch(hero, /talqerin-studio-card\.svg|posterGroup|posterFrame|ringSpecs|equationLines|mathField/);
  assert.doesNotMatch(app, /hero-math-network|art-label label-top|art-cross|hero-grid/);
  assert.match(styles, /\.hero-art::before, \.hero-art::after \{ content:none!important/);
  assert.match(styles, /\.earth-control-dock/);
});


test("TALQERIN Command Center route, local task console and room asset are included", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const component = await readFile(new URL("../src/CommandCenter.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/command-center.css", import.meta.url), "utf8");
  const worker = await readDist("sw.js");
  assert.ok(app.includes('const CommandCenterPage = lazy(() => import("./CommandCenter.jsx"))'));
  assert.ok(app.includes('"command-center"'));
  assert.ok(component.includes("talqerin-command-center-tasks-v1"));
  assert.ok(component.includes("SpeechRecognition"));
  assert.ok(styles.includes(".cc-orb-core"));
  assert.ok(styles.includes("@media (max-width: 700px)"));
  await access(new URL("command-center-room.svg", distUrl));
  assert.match(worker, /talqerin-static-v[0-9]+/);
  assert.ok(worker.includes("command-center-room.svg"));
});


test("Command Center has ten working module destinations and a photographic room source", async () => {
  const component = await readFile(new URL("../src/CommandCenter.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/command-center.css", import.meta.url), "utf8");
  const winter = await readFile(new URL("../src/winter.css", import.meta.url), "utf8");
  assert.ok(component.includes("const LEFT_MODULES = ["));
  assert.ok(component.includes("const RIGHT_MODULES = ["));
  assert.match(component, /10 MODUL FAOL/);
  assert.match(component, /photo-1782795799329-9afa0b801c5c/);
  assert.match(component, /PHOTO: LACHLAN WANG/);
  assert.ok(styles.includes(".cc-module-link"));
  assert.ok(styles.includes("@media (max-width: 700px)"));
  assert.match(winter, /TALQERIN Winter 2026 — one action language for the full site/);
  assert.ok(winter.includes(".brief-choice"));
  assert.ok(winter.includes(".filter-button"));
});


test("world-country boundaries are emitted for lazy globe country selection", async () => {
  const geo = JSON.parse(await readDist("geodata/world-countries-110m.json"));
  assert.ok(Array.isArray(geo.features));
  assert.ok(geo.features.length >= 150);
  assert.ok(geo.features.some((feature) => feature.properties?.iso2 === "UZ"));
  assert.deepEqual(findCountryAtCoordinate(geo, 41.31, 69.28), { name: "Uzbekistan", iso2: "UZ" });
  const worker = await readDist("sw.js");
  assert.ok(worker.includes("world-countries-110m.json"));
  assert.ok(worker.includes("talqerin-visual-atlas.webp"));
  const atlasImage = await readFile(new URL("../public/talqerin-visual-atlas.webp", import.meta.url));
  assert.equal(atlasImage.toString("ascii", 0, 4), "RIFF");
  assert.equal(atlasImage.toString("ascii", 8, 12), "WEBP");
});

test("portfolio includes two own projects and two independent global references", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  for (const marker of [
    'id: "parkent-emarket"',
    'id: "yoshlar-ishi"',
    'id: "github"',
    'id: "notion"',
    'category: "own"',
    'category: "global"',
    'GLOBAL REFERENCE / NOT A TALQERIN PROJECT',
    'data-enter="rise"',
    'data-enter="slide-left"',
    'data-enter="mask"',
    'data-enter="fade-focus"'
  ]) assert.ok(app.includes(marker), "Missing portfolio or section motion marker: " + marker);
});

test("globe routes clicks to Google Maps and resolves country names", async () => {
  const hero = await readFile(new URL("../src/HeroScene.jsx", import.meta.url), "utf8");
  const countryModule = await readFile(new URL("../src/lib/countryAtPoint.js", import.meta.url), "utf8");
  const mapsModule = await readFile(new URL("../src/lib/googleMaps.js", import.meta.url), "utf8");
  assert.ok(hero.includes("findCountryAtPoint"));
  assert.ok(hero.includes("buildGoogleMapsDirectionsUrl"));
  assert.ok(hero.includes('window.open(buildGoogleMapsDirectionsUrl(lat, lon), "_blank"'));
  assert.match(hero, /setupObservers\(\);\s*renderOnce\(\);\s*if \(!reducedMotion\) startLoop\(\);\s*\/\/ Blue Marble is the default surface[\s\S]{0,100}loadHistoricalEarthTexture\(\);/);
  assert.ok(hero.includes("loadHistoricalEarthTexture();"), "NASA Blue Marble must load automatically when the 3D renderer is ready");
  assert.ok(hero.includes("EARTH_TEXTURE_URL"), "The default globe surface must use real NASA imagery");
  assert.ok(hero.includes("NASA BLUE MARBLE / JAN 2004"));
  assert.ok(hero.includes("createImageBitmap"), "Large NASA imagery must be resized for device GPU limits");
  assert.ok(countryModule.includes("world-countries-110m.json"));
  assert.ok(mapsModule.includes("/maps/dir/"));
});


test("the main studio and deferred sections use distinct one-shot entrances", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/style.css", import.meta.url), "utf8");
  for (const marker of [
    'data-enter="hero"',
    'data-enter="soft-rise"',
    'data-enter="flip-up"',
    'data-enter="slide-left"',
    'data-enter="rise-wide"',
    'data-enter={anchorId === "projects" ? "flip-up" : "rise-wide"}'
  ]) assert.ok(app.includes(marker), "Missing section entrance: " + marker);
  assert.ok(styles.includes("@keyframes talqerin-enter-rise"));
  assert.ok(styles.includes("@keyframes talqerin-enter-mask"));
  assert.ok(styles.includes("@keyframes talqerin-enter-flip"));
  assert.ok(styles.includes("@media (prefers-reduced-motion: reduce)"));
});


test("service worker revalidates navigation HTML and uses a versioned app-shell cache", async () => {
  const worker = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.match(worker, /talqerin-static-v[0-9]+/);
  assert.ok(worker.includes('fetch(request, { cache: "no-cache" })'));
  assert.ok(worker.includes("self.skipWaiting()"));
  assert.ok(worker.includes("self.clients.claim()"));
});
