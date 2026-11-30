import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer;
    let frame = 0;
    let observer;
    let disposed = false;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power"
      });
    } catch (error) {
      console.warn("WebGL is unavailable; showing the CSS fallback.", error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(host.clientWidth || 640, host.clientHeight || 640);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.className = "hero-canvas";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.z = 5.1;

    const core = new THREE.Group();
    scene.add(core);

    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 2),
      new THREE.MeshStandardMaterial({
        color: 0xcfff4a,
        emissive: 0x263400,
        metalness: 0.58,
        roughness: 0.28,
        wireframe: true
      })
    );
    core.add(shell);

    const inner = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.79, 3),
      new THREE.MeshStandardMaterial({
        color: 0xf1f3e8,
        metalness: 0.72,
        roughness: 0.2,
        transparent: true,
        opacity: 0.13,
        wireframe: true
      })
    );
    core.add(inner);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xcfff4a,
      transparent: true,
      opacity: 0.64,
      wireframe: true
    });

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.012, 5, 180),
      ringMaterial
    );
    ringA.rotation.set(0.8, 0.25, 0.3);
    core.add(ringA);

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.008, 4, 180),
      new THREE.MeshBasicMaterial({
        color: 0xf1f3e8,
        transparent: true,
        opacity: 0.28
      })
    );
    ringB.rotation.set(1.15, -0.45, 0.8);
    core.add(ringB);

    const starCount = 560;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 9;
      positions[i3 + 1] = (Math.random() - 0.5) * 7;
      positions[i3 + 2] = (Math.random() - 0.5) * 5;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({
        color: 0xe6edcf,
        size: 0.012,
        transparent: true,
        opacity: 0.68
      })
    );
    scene.add(stars);

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const keyLight = new THREE.PointLight(0xd7ff58, 4.5, 12);
    keyLight.position.set(2.2, 2.4, 3.5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x9cae73, 2.4, 10);
    rimLight.position.set(-3, -1.5, 1.6);
    scene.add(rimLight);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.45;
    };
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };
    observer = new ResizeObserver(resize);
    observer.observe(host);

    const clock = new THREE.Clock();
    const render = () => {
      if (disposed) return;
      const time = clock.getElapsedTime();
      target.x += (pointer.y - target.x) * 0.035;
      target.y += (pointer.x - target.y) * 0.035;

      if (!reducedMotion) {
        core.rotation.y = time * 0.13 + target.y;
        core.rotation.x = Math.sin(time * 0.18) * 0.14 + target.x;
        shell.rotation.y = time * 0.11;
        inner.rotation.x = -time * 0.16;
        ringA.rotation.z = time * 0.08;
        ringB.rotation.y = -time * 0.07;
        stars.rotation.y = time * 0.008;
      } else {
        core.rotation.x = target.x;
        core.rotation.y = target.y;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) frame = requestAnimationFrame(render);
    };

    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-scene" ref={hostRef} aria-label="Abstract animated 3D artwork" role="img" />;
}
