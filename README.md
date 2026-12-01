# NOVA — Interactive Digital Studio

An original motion-led digital experience inspired by contemporary experimental web design. This project is an independent implementation; it does not copy DICH Fashion source code, assets, or proprietary components.

## Production stack

- **React 19 + Vite 8** — application shell and production build.
- **Three.js WebGPURenderer + TSL** — node-based procedural material and vertex displacement.
- **WebGL 2 fallback** — WebGPURenderer can select its WebGL 2 backend where WebGPU is unavailable; if renderer initialization fails, the app falls back to a conventional Three.js WebGL renderer.
- **GSAP + ScrollTrigger + Observer** — scroll reveals, motion timelines, and velocity-aware ticker response.
- **Supabase** — isolated `public.nova_contact_messages` contact table with Row Level Security.
- **GitHub Actions + GitHub Pages** — automated build and static deployment.

## Graphics strategy

The hero uses TSL node materials so Three.js can compile the material for WebGPU/WGSL or the WebGL 2 backend. The scene uses GPU-side vertex displacement, procedural contour/flow fields, pointer response, orbital geometry, and particles.

WebGPU is treated as progressive enhancement rather than a hard requirement. Browser support is not universal, and Three.js documents WebGPURenderer as experimental; the application keeps a WebGL fallback. The TSL path is preferred over raw ShaderMaterial because raw ShaderMaterial is not supported by WebGPURenderer.

## Performance

- The hero scene is loaded with React `lazy()`.
- GSAP plugins are loaded only when the motion system starts.
- Vendor modules are split into separate chunks using Vite/Rolldown code splitting.
- DPR and particle counts are capped on smaller screens.
- Rendering pauses when the hero leaves the viewport or the tab is hidden.
- `prefers-reduced-motion` is respected.

## Local development

```bash
npm install
npm run dev
```

## Supabase

The contact form writes only to `public.nova_contact_messages`. RLS is enabled; anonymous visitors can insert valid contact messages but cannot select or read rows. Do not expose Supabase secret/service-role keys in frontend code.

## Deployment

Pushes to `main` run the build and GitHub Pages deployment workflows. The public site is:

https://javohirbek12122-svg.github.io/uzbekistan-strategyh/
