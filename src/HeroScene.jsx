import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertexShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;

    vec3 p = position;
    vec3 n = normalize(normal);

    float broadWave = sin(p.y * 4.2 + uTime * 0.72) * 0.026;
    float crossWave = sin(p.x * 6.3 - uTime * 0.46) * 0.018;
    float radialWave = sin(length(p.xy) * 11.0 - uTime * 0.58) * 0.014;
    float pointerField = dot(normalize(p.xy + vec2(0.0001)), uPointer) * 0.052;
    float displacement = broadWave + crossWave + radialWave + pointerField;

    p += n * displacement;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    vec4 worldPosition = modelMatrix * vec4(p, 1.0);

    vNormal = normalize(normalMatrix * n);
    vViewPosition = normalize(-mvPosition.xyz);
    vWorldPosition = worldPosition.xyz;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.35);
    float latitude = sin(vUv.y * 54.0 + uTime * 0.22 + vUv.x * 8.0);
    float longitude = sin(vUv.x * 42.0 - uTime * 0.16);
    float contour = pow(1.0 - abs(latitude * longitude), 18.0);

    float grain = noise(vUv * 95.0 + uTime * 0.035);
    float flow = noise(vUv * 7.5 + vec2(uTime * 0.075, -uTime * 0.045));
    float directional = max(dot(normal, normalize(vec3(-0.45, 0.72, 0.86))), 0.0);

    vec3 deep = vec3(0.018, 0.032, 0.016);
    vec3 forest = vec3(0.105, 0.19, 0.055);
    vec3 acid = vec3(0.81, 1.0, 0.29);
    vec3 pearl = vec3(0.89, 0.95, 0.78);

    vec3 color = mix(deep, forest, smoothstep(0.08, 0.9, flow));
    color += acid * (fresnel * 0.72 + contour * 0.20);
    color += pearl * directional * 0.15;
    color += acid * grain * 0.025;

    float pointerGlow = exp(-length(vUv - (vec2(0.5) + uPointer * 0.32)) * 5.2);
    color += acid * pointerGlow * 0.12;

    gl_FragColor = vec4(color, 0.98);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function HeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    let rafId = 0;
    let resizeObserver;
    let intersectionObserver;
    let disposed = false;
    let inView = true;
    let pageVisible = !document.hidden;
    let pointerDirty = false;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = reducedMotionQuery.matches;

    const canAnimate = () => !disposed && inView && pageVisible;
    const pixelRatio = () => Math.min(
      window.devicePixelRatio || 1,
      window.matchMedia("(max-width: 700px)").matches ? 1.15 : 1.6
    );

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !window.matchMedia("(max-width: 700px)").matches,
        powerPreference: "high-performance",
        stencil: false,
        depth: true
      });
    } catch (error) {
      console.warn("WebGL 2 is unavailable; using the CSS artwork fallback.", error);
      host.classList.add("scene-webgl-unavailable");
      return undefined;
    }

    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(host.clientWidth || 640, host.clientHeight || 480, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "hero-canvas";
    host.appendChild(renderer.domElement);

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

    const shaderUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(host.clientWidth || 640, host.clientHeight || 480) }
    };

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.12, 112, 112),
      new THREE.ShaderMaterial({
        uniforms: shaderUniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: true
      })
    );
    core.add(sphere);

    const wireSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 3),
      new THREE.MeshBasicMaterial({
        color: 0xd4ff4d,
        wireframe: true,
        transparent: true,
        opacity: 0.105
      })
    );
    core.add(wireSphere);

    const ringSpecs = [
      { radius: 1.47, tube: 0.008, color: 0xd4ff4d, opacity: 0.7, rotation: [0.85, 0.2, 0.25] },
      { radius: 1.65, tube: 0.005, color: 0xe7f1d2, opacity: 0.25, rotation: [1.18, -0.48, 0.78] },
      { radius: 1.82, tube: 0.004, color: 0xd4ff4d, opacity: 0.22, rotation: [0.22, 1.15, -0.38] }
    ];

    const rings = ringSpecs.map((spec) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.radius, spec.tube, 5, 220),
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

    const particleCount = window.matchMedia("(max-width: 700px)").matches ? 360 : 760;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const index = i * 3;
      const radius = 2.0 + Math.random() * 1.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions[index] = radius * Math.sin(phi) * Math.cos(theta);
      particlePositions[index + 1] = radius * Math.sin(phi) * Math.sin(theta);
      particlePositions[index + 2] = radius * Math.cos(phi);
      particleSizes[i] = 0.5 + Math.random() * 1.2;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute("aSize", new THREE.BufferAttribute(particleSizes, 1));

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

    const ambient = new THREE.AmbientLight(0xc7d7ad, 0.38);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xd4ff4d, 18, 9, 2);
    keyLight.position.set(2.5, 2.1, 3.0);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x8fa85a, 10, 8, 2);
    rimLight.position.set(-2.7, -1.8, 1.4);
    scene.add(rimLight);

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const clock = new THREE.Clock();

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointer.y = -((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointerDirty = true;
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onPointerLeave = () => {
      pointer.set(0, 0);
      pointerDirty = true;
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

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(width, height, false);
      shaderUniforms.uResolution.value.set(width, height);
      if (reducedMotion) renderOnce();
    };

    const renderFrame = () => {
      if (!canAnimate()) return;
      const elapsed = clock.getElapsedTime();
      const motionScale = reducedMotion ? 0 : 1;

      smoothPointer.lerp(pointer, 0.045);
      shaderUniforms.uPointer.value.copy(smoothPointer);
      shaderUniforms.uTime.value = elapsed * motionScale;

      core.rotation.y = elapsed * 0.095 * motionScale + smoothPointer.x * 0.13;
      core.rotation.x = Math.sin(elapsed * 0.16) * 0.11 * motionScale - smoothPointer.y * 0.10;
      wireSphere.rotation.y = -elapsed * 0.06 * motionScale;
      wireSphere.rotation.z = elapsed * 0.035 * motionScale;

      rings[0].rotation.z += 0.00045 * motionScale;
      rings[1].rotation.y -= 0.00032 * motionScale;
      rings[2].rotation.x += 0.00025 * motionScale;
      particles.rotation.y = elapsed * 0.012 * motionScale;
      particles.rotation.x = Math.sin(elapsed * 0.11) * 0.07 * motionScale;

      renderer.render(scene, camera);
      pointerDirty = false;

      if (!reducedMotion) rafId = requestAnimationFrame(renderFrame);
    };

    function renderOnce() {
      if (disposed || !renderer) return;
      smoothPointer.copy(pointer);
      shaderUniforms.uPointer.value.copy(pointer);
      renderer.render(scene, camera);
    }

    function startLoop() {
      if (!canAnimate() || reducedMotion || rafId) return;
      clock.start();
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        renderFrame();
      });
    }

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedMotionQuery.addEventListener?.("change", onMotionPreferenceChange);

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

    renderOnce();
    if (!reducedMotion) startLoop();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener?.("change", onMotionPreferenceChange);

      scene.traverse((object) => {
        object.geometry?.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-scene" ref={hostRef} aria-label="Interactive procedural shader artwork" role="img" />;
}
