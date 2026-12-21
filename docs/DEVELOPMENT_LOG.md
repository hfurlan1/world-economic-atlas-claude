# Development Log

## Current status

**Phase 1 — Interactive map: complete.** Not yet pushed to GitHub (access
pending) nor deployed to Vercel.

## Phase plan

| Phase | Goal | Status |
|---|---|---|
| 0 | Foundation: project skeleton, design tokens, documentation | ✅ Done |
| 1 | Interactive map: hover, selection, zoom, reset, small territories | ✅ Done |
| 2 | Data model and taxonomy; pilot classifications; archetype colors and legend | Next |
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

### 2026-12-21 — Phase 1: Interactive map

**Done**
- MapLibre GL 6.23 world map with Natural Earth 1:10m boundaries
  (243 selectable entities, simplified to ~550 KB), no tile server or key.
- Hover highlight + tooltip, click selection with brass outline, smooth
  automatic framing, ocean click / Escape to deselect, zoom and
  reset-to-global-view controls, discreet attribution.
- Point markers for 82 small entities (microstates, islands); nearest
  marker wins when markers overlap.
- Labels in three density bands; coast "ripple" halo in the dark theme.
- Loading and error states (WebGL unavailable, data failed to load).
- Build script `npm run data:geo` (reproducible, pinned NE v5.1.2).

**Problems found by testing and fixed**
- MapLibre 6 worker not found under Next.js → copied to `public/vendor` (TD-007).
- Map container collapsed to 0 px height (MapLibre forces `position: relative`).
- Stale tooltip after the camera moved.
- Mixed 1:50m/1:10m borders did not match → single 1:10m source (TD-004).
- Overlapping Hong Kong / Macau markers selected the wrong entity.

**Verification**
- `typecheck` ✅ `lint` ✅ `build` ✅ (all routes static).
- Automated headless-Chromium checks (dev build): hover tooltip and state;
  select Brazil, Hong Kong (marker), Greenland (territory), France (frames
  Europe), Fiji (antimeridian), Gibraltar; ocean click and Escape deselect;
  minor area (Bir Tawil) not selectable; reset and zoom buttons.
- Production server: map ready in ~1 s, click selection works, zero console
  errors, all data/font/worker requests 200, dev hook absent.
- Desktop 1440×900 and tablet 1024×768 visually checked.

## Known issues

- Pushing to GitHub requires the Claude GitHub App to be installed on the repository.
- Vercel project not yet created (requires the owner's account).
- Map labels and tooltip use Natural Earth names (e.g. "People's Republic of
  China"); curated display names come with the entity registry (Phase 2).
- Entities are clickable only on the map; keyboard/search access comes in Phase 5.
- Automated browser checks live in a scratch script; a committed Playwright
  test suite is planned for Phase 8.
