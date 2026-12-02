import { useEffect, useRef } from "react";
import * as THREE from "three/webgpu";
import { generateFibonacciShell } from "./engine/fibonacci";
import { generateParticleField } from "./engine/particleField";
import {
  abs,
  color,
  float,
  length,
  mix,
  normalLocal,
  positionLocal,
  sin,
  uniform,
  uv,
  vec2
} from "three/tsl";

function createNodeMaterial(pointerUniform) {
  const timeUniform = uniform(0);
  const uvNode = uv();

  const broadWave = sin(
    positionLocal.y.mul(4.2).add(timeUniform.mul(0.72))
  ).mul(0.026);
  const crossWave = sin(
    positionLocal.x.mul(6.3).sub(timeUniform.mul(0.46))
  ).mul(0.018);
  const radialWave = sin(
    length(positionLocal.xy).mul(11.0).sub(timeUniform.mul(0.58))
  ).mul(0.014);

  const pointerField = normalLocal.x.mul(pointerUniform.x)
    .add(normalLocal.y.mul(pointerUniform.y))
    .mul(0.052);

  const material = new THREE.MeshStandardNodeMaterial({
    metalness: 0.58,
    roughness: 0.24
  });

  material.positionNode = positionLocal.add(
    normalLocal.mul(broadWave.add(crossWave).add(radialWave).add(pointerField))
  );

  const latitude = sin(
    uvNode.y.mul(54.0).add(timeUniform.mul(0.22)).add(uvNode.x.mul(8.0))
  );
  const longitude = sin(uvNode.x.mul(42.0).sub(timeUniform.mul(0.16)));
  const contour = float(1.0).sub(abs(latitude.mul(longitude))).clamp(0.0, 1.0).pow(18.0);

  const flow = sin(
    uvNode.x.mul(8.0).add(
      sin(uvNode.y.mul(7.0).add(timeUniform.mul(0.07))).mul(1.5)
    )
  ).mul(0.5).add(0.5);

  const pointerDistance = length(
    uvNode.sub(vec2(0.5, 0.5).add(pointerUniform.mul(0.24)))
  );
  const pointerGlow = float(1.0).sub(pointerDistance.mul(4.8)).clamp(0.0, 1.0).pow(2.0);

  const deep = color(0x061007);
  const forest = color(0x1a3510);
  const acid = color(0xcfff4d);
  const pearl = color(0xe6f0d8);

  material.colorNode = mix(deep, forest, flow)
    .add(acid.mul(contour.mul(0.34)))
    .add(acid.mul(pointerGlow.mul(0.12)));

  material.emissiveNode = acid.mul(
    contour.mul(0.16).add(pointerGlow.mul(0.12))
  ).add(pearl.mul(flow.mul(0.025)));

  material.userData.timeUniform = timeUniform;
  material.userData.pointerUniform = pointerUniform;
  return material;
}

function createLegacyMaterial(legacy) {
  return new legacy.MeshStandardMaterial({
    color: 0x8eaa42,
    emissive: 0x263400,
    metalness: 0.62,
    roughness: 0.24,
    wireframe: false
  });
}

export default function HeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    let legacyThree = null;
    let rafId = 0;
    let lastFrameTime = 0;
    let resizeObserver;
    let intersectionObserver;
    let disposed = false;
    let inView = true;
    let pageVisible = !document.hidden;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isMobile = window.matchMedia("(max-width: 700px)").matches;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const deviceMemory = Number(navigator.deviceMemory || 0);
    const coreCount = Number(navigator.hardwareConcurrency || 0);
    const lowPower = reducedMotion ||
      connection?.saveData === true ||
      connection?.effectiveType === "2g" ||
      (deviceMemory > 0 && deviceMemory <= 4) ||
      (coreCount > 0 && coreCount <= 4);

    // Prefer a stable frame rate over maximum detail on constrained hardware.
    const graphicsProfile = {
      pixelRatioCap: lowPower ? (isMobile ? 0.9 : 1.15) : (isMobile ? 1.1 : 1.55),
      particleCount: lowPower ? 160 : (isMobile ? 320 : 720),
      sphereSegments: lowPower ? 64 : (isMobile ? 80 : 112),
      wireframeDetail: lowPower ? 2 : 3,
      ringSegments: lowPower ? 120 : (isMobile ? 160 : 220),
      maxFps: lowPower ? 30 : 60
    };
    const pixelRatio = () => Math.min(
      window.devicePixelRatio || 1,
      graphicsProfile.pixelRatioCap
    );

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 4.8);

    const core = new THREE.Group();
    scene.add(core);

    const pointerUniform = uniform(new THREE.Vector2(0, 0));
    const shaderMaterial = createNodeMaterial(pointerUniform);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(
        1.12,
        graphicsProfile.sphereSegments,
        graphicsProfile.sphereSegments
      ),
      shaderMaterial
    );
    core.add(sphere);

    const wireSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, graphicsProfile.wireframeDetail),
      new THREE.MeshBasicMaterial({
        color: 0xd4ff4d,
        wireframe: true,
        transparent: true,
        opacity: 0.10
      })
    );
    core.add(wireSphere);

    const ringSpecs = [
      { radius: 1.47, tube: 0.008, color: 0xd4ff4d, opacity: 0.72, rotation: [0.85, 0.2, 0.25] },
      { radius: 1.65, tube: 0.005, color: 0xe7f1d2, opacity: 0.25, rotation: [1.18, -0.48, 0.78] },
      { radius: 1.82, tube: 0.004, color: 0xd4ff4d, opacity: 0.22, rotation: [0.22, 1.15, -0.38] }
    ];

    const rings = ringSpecs.map((spec) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.radius, spec.tube, 5, graphicsProfile.ringSegments),
        new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          blending: THREE.AdditiveBlending
        })
      );
      ring.rotation.set(...spec.rotation);
      core.add(ring);
      return ring;
    });

    const particleCount = graphicsProfile.particleCount;
    const particleSeed = 0x54414c51;
    const particleRadius = 2.8;
    // Paint a deterministic TypeScript baseline immediately; the worker then
    // upgrades it with the identical Rust/WASM kernel when available.
    const particlePositions = generateFibonacciShell(
      particleCount,
      particleSeed,
      particleRadius
    );
    const referenceParticlePositions = particlePositions.slice();

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xd9f7a0,
      size: 0.012,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    scene.add(new THREE.AmbientLight(0xc7d7ad, 0.38));
    const keyLight = new THREE.PointLight(0xd4ff4d, 18, 9, 2);
    keyLight.position.set(2.5, 2.1, 3.0);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x8fa85a, 10, 8, 2);
    rimLight.position.set(-2.7, -1.8, 1.4);
    scene.add(rimLight);

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const clock = new THREE.Clock();

    const canAnimate = () => !disposed && inView && pageVisible;

    async function upgradeParticleDistribution() {
      host.dataset.computeStatus = "running";
      try {
        const result = await generateParticleField(
          particleCount,
          particleSeed,
          particleRadius
        );
        if (disposed) return;

        let maxParityError = 0;
        for (let index = 0; index < referenceParticlePositions.length; index += 1) {
          maxParityError = Math.max(
            maxParityError,
            Math.abs(referenceParticlePositions[index] - result.positions[index])
          );
        }
        if (maxParityError > 1e-4) {
          throw new Error("Rust/WASM and TypeScript particle fields exceeded the parity tolerance.");
        }

        particlePositions.set(result.positions);
        particleGeometry.attributes.position.needsUpdate = true;
        host.dataset.computeStatus = "ready";
        host.dataset.computeBackend = result.backend;
        host.dataset.computePoints = String(result.count);
        host.dataset.computeMs = result.computeMs.toFixed(3);
        host.dataset.computeRoundTripMs = result.roundTripMs.toFixed(3);
        host.dataset.computeParityError = maxParityError.toExponential(3);
      } catch (error) {
        host.dataset.computeStatus = "fallback";
        host.dataset.computeBackend = "typescript-main";
        console.warn("TALQERIN compute engine used its deterministic fallback.", error);
      }
    }

    function useCssFallback(error) {
      console.warn("TALQERIN GPU rendering stopped; switching to the CSS artwork.", error);
      stopLoop();
      host.classList.add("scene-webgl-unavailable");
      host.dataset.renderer = "css";
      renderer?.domElement?.remove();
      renderer?.dispose();
      renderer = null;
    }

    function renderSafely() {
      if (disposed || !renderer) return false;
      try {
        renderer.render(scene, camera);
        return true;
      } catch (error) {
        useCssFallback(error);
        return false;
      }
    }

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height || !renderer) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(width, height, false);
      if (reducedMotion) renderOnce();
    };

    const renderFrame = (timestamp = 0) => {
      if (!canAnimate() || !renderer) return;

      const frameInterval = 1000 / graphicsProfile.maxFps;
      if (lastFrameTime && timestamp - lastFrameTime < frameInterval) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastFrameTime = timestamp;

      const elapsed = clock.getElapsedTime();
      const motionScale = reducedMotion ? 0 : 1;

      smoothPointer.lerp(pointer, 0.045);
      shaderMaterial.userData.pointerUniform.value.copy(smoothPointer);
      shaderMaterial.userData.timeUniform.value = elapsed * motionScale;

      core.rotation.y = elapsed * 0.095 * motionScale + smoothPointer.x * 0.13;
      core.rotation.x = Math.sin(elapsed * 0.16) * 0.11 * motionScale - smoothPointer.y * 0.10;
      wireSphere.rotation.y = -elapsed * 0.06 * motionScale;
      wireSphere.rotation.z = elapsed * 0.035 * motionScale;
      rings[0].rotation.z += 0.00045 * motionScale;
      rings[1].rotation.y -= 0.00032 * motionScale;
      rings[2].rotation.x += 0.00025 * motionScale;
      particles.rotation.y = elapsed * 0.012 * motionScale;
      particles.rotation.x = Math.sin(elapsed * 0.11) * 0.07 * motionScale;

      if (!renderSafely()) return;
      if (!reducedMotion) rafId = requestAnimationFrame(renderFrame);
    };

    function renderOnce() {
      if (disposed || !renderer) return;
      smoothPointer.copy(pointer);
      shaderMaterial.userData.pointerUniform.value.copy(pointer);
      renderSafely();
    }

    function startLoop() {
      if (!canAnimate() || reducedMotion || rafId) return;
      clock.start();
      lastFrameTime = 0;
      rafId = requestAnimationFrame((timestamp) => {
        rafId = 0;
        renderFrame(timestamp);
      });
    }

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    const onContextLost = (event) => {
      event.preventDefault();
      useCssFallback(new Error("WebGL context was lost"));
    };

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointer.y = -((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onPointerLeave = () => {
      pointer.set(0, 0);
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (canAnimate() && !reducedMotion) startLoop();
      else stopLoop();
    };

    const onMotionPreferenceChange = (event) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        renderOnce();
      } else if (canAnimate()) {
        startLoop();
      }
    };

    const setupObservers = () => {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      intersectionObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (canAnimate() && !reducedMotion) startLoop();
        else {
          stopLoop();
          if (inView && reducedMotion) renderOnce();
        }
      }, { rootMargin: "120px 0px", threshold: 0.01 });
      intersectionObserver.observe(host);
    };

    const init = async () => {
      try {
        renderer = new THREE.WebGPURenderer({
          alpha: true,
          antialias: !isMobile,
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        });
        renderer.setPixelRatio(pixelRatio());
        renderer.setSize(host.clientWidth || 640, host.clientHeight || 480, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        // WebGPURenderer chooses WebGPU where available and can use WebGL 2 as its backend fallback.
        await renderer.init();
      } catch (error) {
        console.warn("WebGPU renderer could not initialize; switching to the standard WebGL fallback.", error);
        renderer?.dispose();
        renderer = null;

        try {
          legacyThree = await import("three");
          renderer = new legacyThree.WebGLRenderer({
            alpha: true,
            antialias: !isMobile,
            powerPreference: "high-performance",
            stencil: false
          });
          sphere.material.dispose();
          sphere.material = createLegacyMaterial(legacyThree);
          renderer.setPixelRatio(pixelRatio());
          renderer.setSize(host.clientWidth || 640, host.clientHeight || 480, false);
          renderer.outputColorSpace = legacyThree.SRGBColorSpace;
          renderer.toneMapping = legacyThree.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.08;
        } catch (fallbackError) {
          console.warn("No supported GPU renderer was found; using the CSS fallback.", fallbackError);
          host.classList.add("scene-webgl-unavailable");
          host.dataset.renderer = "css";
          return;
        }
      }

      if (disposed) {
        renderer?.dispose();
        return;
      }

      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "hero-canvas";
      host.dataset.renderer = renderer.isWebGPURenderer ? "three-universal" : "legacy-webgl2";
      renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
      host.appendChild(renderer.domElement);

      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.addEventListener?.("change", onMotionPreferenceChange);

      setupObservers();
      renderOnce();
      if (!reducedMotion) startLoop();
    };

    // Compute is independent from renderer availability, so even CSS-only
    // fallback devices still exercise the Rust/WASM worker where supported.
    void upgradeParticleDistribution();
    init();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      renderer?.domElement?.removeEventListener("webglcontextlost", onContextLost, false);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener?.("change", onMotionPreferenceChange);

      scene.traverse((object) => {
        object.geometry?.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });

      renderer?.dispose();
      renderer?.domElement?.remove();
    };
  }, []);

  return <div className="hero-scene" ref={hostRef} aria-label="Interactive procedural GPU artwork" role="img" />;
}
