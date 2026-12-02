export const MAX_PARTICLES = 4096;

const GOLDEN_ANGLE = 2.399_963_229_728_653;
const TAU = Math.PI * 2;

function mix32(value: number): number {
  let mixed = (value + 0x9e37_79b9) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85eb_ca6b) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2_ae35) >>> 0;
  return (mixed ^ (mixed >>> 16)) >>> 0;
}

function unitInterval(value: number): number {
  return mix32(value >>> 0) / 0xffff_ffff;
}

/**
 * Deterministic O(N) Fibonacci-lattice sampling of a jittered spherical shell.
 * This is the reference implementation used when the Rust/WASM worker is unavailable.
 */
export function generateFibonacciShell(
  requestedCount: number,
  seed: number,
  radius: number
): Float32Array<ArrayBuffer> {
  if (!Number.isFinite(requestedCount) || !Number.isInteger(requestedCount)) {
    throw new TypeError("Particle count must be a finite integer.");
  }
  if (!Number.isFinite(radius) || radius <= 0) {
    throw new RangeError("Particle radius must be finite and positive.");
  }

  const count = Math.max(0, Math.min(MAX_PARTICLES, requestedCount));
  const positions = new Float32Array(count * 3);
  if (count === 0) return positions;

  const normalizedSeed = seed >>> 0;
  const phase = unitInterval(normalizedSeed) * TAU;
  const denominator = count;

  for (let index = 0; index < count; index += 1) {
    const normalized = (index + 0.5) / denominator;
    const y = 1 - 2 * normalized;
    const horizontal = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = GOLDEN_ANGLE * index + phase;

    const indexSeed = (normalizedSeed ^ Math.imul(index, 0x9e37_79b9)) >>> 0;
    const radialJitter = 0.82 + unitInterval(indexSeed) * 0.38;
    const shellRadius = radius * radialJitter;
    const offset = index * 3;

    positions[offset] = horizontal * Math.cos(angle) * shellRadius;
    positions[offset + 1] = y * shellRadius;
    positions[offset + 2] = horizontal * Math.sin(angle) * shellRadius;
  }

  return positions;
}
