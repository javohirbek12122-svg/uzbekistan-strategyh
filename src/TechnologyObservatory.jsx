import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  chipManufacturingDisclaimer,
  chipManufacturingStages,
  chipGlossary
} from "./data/chipManufacturing.js";
import "./chip-observatory.css";

const views = [
  { id: "assembly", label: "3D yig‘ma", marker: "01" },
  { id: "wafer", label: "Wafer xaritasi", marker: "02" },
  { id: "cross", label: "Qatlam kesimi", marker: "03" }
];

function ChipScene({ stageIndex, viewMode, paused }) {
  const hostRef = useRef(null);
  const sceneApiRef = useRef(null);
  const viewModeRef = useRef(viewMode);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    if (failed) return undefined;
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    let frameId = 0;
    let resizeObserver;
    let active = true;
    let inView = !("IntersectionObserver" in window);
    let reducedMotion = false;

    const materialPool = [];
    const geometryPool = [];
    const makeMaterial = (options) => {
      const material = new THREE.MeshStandardMaterial(options);
      materialPool.push(material);
      return material;
    };
    const makeGeometry = (...args) => {
      const geometry = new THREE.BoxGeometry(...args);
      geometryPool.push(geometry);
      return geometry;
    };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
        stencil: false,
        depth: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "chip-scene-canvas";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
      camera.position.set(3.9, 2.85, 4.5);
      camera.lookAt(0, 0, 0);

      scene.add(new THREE.AmbientLight(0xa9c9c7, 1.15));
      const keyLight = new THREE.DirectionalLight(0xe4f7d0, 3.1);
      keyLight.position.set(3.5, 5.5, 4);
      scene.add(keyLight);
      const rimLight = new THREE.PointLight(0x72e6dc, 48, 10, 2);
      rimLight.position.set(-3, 1.8, -2);
      scene.add(rimLight);
      const warmLight = new THREE.PointLight(0xd7f76a, 23, 8, 2);
      warmLight.position.set(2, 1.3, 3);
      scene.add(warmLight);

      const assembly = new THREE.Group();
      scene.add(assembly);
      const waferGroup = new THREE.Group();
      assembly.add(waferGroup);

      const waferMaterial = makeMaterial({
        color: 0x416b78,
        metalness: 0.82,
        roughness: 0.3,
        emissive: 0x0b2732,
        emissiveIntensity: 0.52
      });
      const wafer = new THREE.Mesh(
        new THREE.CylinderGeometry(2.32, 2.32, 0.12, 128),
        waferMaterial
      );
      wafer.geometry && geometryPool.push(wafer.geometry);
      wafer.position.y = -0.12;
      waferGroup.add(wafer);

      const edgeMaterial = makeMaterial({
        color: 0x91d8d5,
        metalness: 0.75,
        roughness: 0.25,
        emissive: 0x17616a,
        emissiveIntensity: 0.55
      });
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(2.31, 0.018, 8, 144),
        edgeMaterial
      );
      geometryPool.push(rim.geometry);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.045;
      waferGroup.add(rim);

      const dieMaterial = makeMaterial({
        color: 0x274b56,
        metalness: 0.58,
        roughness: 0.38,
        emissive: 0x081e28,
        emissiveIntensity: 0.36
      });
      const dieEdgeMaterial = makeMaterial({
        color: 0x81c8c2,
        metalness: 0.65,
        roughness: 0.24,
        emissive: 0x24645d,
        emissiveIntensity: 0.48
      });
      const dieGeometry = makeGeometry(0.285, 0.025, 0.285);
      for (let row = -5; row <= 5; row += 1) {
        for (let column = -5; column <= 5; column += 1) {
          const x = column * 0.365;
          const z = row * 0.365;
          if (Math.hypot(x, z) > 2.02) continue;
          const die = new THREE.Mesh(
            dieGeometry,
            (row + column) % 4 === 0 ? dieEdgeMaterial : dieMaterial
          );
          die.position.set(x, -0.035, z);
          waferGroup.add(die);
        }
      }

      const centreDie = new THREE.Group();
      waferGroup.add(centreDie);
      const substrateMaterial = makeMaterial({
        color: 0x305b65,
        metalness: 0.7,
        roughness: 0.27,
        emissive: 0x0b2732,
        emissiveIntensity: 0.55
      });
      const substrate = new THREE.Mesh(makeGeometry(1.05, 0.14, 1.05), substrateMaterial);
      substrate.position.y = 0.105;
      centreDie.add(substrate);

      const siliconMaterial = makeMaterial({
        color: 0x80b5aa,
        metalness: 0.45,
        roughness: 0.32,
        emissive: 0x1c4c43,
        emissiveIntensity: 0.58
      });
      const silicon = new THREE.Mesh(makeGeometry(0.91, 0.045, 0.91), siliconMaterial);
      silicon.position.y = 0.2;
      centreDie.add(silicon);

      const layerMaterials = [
        makeMaterial({ color: 0x9ad6c4, metalness: 0.32, roughness: 0.32, emissive: 0x174d42, emissiveIntensity: 0.42 }),
        makeMaterial({ color: 0xd7f76a, metalness: 0.76, roughness: 0.28, emissive: 0x536624, emissiveIntensity: 0.48 }),
        makeMaterial({ color: 0x6ac4d4, metalness: 0.72, roughness: 0.25, emissive: 0x15505c, emissiveIntensity: 0.62 }),
        makeMaterial({ color: 0x8fa7bb, metalness: 0.78, roughness: 0.22, emissive: 0x253d5a, emissiveIntensity: 0.48 })
      ];
      for (let index = 0; index < 4; index += 1) {
        const line = new THREE.Mesh(
          makeGeometry(0.78 - index * 0.08, 0.014, 0.035),
          layerMaterials[index]
        );
        line.position.set(0, 0.24 + index * 0.019, (index - 1.5) * 0.17);
        centreDie.add(line);
        const crossLine = new THREE.Mesh(
          makeGeometry(0.035, 0.014, 0.7 - index * 0.06),
          layerMaterials[(index + 1) % layerMaterials.length]
        );
        crossLine.position.set((index - 1.5) * 0.17, 0.245 + index * 0.019, 0);
        centreDie.add(crossLine);
      }

      const selectionMaterial = makeMaterial({
        color: 0xd7f76a,
        metalness: 0.25,
        roughness: 0.2,
        emissive: 0x8eaf34,
        emissiveIntensity: 1.35,
        wireframe: true,
        transparent: true,
        opacity: 0.88
      });
      const selectionFrame = new THREE.Mesh(makeGeometry(1.16, 0.012, 1.16), selectionMaterial);
      selectionFrame.position.y = 0.29;
      centreDie.add(selectionFrame);

      const scanMaterial = makeMaterial({
        color: 0x8ce8e1,
        metalness: 0.15,
        roughness: 0.16,
        emissive: 0x58dcd1,
        emissiveIntensity: 2.2,
        transparent: true,
        opacity: 0.58
      });
      const scanLine = new THREE.Mesh(makeGeometry(3.6, 0.012, 0.045), scanMaterial);
      scanLine.position.set(-2.5, 0.018, 0);
      waferGroup.add(scanLine);

      const crossGroup = new THREE.Group();
      scene.add(crossGroup);
      const crossLayers = [
        { name: "Kremniy substrat", color: 0x447887, height: 0.26, width: 1.95 },
        { name: "Izolyator", color: 0x83bdb1, height: 0.12, width: 1.82 },
        { name: "Tranzistor hududi", color: 0xd7f76a, height: 0.2, width: 1.66 },
        { name: "Kontaktlar", color: 0xb1d5d0, height: 0.13, width: 1.62 },
        { name: "Dielektrik", color: 0x3d8d9a, height: 0.14, width: 1.7 },
        { name: "Metall yo‘llar", color: 0xd8bd82, height: 0.16, width: 1.78 },
        { name: "Himoya qatlami", color: 0x9ab9ce, height: 0.11, width: 1.86 }
      ];
      const crossMeshes = [];
      let layerY = -0.58;
      crossLayers.forEach((layer, index) => {
        const material = makeMaterial({
          color: layer.color,
          metalness: index === 5 ? 0.86 : 0.42,
          roughness: index === 5 ? 0.2 : 0.34,
          emissive: layer.color,
          emissiveIntensity: 0.14
        });
        const mesh = new THREE.Mesh(
          makeGeometry(layer.width, layer.height, 0.9),
          material
        );
        mesh.position.y = layerY + layer.height / 2;
        mesh.position.x = index % 2 === 0 ? -0.04 : 0.04;
        mesh.position.z = 0;
        crossGroup.add(mesh);
        crossMeshes.push(mesh);
        layerY += layer.height + 0.055;

        if (index === 2 || index === 4 || index === 5) {
          const trace = new THREE.Mesh(
            makeGeometry(layer.width * 0.7, 0.025, 0.035),
            makeMaterial({
              color: 0xf0d69a,
              metalness: 0.92,
              roughness: 0.18,
              emissive: 0x8c7134,
              emissiveIntensity: 0.52
            })
          );
          trace.position.set(0, mesh.position.y + layer.height / 2 + 0.018, 0.08);
          crossGroup.add(trace);
        }
      });

      const support = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.08, 1.02),
        makeMaterial({ color: 0x152e36, metalness: 0.75, roughness: 0.3 })
      );
      geometryPool.push(support.geometry);
      support.position.y = -0.76;
      crossGroup.add(support);

      const grid = new THREE.GridHelper(8, 24, 0x32616a, 0x19353d);
      grid.position.y = -0.86;
      grid.material.transparent = true;
      grid.material.opacity = 0.24;
      const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
      materialPool.push(...gridMaterials);
      scene.add(grid);

      crossGroup.visible = false;
      const resize = () => {
        const width = Math.max(1, host.clientWidth);
        const height = Math.max(1, host.clientHeight);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      reducedMotion = motionQuery.matches;

      const stopAnimation = () => {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
      };
      const renderOnce = () => {
        if (active && inView && !document.hidden) renderer.render(scene, camera);
      };
      const animate = () => {
        frameId = 0;
        if (!active || !inView || document.hidden || sceneApiRef.current?.paused) return;
        if (reducedMotion || sceneApiRef.current?.viewMode === "cross") {
          renderer.render(scene, camera);
          return;
        }
        waferGroup.rotation.y += 0.0008;
        scanLine.position.x = Math.sin(performance.now() * 0.00042) * 1.4;
        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(animate);
      };
      const updateAnimation = () => {
        const shouldAnimate = active && inView && !document.hidden &&
          !sceneApiRef.current?.paused && !reducedMotion && sceneApiRef.current?.viewMode !== "cross";
        host.dataset.animationState = shouldAnimate ? "running" : "paused";
        if (shouldAnimate) {
          if (!frameId) frameId = window.requestAnimationFrame(animate);
        } else {
          stopAnimation();
          renderOnce();
        }
      };
      const onMotionChange = (event) => {
        reducedMotion = event.matches;
        updateAnimation();
      };
      const onDocumentVisibilityChange = () => updateAnimation();
      motionQuery.addEventListener?.("change", onMotionChange);
      document.addEventListener("visibilitychange", onDocumentVisibilityChange);

      const visibilityObserver = "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          updateAnimation();
        }, { rootMargin: "180px" })
        : null;
      visibilityObserver?.observe(host);

      const onContextLost = (event) => {
        event.preventDefault();
        if (active) setFailed(true);
      };
      renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);

      let drag = null;
      const onPointerDown = (event) => {
        if (viewModeRef.current === "cross") return;
        drag = { x: event.clientX, y: event.clientY };
        host.setPointerCapture?.(event.pointerId);
      };
      const onPointerMove = (event) => {
        if (!drag || viewModeRef.current === "cross") return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        waferGroup.rotation.y += dx * 0.006;
        waferGroup.rotation.x = THREE.MathUtils.clamp(waferGroup.rotation.x + dy * 0.003, -0.42, 0.42);
        drag = { x: event.clientX, y: event.clientY };
        if (reducedMotion) renderer.render(scene, camera);
      };
      const onPointerUp = () => { drag = null; };
      const onKeyDown = (event) => {
        if (viewModeRef.current === "cross") return;
        const rotation = waferGroup.rotation;
        const increment = 0.12;
        if (event.key === "ArrowLeft") rotation.y -= increment;
        else if (event.key === "ArrowRight") rotation.y += increment;
        else if (event.key === "ArrowUp") {
          rotation.x = THREE.MathUtils.clamp(rotation.x - increment, -0.42, 0.42);
        } else if (event.key === "ArrowDown") {
          rotation.x = THREE.MathUtils.clamp(rotation.x + increment, -0.42, 0.42);
        } else if (event.key === "Home") {
          rotation.set(0, 0, 0);
        } else {
          return;
        }
        event.preventDefault();
        host.dataset.lastKeyboardControl = event.key;
        renderer.render(scene, camera);
      };
      host.addEventListener("pointerdown", onPointerDown);
      host.addEventListener("pointermove", onPointerMove);
      host.addEventListener("pointerup", onPointerUp);
      host.addEventListener("pointercancel", onPointerUp);
      host.addEventListener("keydown", onKeyDown);

      sceneApiRef.current = {
        scene,
        camera,
        renderer,
        waferGroup,
        crossGroup,
        scanLine,
        selectionMaterial,
        crossMeshes,
        motionQuery,
        onMotionChange,
        visibilityObserver,
        onContextLost,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onKeyDown,
        onDocumentVisibilityChange,
        updateAnimation,
        host,
        viewMode: viewModeRef.current,
        paused
      };
      updateAnimation();
    } catch (error) {
      console.warn("TALQERIN chip model is unavailable; showing a static fallback.", error);
      setFailed(true);
    }

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      const api = sceneApiRef.current;
      if (api) {
        api.motionQuery.removeEventListener?.("change", api.onMotionChange);
        document.removeEventListener("visibilitychange", api.onDocumentVisibilityChange);
        api.visibilityObserver?.disconnect();
        api.renderer.domElement.removeEventListener("webglcontextlost", api.onContextLost);
        api.host.removeEventListener("pointerdown", api.onPointerDown);
        api.host.removeEventListener("pointermove", api.onPointerMove);
        api.host.removeEventListener("pointerup", api.onPointerUp);
        api.host.removeEventListener("pointercancel", api.onPointerUp);
        api.host.removeEventListener("keydown", api.onKeyDown);
        api.scene.traverse((object) => {
          if (object.geometry && !geometryPool.includes(object.geometry)) object.geometry.dispose();
        });
      }
      geometryPool.forEach((geometry) => geometry.dispose());
      materialPool.forEach((material) => material.dispose());
      renderer?.dispose();
      renderer?.forceContextLoss?.();
      if (renderer?.domElement?.parentNode === host) host.removeChild(renderer.domElement);
      sceneApiRef.current = null;
    };
  }, [failed]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.paused = paused;
    api.updateAnimation();
  }, [paused]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;

    api.viewMode = viewMode;
    api.waferGroup.visible = viewMode !== "cross";
    api.crossGroup.visible = viewMode === "cross";
    if (viewMode === "wafer") {
      api.camera.position.set(0, 5.6, 0.001);
      api.camera.up.set(0, 0, -1);
    } else if (viewMode === "cross") {
      api.camera.position.set(3.6, 2.4, 4.2);
      api.camera.up.set(0, 1, 0);
    } else {
      api.camera.position.set(3.9, 2.85, 4.5);
      api.camera.up.set(0, 1, 0);
    }
    api.camera.lookAt(0, 0, 0);
    api.camera.updateProjectionMatrix();

    const phaseColors = [0x79c8c1, 0x8fd6c2, 0x9ccfbc, 0xd7f76a, 0x7ce1d5, 0x8ce8e1];
    api.selectionMaterial.color.setHex(phaseColors[Math.min(phaseColors.length - 1, Math.floor(stageIndex / 2))]);
    api.selectionMaterial.emissive.copy(api.selectionMaterial.color);
    api.scanLine.visible = stageIndex >= 4 && stageIndex <= 9 && viewMode !== "cross";
    api.renderer.render(api.scene, api.camera);
    api.updateAnimation();
  }, [stageIndex, viewMode]);

  const currentStep = chipManufacturingStages[stageIndex];

  return (
    <div className={"chip-scene-frame" + (failed ? " is-fallback" : "")}>
      {failed ? (
        <div className={"chip-scene-fallback view-" + viewMode} role="img" aria-label="Mikrochipning uch o‘lchamli sxematik modeli">
          <div className="fallback-wafer"><div className="fallback-wafer-core"><span /><span /><span /><span /></div></div>
          <div className="fallback-orbit orbit-one" /><div className="fallback-orbit orbit-two" />
          <span className="fallback-chip-caption">SILICON / DIE / INTERCONNECT</span>
        </div>
      ) : (
        <div
          ref={hostRef}
          className="chip-scene-host"
          role="group"
          tabIndex={0}
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
          aria-label={"Mikrochip 3D modeli. " + currentStep.title + ". " + views.find((view) => view.id === viewMode)?.label + ". Strelka tugmalari bilan aylantiring, Home bilan tiklang."}
        />
      )}
      <div className="chip-scene-readout" aria-hidden="true">
        <span>FIG. 0{stageIndex + 1} / SEMICONDUCTOR MODEL</span>
        <strong>{currentStep.phase}</strong>
      </div>
    </div>
  );
}

export default function TechnologyObservatory() {
  const [stageIndex, setStageIndex] = useState(0);
  const [viewMode, setViewMode] = useState("assembly");
  const [dialogOpen, setDialogOpen] = useState(false);
  const dialogRef = useRef(null);
  const activeStage = chipManufacturingStages[stageIndex];
  const stageCount = chipManufacturingStages.length;
  const progress = ((stageIndex + 1) / stageCount) * 100;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) dialog.showModal();
    if (!dialogOpen && dialog.open) dialog.close();
  }, [dialogOpen]);

  const selectStage = (nextIndex) => {
    setStageIndex(Math.max(0, Math.min(stageCount - 1, nextIndex)));
  };

  return (
    <section className="chip-observatory section-wrap" data-testid="chip-observatory" aria-labelledby="chip-observatory-title">
      <div className="chip-observatory-grid" aria-hidden="true" />
      <div className="chip-observatory-topline">
        <span className="chip-eyebrow"><i /> TALQERIN LAB / TECHNOLOGY OBSERVATORY</span>
        <span className="chip-figure-id">FIG. 003 — SEMICONDUCTOR FABRICATION</span>
      </div>

      <div className="chip-observatory-heading">
        <div>
          <span className="chip-section-index">TALQERIN LAB / 01 · MICROCHIP JOURNEY</span>
          <h2 id="chip-observatory-title">Mikrochip<br /><em>qanday yaratiladi?</em></h2>
        </div>
        <p>Ko‘zga ko‘rinmaydigan milliardlab tranzistorlar qanday qilib kremniy plastinada paydo bo‘lishini uch o‘lchamda ko‘ring. Modelni aylantiring, qatlamlarni ajrating va ishlab chiqarish zanjirini bosqichma-bosqich kuzating.</p>
      </div>

      <div className="chip-observatory-main">
        <div className="chip-observatory-copy">
          <div className="chip-current-step">
            <span className="chip-current-overline">HOZIRGI BOSQICH / {activeStage.number} OF 12</span>
            <strong>{activeStage.title}</strong>
            <p>{activeStage.summary}</p>
          </div>
          <div className="chip-view-switcher" role="group" aria-label="Mikrochip modelini ko‘rish usuli">
            {views.map((view) => (
              <button type="button" key={view.id} aria-pressed={viewMode === view.id} onClick={() => setViewMode(view.id)}>
                <span>{view.marker}</span>{view.label}
              </button>
            ))}
          </div>
          <div className="chip-observatory-stats">
            <div><strong>12</strong><span>yirik bosqich</span></div>
            <div><strong>3D</strong><span>interaktiv model</span></div>
            <div><strong>360°</strong><span>aylantirib ko‘rish</span></div>
          </div>
          <button type="button" className="chip-observatory-cta" onClick={() => setDialogOpen(true)}>
            Ishlab chiqarish jarayonini kuzatish <span>↗</span>
          </button>
          <span className="chip-interaction-note">Tartibni tanlang · modelni aylantiring · qatlamlarni oching</span>
        </div>

        <div className="chip-observatory-visual">
          <div className="chip-visual-toolbar">
            <span>LIVE SCHEMATIC / SILICON WAFER / 3D MODEL</span>
            <span className="chip-live-indicator">MODEL ACTIVE</span>
          </div>
          <ChipScene stageIndex={stageIndex} viewMode={viewMode} paused={dialogOpen} />
          <div className="chip-visual-footer">
            <span>SEMICONDUCTOR / EDUCATIONAL MODEL</span>
            <span>{activeStage.number} — {activeStage.phase}</span>
          </div>
        </div>
      </div>

      <div className="chip-observatory-bottom">
        <span>FROM SILICON TO SYSTEM</span>
        <p>{chipManufacturingDisclaimer}</p>
        <button type="button" onClick={() => setDialogOpen(true)}>12 bosqichni ochish <span>↓</span></button>
      </div>

      <dialog
        className="chip-process-dialog"
        ref={dialogRef}
        aria-labelledby="chip-process-title"
        onClose={() => setDialogOpen(false)}
      >
        <div className="chip-dialog-shell">
          <div className="chip-dialog-header">
            <div>
              <span className="chip-eyebrow"><i /> FABRICATION WALKTHROUGH / INTERACTIVE</span>
              <h2 id="chip-process-title">Mikrochip ishlab chiqarish<br /><em>bosqichma-bosqich.</em></h2>
            </div>
            <button type="button" className="chip-dialog-close" aria-label="Jarayon oynasini yopish" onClick={() => setDialogOpen(false)}>×</button>
          </div>

          <div className="chip-dialog-progress">
            <div className="chip-dialog-progress-copy">
              <span>{activeStage.number} / {String(stageCount).padStart(2, "0")} — {activeStage.phaseTitle.toUpperCase()}</span>
              <strong>{Math.round(progress)}%</strong>
            </div>
            <div className="chip-progress-track" role="progressbar" aria-label="Ishlab chiqarish jarayoni" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
              <span style={{ width: progress + "%" }} />
            </div>
          </div>

          <div className="chip-dialog-body">
            <aside className="chip-stage-sidebar" aria-label="Ishlab chiqarish bosqichlari">
              <div className="chip-sidebar-heading"><span>PROCESS MAP</span><span>12 STEPS</span></div>
              <ol>
                {chipManufacturingStages.map((stage, index) => (
                  <li key={stage.id}>
                    <button
                      type="button"
                      className={index === stageIndex ? "is-active" : ""}
                      aria-current={index === stageIndex ? "step" : undefined}
                      aria-label={stage.number + "-bosqich: " + stage.title}
                      onClick={() => selectStage(index)}
                    >
                      <span>{stage.number}</span>
                      <span><strong>{stage.title}</strong><small>{stage.phase}</small></span>
                      <i>{index < stageIndex ? "✓" : "↗"}</i>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="chip-stage-detail" aria-live="polite">
              <div className="chip-detail-topline">
                <span>{activeStage.phase} / {activeStage.phaseTitle.toUpperCase()}</span>
                <span>STAGE {activeStage.number}</span>
              </div>
              <h3>{activeStage.title}</h3>
              <p className="chip-detail-summary">{activeStage.summary}</p>
              <div className="chip-detail-card">
                <span>01 / NIMA SODIR BO‘LADI?</span>
                <p>{activeStage.whatHappens}</p>
              </div>
              <div className="chip-detail-card">
                <span>02 / NEGA MUHIM?</span>
                <p>{activeStage.whyItMatters}</p>
              </div>
              <div className="chip-detail-output">
                <span>03 / NATIJA</span>
                <strong>{activeStage.output}</strong>
              </div>
              <div className="chip-detail-note">
                <span>ENGINEERING NOTE</span>
                <p>{activeStage.detail}</p>
              </div>

              <div className="chip-stage-navigation">
                <button type="button" className="chip-prev" onClick={() => selectStage(stageIndex - 1)} disabled={stageIndex === 0}>← Oldingi bosqich</button>
                <span>{activeStage.number} / {stageCount}</span>
                <button type="button" className="chip-next" onClick={() => selectStage(stageIndex + 1)} disabled={stageIndex === stageCount - 1}>
                  {stageIndex === stageCount - 1 ? "Jarayon yakunlandi" : "Keyingi bosqich →"}
                </button>
              </div>
            </div>
          </div>

          <div className="chip-dialog-footer">
            <span>TA’LIMIY MODEL / HAQIQIY FAB JARAYONI QURILMA VA TEXNOLOGIYAGA QARAB FARQLANADI</span>
            <div>
              {chipGlossary.slice(0, 4).map((item) => <span key={item.term}><strong>{item.term}</strong> — {item.meaning}</span>)}
            </div>
          </div>
        </div>
      </dialog>
    </section>
  );
}
