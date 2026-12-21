# Development Log

## Current status

**Phase 2 — Data model and taxonomy: complete.** Pilot classifications
reviewed and approved by the owner. Phases 0–1 are on `main` on GitHub; Phase 2 is on the
development branch `claude/serene-lamport-rdmohw`. Not yet deployed to Vercel.

## Phase plan

| Phase | Goal | Status |
|---|---|---|
| 0 | Foundation: project skeleton, design tokens, documentation | ✅ Done |
| 1 | Interactive map: hover, selection, zoom, reset, small territories | ✅ Done |
| 2 | Data model and taxonomy; pilot classifications; archetype colors and legend | ✅ Done |
| 3 | Indicator pipeline (World Bank, UNDP) with source/year/status | Next |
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

### 2026-12-21 — Phase 2: Data model and taxonomy

**Owner decisions**
- Added an eleventh archetype, *Fragile and Aid-Dependent Economies*
  (MASTER_SPEC v1.1).
- Political regime type follows V-Dem *Regimes of the World* plus regime-form
  tags.

**Done**
- TypeScript data model (`src/types/atlas.ts`), centralized taxonomy with
  colors and criteria (`src/config/taxonomy.ts`), vocabularies of the three
  classification dimensions (`src/config/dimensions.ts`), source registry.
- Entity registry for all map entities: display names, sovereignty status
  (5 statuses), parent states, UN M49 continent/subregion, capitals, official
  names (`npm run data:registry`, Python, pinned sources).
- Sourced institutional classifications for all entities: V-Dem 2025 regime
  type (177 entities), Factbook institutional structure and regime forms.
- 34 pilot analytical classifications (all MASTER_SPEC examples + Mongolia,
  Kazakhstan); approved by the owner after review (status *reviewed*).
- Owner review: Siachen Glacier made a non-selectable minor area
  (242 selectable entities, 14 minor areas, 81 markers).
- Data access layer (`src/lib/data/atlasData.ts`) and integrity check
  (`npm run data:check`).
- Map colored by primary archetype; curated display names in labels and
  tooltip; tooltip and selection readout show the archetype.
- Archetype legend with counts; hover/focus fades other archetypes.

**Verification**
- `data:check` ✅ (also confirmed it reports injected errors), `typecheck` ✅
  `lint` ✅ `build` ✅ (all routes static).
- Headless Chromium (dev): tooltip shows "China — State Capitalism" and
  "Saudi Arabia — Resource-Rentier Economy"; legend hover dims other
  archetypes and clears on leave; Brazil selection shows name and archetype;
  Escape + reset clear the selection.
- Production server at 1440×900 and 1024×768: zero console errors, no failed
  requests, dev hook absent; screenshots reviewed.

## Known issues

- Vercel project not yet created (requires the owner's account).
- Only 34 of 242 entities have analytical classifications; the rest are
  *Unclassified* until Phase 6.
- At tablet size the open legend covers part of the Americas (it can be
  collapsed); responsive layout is planned for Phase 8.
- Regime forms (one-party, military-led, ruling monarchy) come only from the
  Factbook's wording; e.g. the military governments of the Sahel are not yet
  tagged. Analytical tags will be added in Phase 6.
- Entities are clickable only on the map; keyboard/search access comes in Phase 5.
- Automated browser checks live in a scratch script; a committed Playwright
  test suite is planned for Phase 8.
