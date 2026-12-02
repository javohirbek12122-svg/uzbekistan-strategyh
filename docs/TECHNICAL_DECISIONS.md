# TALQERIN — Platform technical decisions

## Rendering
The hero uses Three.js WebGPURenderer and TSL NodeMaterial. TSL is used to describe vertex displacement and fragment color procedurally. WebGPURenderer may use WebGPU where supported and its WebGL 2 backend otherwise. If initialization still fails, the component attempts a conventional WebGL renderer; if that also fails, the CSS fallback remains.

## Why not raw GLSL as the primary path?
Three.js documents that WebGPURenderer does not support ShaderMaterial/RawShaderMaterial. TSL is the cross-backend shader layer and can be transpiled to WGSL or GLSL. This keeps the modern GPU path and WebGL 2 compatibility under one material graph.

## Animation
GSAP, ScrollTrigger, and Observer are imported asynchronously. Reduced-motion users do not get continuous ticker/orb animation. The WebGL scene pauses outside the viewport and when the document is hidden.

## Loading
The hero renderer is a lazy React chunk. Vite/Rolldown manually separates React, Supabase, GSAP, and Three.js modules to improve cache granularity and parallel transfer.

## Backend security
The contact form inserts into the existing legacy table `public.nova_contact_messages`; its technical name remains unchanged to preserve the current Supabase schema. RLS is enabled. The anonymous role is granted INSERT only; SELECT is not granted. No privileged key is included in the browser bundle.

## Deterministic compute engine
The hero particle field is produced by a seeded Fibonacci-lattice sampler. It runs in O(N), keeps samples close to uniform over a sphere, adds bounded seeded radial jitter, and is deterministic for a given seed/count/radius. The native implementation is Rust 1.100.1 compiled to `wasm32-unknown-unknown`; TypeScript 7.0.2 is the typed orchestration layer and reference implementation.

The application sends work to a dedicated Web Worker and transfers the resulting `Float32Array` back to the scene. The UI is never blocked waiting for the worker: a TypeScript baseline is drawn immediately, followed by a bounded worker upgrade. A worker/WASM failure falls back to the equivalent TypeScript implementation. The two implementations are checked against a maximum absolute coordinate error of `1e-4` before the worker result is accepted.

The WASM core has no third-party Rust dependencies. Its exported ABI is versioned, the output buffer has a fixed capacity, request sizes and numeric inputs are bounded, and Rust unit tests cover determinism, seed separation, finite coordinates, radial bounds, equatorial balance, and invalid inputs. CI builds and tests the native core, compiles the WASM target, checks the production binary in Node, and verifies the Rust/WASM worker in Chromium.

## Compatibility policy
WebGPU is a progressive rendering/compute capability, not a hard runtime requirement. Three.js WebGPURenderer + TSL remains the preferred material path, its WebGL 2 backend and conventional WebGL 2 renderer remain available, and CSS/TypeScript fallbacks keep the scene usable when graphics or WASM features are unavailable. The page's normal visual language is intentionally kept separate from the compute implementation.
