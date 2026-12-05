import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./living-world.css";

const STORY_LABELS = ["Asos / muammo","Yo‘nalish / strategiya","Tarmoq / hamkorlik","G‘oya / prototip","Natija / o‘sish"];

function randomSource(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTree(seed) {
  const random = randomSource(seed);
  const branches = [];
  const leaves = [];
  const root = new THREE.Vector3(0, -2.65, 0);
  function grow(start, direction, length, radius, depth, generation) {
    const bend = new THREE.Vector3((random() - .5) * .16, 0, (random() - .5) * .16);
    const end = start.clone().add(direction.clone().add(bend).normalize().multiplyScalar(length));
    branches.push({ start: start.clone(), end, radius: Math.max(radius, .012), generation });
    if (depth <= 0) {
      const clusterSize = 18 + Math.floor(random() * 9);
      for (let i = 0; i < clusterSize; i += 1) {
        const angle = random() * Math.PI * 2;
        const spread = .08 + random() * .28;
        leaves.push({
          position: end.clone().add(new THREE.Vector3(Math.cos(angle) * spread, (random() - .5) * spread * .8, Math.sin(angle) * spread)),
          phase: random() * Math.PI * 2,
          tilt: (random() - .5) * .8,
          scale: .58 + random() * .72,
          color: random()
        });
      }
      return;
    }
    const childCount = depth >= 4 ? 2 : 3;
    const globalUp = Math.abs(direction.y) > .92 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const side = new THREE.Vector3().crossVectors(direction, globalUp).normalize();
    const forwardSide = new THREE.Vector3().crossVectors(direction, side).normalize();
    const baseAngle = depth >= 4 ? .52 : .65;
    for (let index = 0; index < childCount; index += 1) {
      const azimuth = index * 2.399963 + random() * .34 + generation * .42;
      const spread = baseAngle + random() * .2;
      const radial = side.clone().multiplyScalar(Math.cos(azimuth)).add(forwardSide.clone().multiplyScalar(Math.sin(azimuth)));
      const nextDirection = direction.clone().multiplyScalar(Math.cos(spread))
        .add(radial.multiplyScalar(Math.sin(spread)))
        .add(new THREE.Vector3((random() - .5) * .1, .05 + random() * .1, (random() - .5) * .1))
        .normalize();
      grow(end, nextDirection, length * (.69 + random() * .035), radius * .68, depth - 1, generation + 1);
    }
  }
  grow(root, new THREE.Vector3(.015, 1, 0), 2.05, .16, 5, 0);
  return { branches, leaves };
}

function createTreeEngine(canvas, seed, onBranchSelect) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.1 : 1.45));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07100a, 10, 18);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 40);
  camera.position.set(0, .35, 10.8);
  camera.lookAt(0, -.15, 0);

  scene.add(new THREE.HemisphereLight(0xbce8c0, 0x1b2518, 1.7));
  const keyLight = new THREE.DirectionalLight(0xe2f6cb, 2.25);
  keyLight.position.set(-4.5, 6, 5);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x8ccf91, 13, 16, 2);
  rimLight.position.set(3, 1.4, -3);
  scene.add(rimLight);
  const warmLight = new THREE.PointLight(0xd4ff76, 5.5, 10, 2);
  warmLight.position.set(-3, -1.4, 2.5);
  scene.add(warmLight);

  const world = new THREE.Group();
  world.position.y = .13;
  scene.add(world);
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(2.82, .008, 5, 150),
    new THREE.MeshBasicMaterial({ color: 0x8eae75, transparent: true, opacity: .23 })
  );
  halo.rotation.x = 1.25;
  halo.position.y = -.28;
  world.add(halo);

  const { branches, leaves } = buildTree(seed);
  const branchGeometry = new THREE.CylinderGeometry(.48, 1, 1, 7, 1, false);
  const branchMaterial = new THREE.MeshStandardMaterial({ color: 0x66533c, roughness: .91, metalness: .02 });
  const branchMesh = new THREE.InstancedMesh(branchGeometry, branchMaterial, branches.length);
  branchMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const helper = new THREE.Object3D();
  const axis = new THREE.Vector3(0, 1, 0);
  const scratchColor = new THREE.Color();

  branches.forEach((branch, index) => {
    const delta = branch.end.clone().sub(branch.start);
    const length = delta.length();
    helper.position.copy(branch.start).add(branch.end).multiplyScalar(.5);
    helper.quaternion.setFromUnitVectors(axis, delta.normalize());
    helper.scale.set(branch.radius, length, branch.radius);
    helper.updateMatrix();
    branchMesh.setMatrixAt(index, helper.matrix);
    const shade = Math.min(.34, branch.generation * .045);
    scratchColor.setRGB(.34 + shade, .27 + shade * .65, .17 + shade * .45);
    branchMesh.setColorAt(index, scratchColor);
  });
  branchMesh.instanceMatrix.needsUpdate = true;
  if (branchMesh.instanceColor) branchMesh.instanceColor.needsUpdate = true;
  world.add(branchMesh);

  const leafGeometry = new THREE.IcosahedronGeometry(.085, 0);
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x91bd69, roughness: .8, metalness: 0 });
  const leafMesh = new THREE.InstancedMesh(leafGeometry, leafMaterial, leaves.length);
  leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const leafBase = [];
  leaves.forEach((leaf, index) => {
    helper.position.copy(leaf.position);
    helper.rotation.set(leaf.tilt, leaf.phase, leaf.tilt * .45);
    helper.scale.set(1.22 * leaf.scale, .34 * leaf.scale, .76 * leaf.scale);
    helper.updateMatrix();
    leafMesh.setMatrixAt(index, helper.matrix);
    scratchColor.setHSL(.24 + leaf.color * .085, .36 + leaf.color * .16, .37 + leaf.color * .19);
    leafMesh.setColorAt(index, scratchColor);
    leafBase.push({ position: leaf.position.clone(), phase: leaf.phase, tilt: leaf.tilt, scale: leaf.scale });
  });
  leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  world.add(leafMesh);

  const pollenPositions = new Float32Array(105 * 3);
  for (let index = 0; index < 105; index += 1) {
    const angle = randomSource(seed + index * 61)() * Math.PI * 2;
    const radius = 1.9 + randomSource(seed + index * 23)() * 1.9;
    pollenPositions[index * 3] = Math.cos(angle) * radius;
    pollenPositions[index * 3 + 1] = (randomSource(seed + index * 13)() - .5) * 5.4;
    pollenPositions[index * 3 + 2] = (randomSource(seed + index * 7)() - .5) * 1.8;
  }
  const pollenGeometry = new THREE.BufferGeometry();
  pollenGeometry.setAttribute("position", new THREE.BufferAttribute(pollenPositions, 3));
  const pollen = new THREE.Points(pollenGeometry, new THREE.PointsMaterial({
    color: 0xd5f3ac, size: .025, transparent: true, opacity: .7, sizeAttenuation: true
  }));
  world.add(pollen);

  let growth = 100;
  let wind = .42;
  let visible = false;
  let disposed = false;
  let frame = 0;
  let raf = 0;
  let lastLeafUpdate = 0;
  let lastRenderTime = 0;
  let pointerDown = null;
  let targetTilt = 0;
  let targetRotation = 0;
  let zoom = 10.8;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function applyGrowth() {
    branchMesh.count = Math.max(1, Math.floor(branches.length * growth / 100));
    leafMesh.count = Math.floor(leaves.length * growth / 100);
    branchMesh.instanceMatrix.needsUpdate = true;
    leafMesh.instanceMatrix.needsUpdate = true;
  }
  function drawOnce() {
    if (!disposed) renderer.render(scene, camera);
  }
  function animate(timestamp = 0) {
    if (disposed || !visible || document.visibilityState === "hidden") { raf = 0; return; }
    raf = window.requestAnimationFrame(animate);
    if (timestamp - lastRenderTime < 1000 / 30) return;
    lastRenderTime = timestamp;
    const time = clock.getElapsedTime();
    frame += 1;
    world.rotation.y += (targetRotation - world.rotation.y) * .035;
    world.rotation.x += (targetTilt - world.rotation.x) * .035;
    world.rotation.z = Math.sin(time * .42) * wind * .012;
    halo.rotation.z = time * .035 * wind;
    pollen.rotation.y = time * .025 * wind;
    if (!reducedMotion && frame % 2 === 0 && time - lastLeafUpdate > .026) {
      lastLeafUpdate = time;
      for (let index = 0; index < leafMesh.count; index += 1) {
        const base = leafBase[index];
        const sway = Math.sin(time * 1.8 + base.phase) * wind * .036;
        helper.position.set(
          base.position.x + sway,
          base.position.y + Math.cos(time * 1.5 + base.phase) * wind * .018,
          base.position.z + Math.sin(time * 1.3 + base.phase) * wind * .025
        );
        helper.rotation.set(
          base.tilt + Math.sin(time * 1.3 + base.phase) * wind * .12,
          base.phase + Math.cos(time * 1.7 + base.phase) * wind * .22,
          base.tilt * .45
        );
        helper.scale.set(1.22 * base.scale, .34 * base.scale, .76 * base.scale);
        helper.updateMatrix();
        leafMesh.setMatrixAt(index, helper.matrix);
      }
      leafMesh.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  function start() {
    if (disposed || raf || !visible || reducedMotion || document.visibilityState === "hidden") { drawOnce(); return; }
    raf = window.requestAnimationFrame(animate);
  }
  function onPointerDown(event) {
    pointerDown = { x: event.clientX, y: event.clientY, rotation: world.rotation.y, tilt: world.rotation.x };
    canvas.setPointerCapture?.(event.pointerId);
  }
  function onPointerMove(event) {
    const bounds = canvas.getBoundingClientRect();
    if (pointerDown) {
      targetRotation = pointerDown.rotation + (event.clientX - pointerDown.x) * .006;
      targetTilt = THREE.MathUtils.clamp(pointerDown.tilt + (event.clientY - pointerDown.y) * .002, -.2, .2);
    } else {
      targetRotation = (event.clientX / Math.max(bounds.width, 1) - .5) * .12;
      targetTilt = (event.clientY / Math.max(bounds.height, 1) - .5) * .05;
    }
  }
  function onPointerUp(event) {
    if (!pointerDown) return;
    const distance = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    if (distance < 7) {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(branchMesh, false)[0];
      if (hit?.instanceId !== undefined) {
        const branch = branches[hit.instanceId];
        onBranchSelect?.(STORY_LABELS[Math.min(branch.generation, STORY_LABELS.length - 1)]);
      }
    }
    pointerDown = null;
  }
  function onWheel(event) {
    event.preventDefault();
    zoom = THREE.MathUtils.clamp(zoom + event.deltaY * .004, 7.4, 13.2);
    camera.position.z = zoom;
    camera.updateProjectionMatrix();
    drawOnce();
  }
  function onResize() {
    const bounds = canvas.parentElement.getBoundingClientRect();
    renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height), false);
    camera.aspect = Math.max(1, bounds.width) / Math.max(1, bounds.height);
    camera.updateProjectionMatrix();
    drawOnce();
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(canvas.parentElement);
  const intersectionObserver = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting === true;
    if (visible) start();
    else if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: .08 });
  intersectionObserver.observe(canvas);
  const onVisibility = () => {
    if (document.visibilityState === "hidden" && raf) { window.cancelAnimationFrame(raf); raf = 0; }
    else if (document.visibilityState === "visible") start();
  };
  document.addEventListener("visibilitychange", onVisibility);
  onResize();
  start();

  return {
    setGrowth(value) { growth = THREE.MathUtils.clamp(value, 12, 100); applyGrowth(); drawOnce(); },
    setWind(value) { wind = value; },
    dispose() {
      disposed = true;
      if (raf) window.cancelAnimationFrame(raf);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
      });
      renderer.dispose();
    }
  };
}

export default function AlgorithmicTree() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [seed, setSeed] = useState(17);
  const [growth, setGrowth] = useState(100);
  const [wind, setWind] = useState(.42);
  const [selectedBranch, setSelectedBranch] = useState("Daraxtga tegib, shoxlardan birini tanlang.");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    try {
      const engine = createTreeEngine(canvasRef.current, seed, setSelectedBranch);
      engineRef.current = engine;
      setError("");
      return () => { engine.dispose(); engineRef.current = null; };
    } catch (renderError) {
      console.warn("TALQERIN living tree WebGL fallback:", renderError);
      setError("3D grafik qurilma mavjud emas. Daraxtning statik vizual ko‘rinishi ko‘rsatilmoqda.");
      return undefined;
    }
  }, [seed]);
  useEffect(() => { engineRef.current?.setGrowth(growth); }, [growth, seed]);
  useEffect(() => { engineRef.current?.setWind(wind); }, [wind, seed]);

  return (
    <section className="living-tree-section section-wrap" id="algorithmic-tree" data-enter="zoom" aria-labelledby="living-tree-title">
      <div className="living-tree-heading">
        <div>
          <span className="living-tree-overline"><i /> TALQERIN / GENERATIVE ECOSYSTEM 02</span>
          <h2 id="living-tree-title">G‘oya ildiz otadi.<br /><em>Tizim o‘sadi.</em></h2>
        </div>
        <p>Tabiatdagi shoxlanish qonuniyatlaridan ilhomlangan algoritmik daraxt. Har bir tugun — qaror, har bir shox — imkoniyat, butun tizim esa o‘zaro bog‘langan yechimlar.</p>
      </div>
      <div className="living-tree-frame">
        <div className="living-tree-frame-top">
          <span>FIG. 02 / GENERATIVE TREE</span>
          <span><i /> REAL-TIME CANVAS / THREE.JS</span>
        </div>
        <div className="living-tree-stage">
          <div className="living-tree-orbit living-tree-orbit-one" aria-hidden="true" />
          <div className="living-tree-orbit living-tree-orbit-two" aria-hidden="true" />
          <div className="living-tree-fallback" aria-hidden="true">
            <svg viewBox="0 0 380 430">
              <path d="M190 400 C185 310 206 252 188 170 C179 128 190 90 190 50 M190 235 C135 195 108 150 80 105 M191 195 C246 165 277 125 300 78 M188 286 C139 275 104 244 61 211 M194 279 C249 267 289 235 325 190 M188 153 C153 125 138 96 133 63 M193 141 C222 109 229 78 229 40" />
              <g><circle cx="79" cy="104" r="30"/><circle cx="300" cy="78" r="32"/><circle cx="61" cy="211" r="26"/><circle cx="325" cy="190" r="28"/><circle cx="133" cy="63" r="28"/><circle cx="229" cy="40" r="28"/><circle cx="190" cy="95" r="32"/><circle cx="270" cy="152" r="32"/><circle cx="108" cy="165" r="32"/></g>
            </svg>
          </div>
          <canvas ref={canvasRef} className="living-tree-canvas" aria-label="Sichqoncha bilan aylantiriladigan, kattalashtiriladigan va shoxlari tanlanadigan 3D algoritmik daraxt" />
          <div className="living-tree-canvas-hint"><span>DRAG</span> aylantiring <i>·</i> <span>SCROLL</span> yaqinlashtiring <i>·</i> <span>CLICK</span> shoxni tanlang</div>
          <div className="living-tree-coordinate">41°18′ N / 69°16′ E<br />TASHKENT / UZB</div>
        </div>
        <div className="living-tree-controls">
          <div className="living-tree-growth">
            <label htmlFor="tree-growth">O‘SISH DARAJASI <strong>{growth}%</strong></label>
            <input id="tree-growth" type="range" min="12" max="100" step="1" value={growth} onChange={(event) => setGrowth(Number(event.target.value))} />
          </div>
          <div className="living-tree-wind" aria-label="Shamol tezligi">
            <span>SHAMOL</span>
            <button type="button" aria-pressed={wind === .12} onClick={() => setWind(.12)}>SOKIN</button>
            <button type="button" aria-pressed={wind === .42} onClick={() => setWind(.42)}>MAYIN</button>
            <button type="button" aria-pressed={wind === .86} onClick={() => setWind(.86)}>SHABADA</button>
          </div>
          <button className="living-tree-regenerate" type="button" onClick={() => { setSeed((value) => value + 1); setSelectedBranch("Yangi algoritmik shakl hosil qilindi."); }}>YANGI URUG‘ <span>↻</span></button>
        </div>
        <div className="living-tree-frame-bottom">
          <span>SELECTED NODE / <strong>{selectedBranch}</strong></span>
          <span>BRANCHING RULE / 2 → 3 → 3</span>
        </div>
      </div>
      {error && <p className="living-tree-fallback-note" role="status">{error}</p>}
      <div className="living-tree-footnote">
        <span>01 / MUAMMO — ILDIZ</span>
        <span>02 / TADQIQOT — SHAXOB</span>
        <span>03 / YECHIM — YANGI O‘SISH</span>
      </div>
    </section>
  );
}

const STORIES = [
  { id:"signal", number:"01", category:"DISCOVERY / SIGNAL", title:"Avval signalni topamiz.", short:"Haqiqiy muammo bilan shunchaki taxminni ajratamiz.", detail:"Ish boshlanishidan avval foydalanuvchi kimligini, nimaga qiynalayotganini va mavjud yechimlar qayerda yetishmayotganini aniqlaymiz. Intervyu, kuzatuv va ochiq ma’lumotlar bir-birini to‘ldiradi.", output:"MUAMMO XARITASI", diagram:"signal", imagePosition:"0% 0%", imageAlt:"TALQERIN tadqiqot signallari: raqamli manzara, tahlil chiziqlari va yoritilgan ma’lumot nuqtalari" },
  { id:"roots", number:"02", category:"SYSTEM / ROOTS", title:"Ildizlarni bog‘laymiz.", short:"Ma’lumot, odamlar va jarayonlar bitta tizimga ulanadi.", detail:"Yechim bitta ekran bilan tugamaydi. Ma’lumotlar oqimi, rol va ruxsatlar, tashqi xizmatlar hamda foydalanuvchi yo‘li o‘zaro ishlashi kerak. Arxitektura shu bog‘lanishlarni oldindan ko‘rsatadi.", output:"TIZIM ARXITEKTURASI", diagram:"roots", imagePosition:"100% 0%", imageAlt:"TALQERIN ildiz tarmog‘i: shoxlar va ildizlarga ulangan odamlar, ma’lumotlar va tizim tugunlari" },
  { id:"prototype", number:"03", category:"ENGINEERING / FORM", title:"G‘oyaga shakl beramiz.", short:"Prototip orqali taxminni amalda sinaymiz.", detail:"Avval kichik, tekshiriladigan versiya quriladi. Interfeys, texnik imkoniyat, foydalanish qulayligi va asosiy ssenariylar real sinovdan o‘tkazilib, keyingi rivojlantirish qarori dalil bilan qabul qilinadi.", output:"ISHLAYDIGAN PROTOTIP", diagram:"prototype", imagePosition:"0% 100%", imageAlt:"TALQERIN prototipi: shaffof texnologik maket, interaktiv panellar va yashil yoritilgan platforma" },
  { id:"impact", number:"04", category:"EVIDENCE / IMPACT", title:"Natijani o‘lchaymiz.", short:"Mahsulotning foydasi raqam va kuzatuv bilan tekshiriladi.", detail:"Ishga tushirish — yakun emas. Foydalanish, bajarilgan vazifa, xatolar va foydalanuvchi fikri kuzatiladi. Natijasi tasdiqlangan funksiyalar rivojlantiriladi, samara bermaganlari qayta ko‘rib chiqiladi.", output:"O‘LCHANADIGAN TA’SIR", diagram:"impact", imagePosition:"100% 100%", imageAlt:"TALQERIN natijasi: tog‘ yo‘li bo‘ylab bosqichma-bosqich ko‘tarilayotgan samaradorlik chizig‘i" }
];

function StoryArtwork({ type }) {
  if (type === "signal") return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Signal va ma’lumot tahlilining original vektor illyustratsiyasi">
      <defs><radialGradient id="signalGlow"><stop stopColor="#d4ff4d" stopOpacity=".2"/><stop offset="1" stopColor="#d4ff4d" stopOpacity="0"/></radialGradient></defs>
      <circle cx="260" cy="145" r="122" fill="url(#signalGlow)"/>
      <g className="atlas-grid-lines"><path d="M38 52H482M38 104H482M38 156H482M38 208H482M90 24V265M174 24V265M260 24V265M346 24V265M430 24V265"/></g>
      <circle className="atlas-orbit" cx="260" cy="145" r="90"/><circle className="atlas-orbit atlas-orbit-dash" cx="260" cy="145" r="126"/>
      <path className="atlas-signal-line" d="M45 162 L95 162 L119 143 L140 181 L166 91 L193 215 L218 147 L246 147 L271 126 L293 162 L320 162 L346 115 L369 189 L392 148 L416 148 L439 132 L475 132"/>
      <circle className="atlas-signal-point" cx="166" cy="91" r="5"/><circle className="atlas-signal-point" cx="193" cy="215" r="5"/><circle className="atlas-signal-point" cx="346" cy="115" r="5"/>
      <text x="42" y="285">RAW SIGNAL</text><text x="410" y="285">INSIGHT</text>
    </svg>
  );
  if (type === "roots") return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Ma’lumotlar va jarayonlar tarmog‘ining original vektor illyustratsiyasi">
      <g className="atlas-grid-lines"><path d="M30 60H490M30 120H490M30 180H490M30 240H490"/></g>
      <g className="atlas-root-lines"><path d="M260 40V104 M260 104L126 160 M260 104L388 160 M126 160L72 236 M126 160L183 236 M388 160L337 236 M388 160L455 236 M260 104V215 M260 215L230 260 M260 215L290 260"/></g>
      <g className="atlas-root-nodes"><circle cx="260" cy="40" r="9"/><circle cx="260" cy="104" r="13"/><circle cx="126" cy="160" r="10"/><circle cx="388" cy="160" r="10"/><circle cx="72" cy="236" r="7"/><circle cx="183" cy="236" r="7"/><circle cx="337" cy="236" r="7"/><circle cx="455" cy="236" r="7"/><circle cx="260" cy="215" r="10"/><circle cx="230" cy="260" r="6"/><circle cx="290" cy="260" r="6"/></g>
      <text x="281" y="43">CORE</text><text x="35" y="282">DATA</text><text x="413" y="282">PEOPLE</text>
    </svg>
  );
  if (type === "prototype") return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Prototip va mahsulot qatlamlarining original vektor illyustratsiyasi">
      <g className="atlas-grid-lines"><path d="M38 251H482M38 202H482M38 153H482M38 104H482"/></g>
      <g className="atlas-stack"><path d="M260 35L411 111L260 188L109 111Z"/><path d="M109 111V147L260 224L411 147V111"/><path d="M109 147V184L260 260L411 184V147"/><path d="M260 35V188 M260 188V224 M260 224V260"/></g>
      <path className="atlas-stack-highlight" d="M260 35L411 111L260 188L109 111Z"/>
      <g className="atlas-stack-points"><circle cx="260" cy="35" r="5"/><circle cx="411" cy="111" r="5"/><circle cx="260" cy="188" r="5"/><circle cx="109" cy="111" r="5"/></g>
      <text x="28" y="285">IDEA</text><text x="222" y="285">PROTOTYPE</text><text x="431" y="285">PRODUCT</text>
    </svg>
  );
  return (
    <svg viewBox="0 0 520 300" role="img" aria-label="Natija va ta’sirni o‘lchashning original vektor illyustratsiyasi">
      <g className="atlas-grid-lines"><path d="M45 56H480M45 110H480M45 164H480M45 218H480"/></g>
      <path className="atlas-impact-area" d="M45 220C94 218 97 190 139 193S190 153 225 163S283 129 315 135S368 83 406 99S444 48 480 38V250H45Z"/>
      <path className="atlas-impact-line" d="M45 220C94 218 97 190 139 193S190 153 225 163S283 129 315 135S368 83 406 99S444 48 480 38"/>
      <g className="atlas-impact-points"><circle cx="139" cy="193" r="5"/><circle cx="225" cy="163" r="5"/><circle cx="315" cy="135" r="5"/><circle cx="406" cy="99" r="5"/><circle cx="480" cy="38" r="6"/></g>
      <text x="45" y="282">OBSERVE</text><text x="398" y="282">IMPACT ↗</text>
    </svg>
  );
}

export function LivingAtlas() {
  const [activeId, setActiveId] = useState("signal");
  const active = STORIES.find((story) => story.id === activeId) || STORIES[0];
  return (
    <section className="living-atlas-section section-wrap" id="living-atlas" data-enter="mask" aria-labelledby="living-atlas-title">
      <div className="living-atlas-heading">
        <div>
          <span className="living-tree-overline"><i /> VISUAL NOTES / 04 SYSTEM PRINCIPLES</span>
          <h2 id="living-atlas-title">Ko‘rinmas jarayonlar.<br /><em>Ko‘rinadigan natija.</em></h2>
        </div>
        <p>TALQERIN yondashuvining to‘rt bosqichi — rasmiy bezak emas, amaliy ish jarayonining vizual xaritasi. Har bir bo‘limni tanlab, izohini ko‘ring.</p>
      </div>
      <div className="living-atlas-grid">
        <div className="living-atlas-card-list" role="tablist" aria-label="TALQERIN jarayonlari">
          {STORIES.map((story) => (
            <button className={"living-atlas-card " + (activeId === story.id ? "is-active" : "")}
              type="button" role="tab" aria-selected={activeId === story.id} aria-controls="living-atlas-detail"
              key={story.id} data-story-id={story.id} onClick={() => setActiveId(story.id)}>
              <span className="living-atlas-card-number">{story.number} / {story.category}</span>
              <strong>{story.title}</strong><small>{story.short}</small><span className="living-atlas-card-arrow">↗</span>
            </button>
          ))}
        </div>
        <div className="living-atlas-detail" id="living-atlas-detail" role="tabpanel" aria-live="polite">
          <div className="living-atlas-art-wrap">
            <div
              className="living-atlas-image"
              role="img"
              aria-label={active.imageAlt}
              style={{
                backgroundImage: `url("${import.meta.env.BASE_URL}talqerin-visual-atlas.webp")`,
                backgroundPosition: active.imagePosition
              }}
            />
            <StoryArtwork type={active.diagram}/>
            <span className="living-atlas-art-index">FIG. {active.number} / {active.output}</span>
          </div>
          <div className="living-atlas-detail-copy">
            <span className="living-tree-overline">{active.category}</span>
            <h3>{active.title}</h3><p>{active.detail}</p>
            <span className="living-atlas-output"><i/> {active.output}</span>
          </div>
        </div>
      </div>
      <div className="living-atlas-foot"><span>ORIGINAL VECTOR DIAGRAMS / TALQERIN</span><span>DISCOVERY → SYSTEM → PROTOTYPE → EVIDENCE</span></div>
    </section>
  );
}
