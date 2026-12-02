/// <reference lib="webworker" />

import { generateFibonacciShell, MAX_PARTICLES } from "./fibonacci";

type GenerateRequest = {
  id: number;
  count: number;
  seed: number;
  radius: number;
};

type WorkerResponse = {
  id: number;
  count: number;
  backend: "rust-wasm-worker" | "typescript-worker";
  computeMs: number;
  buffer: ArrayBuffer;
};

type TalqerinWasmExports = {
  memory: WebAssembly.Memory;
  talqerin_engine_version: () => number;
  talqerin_particle_capacity: () => number;
  talqerin_particle_buffer_ptr: () => number;
  talqerin_generate_fibonacci_shell: (count: number, seed: number, radius: number) => number;
};

const workerScope = self as unknown as DedicatedWorkerGlobalScope;
const wasmUrl = new URL(`${import.meta.env.BASE_URL}talqerin_core.wasm`, workerScope.location.origin);
let wasmInstancePromise: Promise<TalqerinWasmExports> | undefined;

async function loadWasmEngine(): Promise<TalqerinWasmExports> {
  wasmInstancePromise ??= (async () => {
    const response = await fetch(wasmUrl, { cache: "force-cache" });
    if (!response.ok) {
      throw new Error(`Rust/WASM core unavailable: HTTP ${response.status}`);
    }

    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    const exports = instance.exports as unknown as TalqerinWasmExports;

    if (
      exports.talqerin_engine_version() !== 1 ||
      exports.talqerin_particle_capacity() < 1 ||
      !(exports.memory instanceof WebAssembly.Memory)
    ) {
      throw new Error("Rust/WASM core ABI check failed.");
    }

    return exports;
  })();

  try {
    return await wasmInstancePromise;
  } catch (error) {
    wasmInstancePromise = undefined;
    throw error;
  }
}

async function handleGenerate(request: GenerateRequest): Promise<void> {
  let positions: Float32Array<ArrayBuffer>;
  let backend: WorkerResponse["backend"] = "typescript-worker";
  let computeMs = 0;

  try {
    const engine = await loadWasmEngine();
    const count = Math.min(MAX_PARTICLES, Math.max(0, Math.trunc(request.count)));
    if (count !== request.count) {
      throw new RangeError("WASM particle count does not match the requested count.");
    }

    const kernelStartedAt = performance.now();
    const written = engine.talqerin_generate_fibonacci_shell(
      count,
      request.seed >>> 0,
      request.radius
    );
    if (written !== count) {
      throw new Error("Rust/WASM engine rejected the particle request.");
    }

    const pointer = engine.talqerin_particle_buffer_ptr();
    positions = new Float32Array(engine.memory.buffer, pointer, count * 3).slice();
    computeMs = performance.now() - kernelStartedAt;
    backend = "rust-wasm-worker";
  } catch {
    const fallbackStartedAt = performance.now();
    positions = generateFibonacciShell(request.count, request.seed, request.radius);
    computeMs = performance.now() - fallbackStartedAt;
  }

  const response: WorkerResponse = {
    id: request.id,
    count: positions.length / 3,
    backend,
    computeMs,
    buffer: positions.buffer as ArrayBuffer
  };

  workerScope.postMessage(response, [response.buffer]);
}

workerScope.addEventListener("message", (event: MessageEvent<GenerateRequest>) => {
  void handleGenerate(event.data).catch((error: unknown) => {
    workerScope.postMessage({
      id: event.data?.id ?? -1,
      error: error instanceof Error ? error.message : "Unknown worker error."
    });
  });
});
