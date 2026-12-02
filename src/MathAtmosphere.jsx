import { useEffect, useRef } from "react";

/**
 * Full-page deterministic field visualisation.
 * A spatial hash keeps neighbour linking bounded; pointer forces are damped
 * and local so that the scene remains stable on low-power devices.
 */
export default function MathAtmosphere() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true, desynchronized: true });
    if (!canvas || !context) return undefined;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const cores = Number(navigator.hardwareConcurrency || 0);
    const memory = Number(navigator.deviceMemory || 0);
    const mobile = window.matchMedia("(max-width: 700px)").matches;
    const lowPower = mobile || cores > 0 && cores <= 4 || memory > 0 && memory <= 4 || connection?.saveData === true;
    const particleCount = lowPower ? 54 : 112;
    const linkRadius = lowPower ? 92 : 128;
    const cellSize = linkRadius;
    const frameInterval = lowPower ? 1000 / 24 : 1000 / 30;
    const particles = [];
    const pointer = { x: -1000, y: -1000, active: false };
    const viewport = { width: 0, height: 0, dpr: 1, scroll: 0 };
    let raf = 0;
    let lastFrame = 0;
    let startedAt = performance.now();
    let visible = !document.hidden;
    let reducedMotion = reducedMotionQuery.matches;
    let disposed = false;

    const fract = (value) => value - Math.floor(value);
    const hash = (value) => fract(Math.sin(value * 127.1 + 311.7) * 43758.5453123);

    function seedParticles() {
      particles.length = 0;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const rows = Math.ceil(Math.sqrt(particleCount * viewport.width / Math.max(viewport.height, 1)));
      for (let index = 0; index < particleCount; index += 1) {
        const angle = index * goldenAngle;
        const radial = Math.sqrt((index + 0.5) / particleCount);
        const baseX = viewport.width * (0.08 + radial * 0.84 * (0.5 + 0.5 * Math.cos(angle)));
        const baseY = viewport.height * (0.08 + radial * 0.84 * (0.5 + 0.5 * Math.sin(angle)));
        const x = fract((index + 0.5) / particleCount * 0.754877666) * viewport.width;
        const y = fract((index + 0.5) / particleCount * 0.569840296) * viewport.height;
        particles.push({
          x, y, baseX, baseY,
          vx: (hash(index + 9) - 0.5) * 0.08,
          vy: (hash(index + 37) - 0.5) * 0.08,
          phase: hash(index + 71) * Math.PI * 2,
          mass: 0.6 + hash(index + 103) * 0.8
        });
      }
      void rows;
    }

    function resize() {
      viewport.width = Math.max(1, window.innerWidth);
      viewport.height = Math.max(1, window.innerHeight);
      viewport.dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.35);
      canvas.width = Math.round(viewport.width * viewport.dpr);
      canvas.height = Math.round(viewport.height * viewport.dpr);
      canvas.style.width = viewport.width + "px";
      canvas.style.height = viewport.height + "px";
      context.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
      seedParticles();
      draw(performance.now(), true);
    }

    function cellKey(x, y) {
      return x + ":" + y;
    }

    function addLinks() {
      const grid = new Map();
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        const gx = Math.floor(particle.x / cellSize);
        const gy = Math.floor(particle.y / cellSize);
        const key = cellKey(gx, gy);
        const bucket = grid.get(key);
        if (bucket) bucket.push(index);
        else grid.set(key, [index]);
      }

      context.lineWidth = 0.65;
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        const gx = Math.floor(particle.x / cellSize);
        const gy = Math.floor(particle.y / cellSize);
        for (let ox = -1; ox <= 1; ox += 1) {
          for (let oy = -1; oy <= 1; oy += 1) {
            const bucket = grid.get(cellKey(gx + ox, gy + oy));
            if (!bucket) continue;
            for (const neighbourIndex of bucket) {
              if (neighbourIndex <= index) continue;
              const neighbour = particles[neighbourIndex];
              const dx = neighbour.x - particle.x;
              const dy = neighbour.y - particle.y;
              const distanceSquared = dx * dx + dy * dy;
              if (distanceSquared >= linkRadius * linkRadius) continue;
              const alpha = (1 - Math.sqrt(distanceSquared) / linkRadius) * (lowPower ? 0.12 : 0.18);
              context.strokeStyle = "rgba(183, 235, 112, " + alpha.toFixed(3) + ")";
              context.beginPath();
              context.moveTo(particle.x, particle.y);
              context.lineTo(neighbour.x, neighbour.y);
              context.stroke();
            }
          }
        }
      }
    }

    function drawEquationCurves(time) {
      const centreX = viewport.width * 0.5;
      const centreY = viewport.height * 0.52;
      const scale = Math.min(viewport.width, viewport.height);
      const curveSpecs = [
        { a: 3, b: 2, phase: 0.44, width: 0.31, height: 0.19, alpha: 0.055 },
        { a: 5, b: 4, phase: 1.12, width: 0.22, height: 0.13, alpha: 0.045 },
        { a: 2, b: 7, phase: 0.8, width: 0.38, height: 0.27, alpha: 0.026 }
      ];
      for (const spec of curveSpecs) {
        context.beginPath();
        for (let index = 0; index <= 170; index += 1) {
          const theta = index / 170 * Math.PI * 2;
          const x = centreX + scale * spec.width * Math.sin(spec.a * theta + time * 0.00008 + spec.phase);
          const y = centreY + scale * spec.height * Math.sin(spec.b * theta + time * 0.00006);
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle = "rgba(199, 255, 105, " + (reducedMotion ? spec.alpha * 0.65 : spec.alpha) + ")";
        context.lineWidth = 0.8;
        context.stroke();
      }
    }

    function drawFormulae(time) {
      const timeValue = ((time - startedAt) / 1000).toFixed(1);
      const formulae = [
        { x: 22, y: viewport.height * 0.31, text: "∇ · F  =  ∂ρ / ∂t", alpha: 0.16 },
        { x: viewport.width - 194, y: viewport.height * 0.26, text: "θ = 2π / φ", alpha: 0.14 },
        { x: 22, y: viewport.height * 0.76, text: "Σ Δpᵢ  →  0", alpha: 0.12 },
        { x: viewport.width - 225, y: viewport.height * 0.82, text: "t / " + timeValue + "s", alpha: 0.14 }
      ];
      context.font = "9px ui-monospace, SFMono-Regular, Consolas, monospace";
      context.textBaseline = "middle";
      for (const formula of formulae) {
        context.fillStyle = "rgba(198, 222, 166, " + (lowPower ? formula.alpha * 0.65 : formula.alpha) + ")";
        context.fillText(formula.text, formula.x, formula.y);
      }
    }

    function draw(timestamp, staticFrame = false) {
      if (disposed) return;
      const elapsed = timestamp - startedAt;
      context.clearRect(0, 0, viewport.width, viewport.height);
      drawEquationCurves(elapsed);

      if (!staticFrame && !reducedMotion) {
        for (let index = 0; index < particles.length; index += 1) {
          const particle = particles[index];
          const waveX = Math.sin(elapsed * 0.00022 + particle.phase + particle.baseY * 0.003) * 8;
          const waveY = Math.cos(elapsed * 0.00018 + particle.phase * 0.73 + particle.baseX * 0.002) * 7;
          const targetX = particle.baseX + waveX;
          const targetY = particle.baseY + waveY;
          particle.vx += (targetX - particle.x) * 0.0009;
          particle.vy += (targetY - particle.y) * 0.0009;

          if (pointer.active) {
            const dx = particle.x - pointer.x;
            const dy = particle.y - pointer.y;
            const distanceSquared = dx * dx + dy * dy;
            const influenceRadius = lowPower ? 122 : 172;
            if (distanceSquared < influenceRadius * influenceRadius && distanceSquared > 0.01) {
              const distance = Math.sqrt(distanceSquared);
              const force = Math.pow(1 - distance / influenceRadius, 2) * 0.115 / particle.mass;
              particle.vx += dx / distance * force;
              particle.vy += dy / distance * force;
            }
          }

          particle.vx *= 0.955;
          particle.vy *= 0.955;
          particle.x += particle.vx;
          particle.y += particle.vy;
        }
      }

      addLinks();
      context.fillStyle = "rgba(214, 248, 171, 0.58)";
      for (const particle of particles) {
        context.beginPath();
        context.arc(particle.x, particle.y, 1.1, 0, Math.PI * 2);
        context.fill();
      }

      if (pointer.active && !lowPower) {
        context.beginPath();
        context.arc(pointer.x, pointer.y, 28 + Math.sin(elapsed * 0.002) * 3, 0, Math.PI * 2);
        context.strokeStyle = "rgba(199, 255, 105, 0.13)";
        context.lineWidth = 0.8;
        context.stroke();
      }
      drawFormulae(elapsed);
      canvas.dataset.fieldNodes = String(particles.length);
      canvas.dataset.fieldMode = reducedMotion ? "static" : lowPower ? "adaptive-low-power" : "adaptive";
    }

    function tick(timestamp) {
      if (disposed || !visible || reducedMotion) return;
      if (timestamp - lastFrame < frameInterval) {
        raf = requestAnimationFrame(tick);
        return;
      }
      lastFrame = timestamp;
      draw(timestamp);
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (disposed || !visible || reducedMotion || raf) return;
      lastFrame = 0;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function onPointerMove(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
      pointer.x = -1000;
      pointer.y = -1000;
    }

    function onVisibility() {
      visible = !document.hidden;
      if (visible) {
        if (reducedMotion) draw(performance.now(), true);
        else start();
      } else stop();
    }

    function onReducedMotion(event) {
      reducedMotion = event.matches;
      stop();
      if (reducedMotion) draw(performance.now(), true);
      else start();
    }

    function onScroll() {
      viewport.scroll = window.scrollY;
      startedAt = Math.min(startedAt, performance.now());
    }

    resize();
    if (!reducedMotion) start();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotionQuery.addEventListener?.("change", onReducedMotion);

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotionQuery.removeEventListener?.("change", onReducedMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="math-atmosphere-canvas" aria-hidden="true" />;
}
