# NOVA® — Interactive Digital Studio

NOVA is an original motion-led digital studio experience built as a progressive web application. The project is an independent implementation: it studies interaction patterns and motion craft without copying third-party source code, assets, or proprietary components.

## Product experience

- **Generative hero** — Three.js WebGPURenderer + TSL material, WebGL fallback, adaptive detail and CSS recovery.
- **Interactive portfolio** — category filters and accessible case-study dialogs. Entries are clearly presented as NOVA Lab concept studies, not client claims.
- **Service system** — expandable service descriptions and deliverable building blocks.
- **Creative playground** — users can change shape, colour palette and visual density in a local interactive study.
- **Project brief configurator** — a four-step workflow for service, outcome, scope and timeline; the result can be copied or transferred directly into the contact form.
- **Process timeline** — discover, define, build and refine.
- **FAQ** — native accessible disclosure elements.
- **Contact workflow** — submits only to the isolated `public.nova_contact_messages` table; client-side validation follows the existing RLS insert checks.
- **Responsive experience** — keyboard navigation, reduced-motion support, mobile menu, reading progress and mobile-specific layout.

## Production stack

- **React 19 + Vite 8** — application shell and production build.
- **Three.js WebGPURenderer + TSL** — node-based procedural material and vertex displacement.
- **WebGL 2 fallback** — progressive enhancement; unsupported or failed renderers fall back to a CSS artwork.
- **GSAP + Observer** — entrance motion and velocity-aware ticker.
- **Supabase** — contact message storage with Row Level Security.
- **GitHub Actions + GitHub Pages** — dependency audit, build, smoke tests, Playwright desktop/mobile tests, and post-deploy asset checks.

## Graphics strategy

The hero uses TSL node materials for the WebGPU/WGSL path and preserves a WebGL 2 route. The scene is lazy-loaded and adapts pixel ratio, geometry and particles based on memory, CPU, data saver, viewport and reduced-motion preferences. Rendering pauses when the scene is not visible or the page is hidden.

## Local development

```bash
npm install
npm run dev
```

Production validation:

```bash
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

## Supabase and data safety

The browser only writes contact submissions to `public.nova_contact_messages`. RLS is enabled; anonymous visitors have INSERT permission only and no SELECT privilege. Only a Supabase publishable key is used in browser code. Never place secret/service-role keys in frontend files.

The connected Supabase project contains other applications and tables. Their schema, functions and policies are not modified by NOVA changes.

## Deployment

Pushes to `main` build and publish the site to GitHub Pages. A second step checks the deployed HTML, assets, PWA manifest, service worker, robots file and sitemap.

Public site: https://javohirbek12122-svg.github.io/uzbekistan-strategyh/
