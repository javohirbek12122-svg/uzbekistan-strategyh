# TALQERIN Visual Design System

## Direction

A restrained technical/editorial interface: midnight-blue surfaces, ice-blue signal colors, clean typography and generous spacing. The visual system should make the studio's purpose understandable before introducing complex interactive experiences.

## Palette

- Midnight background: `#071019` — page canvas and deep panels.
- Panel surfaces: `#0d1a24` / `#122430` — cards, menus and work areas.
- Primary text: `#eef6f8` — titles and primary labels.
- Secondary text: cool blue-gray — descriptions, metadata and helper copy.
- Signal accent: `#a8e8ff` — interactive states, highlights, progress and focus.
- Semantic status colors: success remains green; warnings and errors keep distinct status colors.

## Components

### Header
- Sticky at the top of the viewport.
- Five grouped menus: STUDIO, PORTFOLIO, LAB, RESURSLAR and BOSHQARUV.
- One menu group opens at a time.
- Section anchors receive a scroll offset so the sticky header does not cover headings.

### Hero
- Two-column desktop composition: concise studio message on the left, Earth/data visualization on the right.
- One clear primary CTA and one secondary exploration link.
- Audience tags remain compact and secondary.
- The globe stays a visual explanation of the studio's systems approach, not a substitute for the description.

### Lab directory
- Three lightweight portal cards: AI Assistant, Chip Lab and Algorithmic Tree.
- Cards link to independent hash routes and do not mount the modules on the homepage.
- Three-column desktop, two-column tablet, one-column mobile.

### Content cards
- Rounded corners, thin cool borders and restrained surface gradients.
- Hover states use small elevation and border emphasis; reduced-motion disables the movement.
- Avoid flat unrelated lime/orange/purple surfaces inside the same visual hierarchy.

### Expandable service cards
- Two-column desktop layout and one-column narrow layout.
- Summary is the full interaction target.
- Details stay inside the same card and preserve native disclosure semantics.

### Independent tools
- AI Assistant, Chip Lab and Algorithmic Tree keep their own page headings and back-to-home link.
- Their interaction controls keep explicit labels and visible focus states.
- AI replies remain paused until an appropriate provider is approved.

## Responsive breakpoints
- Wide desktop: 3 portal cards; 2 service columns; 3 strategy pillars.
- Tablet: grouped navigation becomes a compact menu; lab portals use two columns.
- Mobile: one-column content, full-width controls, no horizontal overflow down to 320px.

## Motion and accessibility
- Respect `prefers-reduced-motion`.
- Keyboard focus uses the ice-blue signal accent.
- Native `details/summary` disclosures are retained.
- Status colors are semantic, not decorative.
- Do not use color alone to communicate a control's state.

## Performance
- AI Assistant, Chip Lab, Algorithmic Tree and Visual Atlas are loaded only on their own route.
- Keep the homepage's first viewport lightweight; heavy 3D scenes remain deferred.
- Preserve non-WebGL fallback states.
