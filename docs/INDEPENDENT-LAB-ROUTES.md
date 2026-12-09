# TALQERIN — Independent Lab Routes

TALQERIN's homepage is the studio introduction and project overview. Interactive workspaces are loaded as independent hash routes instead of being mounted in the homepage document.

## Independent pages

| Page | Public URL | Module |
|---|---|---|
| AI Assistant | \`#ai-assistant\` | \`HomepageAssistant\` |
| Chip Lab | \`#technology-observatory\` | \`TechnologyObservatory\` |
| Algorithmic Tree | \`#algorithmic-tree\` | \`LivingTreeSection\` + \`LivingAtlas\` |

The existing public hash values remain stable. \`readIndependentRoute()\` maps them to canonical route IDs \`assistant\`, \`chip-lab\`, and \`tree\`. This preserves bookmarks and external links created before the page split.

## Navigation

The header uses five groups instead of one long row of links:

1. **STUDIO** — mission, model, services, process.
2. **PORTFOLIO** — project portfolio and the 50-project catalogue.
3. **LAB** — AI Assistant, Chip Lab, Algorithmic Tree and ProofLab.
4. **RESURSLAR** — Media, Articles and Library.
5. **BOSHQARUV** — Command Center, Pilot Workspace, project brief and FAQ.

The TALQERIN wordmark and BOSH SAHIFA link return to the homepage. The contact action remains in the header. Grouped links work on desktop and inside the mobile/tablet menu.

## Loading and safety

- The homepage no longer mounts the AI Assistant, Chip Lab, Algorithmic Tree or Visual Atlas.
- Each independent page lazy-loads only its own module.
- Chip Lab and Algorithmic Tree keep their existing interaction, WebGL fallback and reduced-motion behavior.
- AI Assistant remains a private history workspace. Model replies stay paused until an age-appropriate provider is approved.
- No database schema, RLS policy, user data or Supabase Auth configuration is changed by this route/navigation update.
