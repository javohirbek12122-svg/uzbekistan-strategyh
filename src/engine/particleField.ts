import { generateFibonacciShell, MAX_PARTICLES } from "./fibonacci";

export type ParticleBackend =
  | "rust-wasm-worker"
  | "typescript-worker"
  | "typescript-main";

export interface ParticleFieldResult {
  readonly positions: Float32Array<ArrayBuffer>;
  readonly count: number;
  readonly backend: ParticleBackend;
  readonly computeMs: number;
  readonly roundTripMs: number;
}

interface WorkerSuccess {
  readonly id: number;
  readonly count: number;
  readonly backend: Exclude<ParticleBackend, "typescript-main">;
  readonly computeMs: number;
  readonly buffer: ArrayBuffer;
}

interface WorkerFailure {
  readonly id: number;
  readonly error: string;
}

let nextRequestId = 1;

/**
 * Runs deterministic geometry generation off the UI thread.
 * If Workers or Rust/WASM are unavailable, the exact TypeScript reference
 * algorithm is used instead. The timeout bounds how long the page waits.
 */
export async function generateParticleField(
  requestedCount: number,
  seed: number,
  radius: number,
  timeoutMs = 2500
): Promise<ParticleFieldResult> {
  if (!Number.isInteger(requestedCount) || requestedCount < 1 || requestedCount > MAX_PARTICLES) {
    throw new RangeError(`Particle count must be between 1 and ${MAX_PARTICLES}.`);
  }
  if (!Number.isFinite(seed) || !Number.isFinite(radius) || radius <= 0) {
    throw new RangeError("Seed and radius must be finite, and radius must be positive.");
  }

  const computeOnMainThread = (): ParticleFieldResult => {
    const startedAt = performance.now();
    const positions = generateFibonacciShell(requestedCount, seed, radius);
    const computeMs = performance.now() - startedAt;
    return {
      positions,
      count: requestedCount,
      backend: "typescript-main",
      computeMs,
      roundTripMs: computeMs
    };
  };

  if (typeof Worker === "undefined") return computeOnMainThread();

  const requestId = nextRequestId++;
  const roundTripStartedAt = performance.now();

  return new Promise<ParticleFieldResult>((resolve) => {
    let settled = false;
    let worker: Worker | undefined;
    let timeoutId: number | undefined;

    const finish = (result: ParticleFieldResult): void => {
      if (settled) return;
      settled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      worker?.terminate();
      resolve(result);
    };

    try {
      worker = new Worker(new URL("./particle.worker.ts", import.meta.url), {
        type: "module",
        name: "nova-compute"
      });

      worker.onmessage = (event: MessageEvent<WorkerSuccess | WorkerFailure>) => {
        const message = event.data;
        if (message.id !== requestId) return;

        if ("error" in message) {
          finish(computeOnMainThread());
          return;
        }

        const positions = new Float32Array(message.buffer);
        if (positions.length !== requestedCount * 3 || message.count !== requestedCount) {
          finish(computeOnMainThread());
          return;
        }

        finish({
          positions,
          count: message.count,
          backend: message.backend,
          computeMs: message.computeMs,
          roundTripMs: performance.now() - roundTripStartedAt
        });
      };

      worker.onerror = () => finish(computeOnMainThread());
      timeoutId = window.setTimeout(() => finish(computeOnMainThread()), timeoutMs);
      worker.postMessage({
        id: requestId,
        count: requestedCount,
        seed: seed >>> 0,
        radius
      });
    } catch {
      finish(computeOnMainThread());
    }
  });
}
