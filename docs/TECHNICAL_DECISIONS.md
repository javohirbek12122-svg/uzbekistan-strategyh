# NOVA technical decisions

## Rendering
The hero uses Three.js WebGPURenderer and TSL NodeMaterial. TSL is used to describe vertex displacement and fragment color procedurally. WebGPURenderer may use WebGPU where supported and its WebGL 2 backend otherwise. If initialization still fails, the component attempts a conventional WebGL renderer; if that also fails, the CSS fallback remains.

## Why not raw GLSL as the primary path?
Three.js documents that WebGPURenderer does not support ShaderMaterial/RawShaderMaterial. TSL is the cross-backend shader layer and can be transpiled to WGSL or GLSL. This keeps the modern GPU path and WebGL 2 compatibility under one material graph.

## Animation
GSAP, ScrollTrigger, and Observer are imported asynchronously. Reduced-motion users do not get continuous ticker/orb animation. The WebGL scene pauses outside the viewport and when the document is hidden.

## Loading
The hero renderer is a lazy React chunk. Vite/Rolldown manually separates React, Supabase, GSAP, and Three.js modules to improve cache granularity and parallel transfer.

## Backend security
The contact form inserts into `public.nova_contact_messages`. RLS is enabled. The anonymous role is granted INSERT only; SELECT is not granted. No privileged key is included in the browser bundle.
