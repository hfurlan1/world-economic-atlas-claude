# Development Log

## Current status

**Phase 0 — Foundation: complete (pending first Vercel deployment).**

## Phase plan

| Phase | Goal | Status |
|---|---|---|
| 0 | Foundation: project skeleton, design tokens, documentation | ✅ Done |
| 1 | Interactive map: hover, selection, zoom, reset, small territories | Next |
| 2 | Data model and taxonomy; pilot classifications; archetype colors and legend | Planned |
| 3 | Indicator pipeline (World Bank, UNDP) with source/year/status | Planned |
| 4 | Country side panel | Planned |
| 5 | Combined filters, reset, counts, active-filter summary | Planned |
| 6 | Complete classification of all entities (owner review) | Planned |
| 7 | Expanded profile, sector charts, methodology page | Planned |
| 8 | Responsiveness, accessibility, performance, production release | Planned |

## Milestones

### 2026-12-21 — Phase 0: Foundation

**Done**
- Planning: reviewed MASTER_SPEC and AGENTS; studied the visual reference
  (farflung.game — light vintage paper style); owner approved a **dark** theme
  inspired by the reference's principles rather than its palette.
- Evaluated boundary datasets: Natural Earth 1:50m admin-0 selected
  (242 entities, all territories named in the spec present).
- Confirmed access to World Bank, IMF and UNDP data endpoints.
- Created Next.js 16.5 project (App Router, TypeScript strict, Tailwind 4,
  ESLint) with Lucide icons.
- Dark design tokens, Source Serif 4 + Inter typography, top navigation,
  map placeholder, `/about` page, favicon.
- Documentation skeleton.

**Verification**
- `npm run typecheck` ✅, `npm run lint` ✅, `npm run build` ✅ (all routes static).
- Production server checked in headless Chromium: home and `/about` render,
  navigation works, fonts load, zero console errors.

## Known issues

- Pushing to GitHub requires the Claude GitHub App to be installed on the repository.
- Vercel project not yet created (requires the owner's account).
