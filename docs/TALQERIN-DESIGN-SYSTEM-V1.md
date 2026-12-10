# TALQERIN Research-led UI / UX Design System

**Status:** implementation baseline, v1  
**Target:** TALQERIN public website and independent tool routes  
**Principle:** clarity before spectacle; evidence before claims; progressive enhancement before forced effects.

## 1. Design intent

TALQERIN is a research-led digital innovation studio, not a generic agency landing page. The interface should quickly explain what TALQERIN is, which problems it works on, how Studio / Lab / Products relate, what maturity level each project has, and what a visitor can do next.

The visual language is scientific-editorial: deep blue-black canvas, cool neutral text, restrained ice-blue and teal signal colours, measured grid lines, quiet depth, consistent cards and strong typography. Equations and 3D scenes are supporting context, not the main explanation.

## 2. UX principles and sources

This baseline operationalises:
- Nielsen Norman Group's 10 usability heuristics: visible system status, familiar language, user control, consistency, error prevention, recognition over recall, efficient paths, focused presentation, recoverable errors and contextual help. These are evaluation heuristics, not proof of usability without testing.
- WCAG 2.2 AA: text contrast of at least 4.5:1 for normal text and 3:1 for large text; visible keyboard focus; colour is not the only carrier of meaning; text can be resized; target-size requirements are evaluated against the relevant success criterion. Controls in this visual layer aim for 44px where practical as a comfort target.
- Progressive enhancement: a 3D feature must not block the main explanation or the user's next action. Existing CSS fallbacks and deferred-loading behaviour remain in place.
- Cognitive-load reduction: one primary action per major view, clear section headings, concise descriptions, consistent labels and visible progress in multi-step workflows.

References:
- Nielsen Norman Group, 10 Usability Heuristics for User Interface Design: https://www.nngroup.com/articles/ten-usability-heuristics/
- W3C, Web Content Accessibility Guidelines (WCAG) 2.2: https://www.w3.org/TR/WCAG22/

## 3. Information architecture

The homepage is organised around a progressive explanation:
1. Hero: concise positioning, target audience, one primary CTA, one secondary path, and the Earth visual as supporting context.
2. Studio: mission and three concrete operating principles.
3. Studio × Lab × Products: explain the operating model.
4. Services: concrete capabilities and deliverable building blocks.
5. Selected work: distinguish own projects from external references and state maturity honestly.
6. Evidence standard: explain concept → prototype → pilot → production.
7. Interactive study / Lab portals: optional experiences do not obscure the primary path.
8. Brief builder: guided, reversible steps with visible progress and a clear explanation of its non-quotation complexity indicator.
9. Process and FAQ: set expectations and resolve uncertainty.
10. Contact: one focused request path.

Dedicated modules remain separate routes and retain their own navigation context. The redesign stylesheet does not mount them on the homepage or alter their data flows.

## 4. Design tokens

| Token | Value | Use |
|---|---|---|
| Canvas | #061522 | Page background |
| Surface | #0A1D2D | Base panels |
| Raised surface | #10283A | Cards and active areas |
| Primary text | #F2F7FB | Headings and essential content |
| Secondary text | #B5C8D5 | Body copy and metadata |
| Ice accent | #A9E6FF | Primary action, focus and links |
| Teal accent | #73D9CC | Secondary signal |
| Border | rgba(183,218,239,.17) | Separation without excess noise |
| Radius | 12 / 18 / 26px | Small, medium and large surfaces |

The palette is centralised in CSS custom properties. Semantic status colours remain distinct from brand accents.

## 5. Layout and responsive behaviour

- Content width is capped at 1320px with fluid page gutters.
- Desktop hero uses two columns; tablet and mobile collapse to one column.
- Reading order remains content-first when columns collapse.
- Portfolio and evidence cards wrap without horizontal scrolling.
- Main navigation remains sticky; section anchors account for its height.
- Mobile buttons become full-width when that improves clarity and aim for comfortable touch height.
- Viewport checkpoints: 320px, 375px, 768px, 1024px and wide desktop. Automated browser testing is still required before claiming verified compatibility.

## 6. Interaction and motion

- Focus is visible on keyboard-operable controls.
- Buttons, links, summaries, inputs and selects use the same focus language.
- Interactive controls expose selected or expanded state using existing semantic attributes.
- Hover motion is small and never carries essential information.
- prefers-reduced-motion disables decorative transitions and animation in the new layer.
- 3D remains deferred and retains existing CSS fallback behaviour.
- No existing React interaction, route, authentication flow, database contract or external data source is intentionally changed by this CSS layer.

## 7. Evaluation plan

Before the design is described as validated, complete:
1. automated build and unit tests;
2. Playwright desktop and mobile journeys;
3. keyboard-only navigation through header, portfolio dialogs, brief builder and contact form;
4. contrast checks for normal text, large text, focus rings, disabled states and status messages;
5. viewport checks at 320 / 375 / 768 / 1024 / 1440px;
6. a first-use comprehension test: ask representative visitors what TALQERIN does, who it serves and what the next step is, without explaining the page first;
7. a task test: ask users to locate a project, identify its maturity and start a brief.

Record findings, not just pass/fail claims. This commit is a visual implementation baseline, not evidence of a completed user study or WCAG conformance audit.
