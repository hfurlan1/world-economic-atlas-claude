# Development Log

## Current status

**Phases 0–8 complete, merged into `main` and deployed** at
<https://world-economic-atlas-claude.vercel.app/>. Every push to `main` is
published automatically by Vercel.

## Phase plan

| Phase | Goal | Status |
|---|---|---|
| 0 | Foundation: project skeleton, design tokens, documentation | ✅ Done |
| 1 | Interactive map: hover, selection, zoom, reset, small territories | ✅ Done |
| 2 | Data model and taxonomy; pilot classifications; archetype colors and legend | ✅ Done |
| 3 | Indicator pipeline (World Bank, UNDP) with source/year/status | ✅ Done |
| 4 | Country side panel | ✅ Done |
| 5 | Combined filters, reset, counts, active-filter summary | ✅ Done |
| 6 | Complete classification of all entities (owner review) | ✅ Done |
| 7 | Expanded profile, sector charts, methodology page | ✅ Done |
| 8 | Responsiveness, accessibility, performance, production release | ✅ Done (deployment pending owner) |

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

### 2026-12-21 — Phase 3: Indicator pipeline

**Done**
- `npm run data:indicators` (`scripts/data/build_indicators.py`): eight
  indicators for all 242 entities from the World Bank WDI (release
  2026-12-16), UNDP HDR 2026 (HDI 2025) and the IMF WEO as fallback.
- Every value stores value, reference year, source and status; gaps are
  explicit (*Data unavailable*). Rules in DATA_SOURCES.md and TD-014.
- Indicator definitions (`src/config/indicators.ts`), formatting
  (`src/lib/format/indicators.ts`), data access (`getIndicators`), and
  `data:check` rules for indicators.
- Reusable `IndicatorList` component; the temporary selection box (moved to
  the top right) shows the five main indicators with year and source.

**Problems found and fixed**
- The IMF API refused the script's custom User-Agent (HTTP 403); the default
  one is accepted.
- `data:check` flagged Monaco's GDP per capita (~$312,000) as out of range;
  the value is genuine, so the plausibility limit was raised.
- The selection box overlapped the legend; moved to the right, where the
  Phase 4 side panel will sit.

**Verification**
- `data:check` ✅ `typecheck` ✅ `lint` ✅ `build` ✅.
- Headless Chromium (dev): Brazil shows 213 million / $2.28 trillion /
  $10,713 / HDI 0.798 / +2.3% with 2025 and source; Taiwan shows IMF 2024
  values and *Data unavailable* for HDI; North Korea shows population only;
  Yemen shows GDP with year 2018. No console errors.
- Production server at 1440×900 and 1024×768: no console errors, no failed
  requests.

### 2026-12-21 — Phase 4: Country side panel

**Done**
- `CountryPanel` replaces the temporary selection box: flag, name, official
  name, legal status with a clickable parent state, capital, continent,
  subregion; primary and secondary archetypes with review status; main
  indicators with year and source; political regime, regime forms and
  institutional structure; economic system, productive structure, rationale and
  sector-share bars. Close button and Escape close it.
- Camera leaves room for the panel when framing the selection (TD-015).
- Flags from `flag-icons`, copied at build time (TD-016).
- "Older data" mark for values at least four years older than the snapshot.
- Rationales cleaned of internal notes (references to MASTER_SPEC and review
  steps) now that they are shown to users.
- Disabled "Full profile — soon" button (expanded profile is Phase 7).

**Verification**
- `data:check` ✅ `typecheck` ✅ `lint` ✅ `build` ✅.
- Headless Chromium (dev, 1440×900 and 1024×768): Brazil, Greenland (parent
  link → Denmark selected), Yemen (three "older data" marks, sector bars),
  Western Sahara (no flag, all indicators unavailable), Taiwan (IMF values,
  limited recognition), North Korea (one-party state, gaps); selected entity
  stays left of the panel; close button and Escape work; no console errors
  or failed requests.
- Production server: panel opens, flag image loads, Escape closes, no errors.
- Fixed during testing: the close button overlapped scrolled content; an
  "unclassified" sentence appeared twice.

### 2026-12-21 — Phase 5: Combined filters and search

**Done**
- *Explore* panel on the left (`src/components/explore/`), replacing the
  floating legend: name search, "Showing X of 242 entities", reset-all, four
  filter groups (economic archetype, political system = regime type +
  institutional structure, economic system, productive structure), active
  filter chips, the map's color layer and the data reference dates. It can be
  hidden and reopened.
- The archetype group is also the legend: hovering an item highlights that
  archetype on the map, ticking it filters. Optional "also match secondary
  archetypes".
- Filter rules (TD-017): OR within a group, AND between groups; each option
  shows how many entities it would add given the other groups ("faceted"
  counts); options with no match are faded but stay usable.
- Entities outside the filters are faded on the map and their tooltip says
  *Outside current filters*; they stay clickable.
- Search by name, alternative name or ISO code, ignoring case and accents
  ("cote" finds Côte d'Ivoire); keyboard: arrows, Enter, Escape.
- Camera reserves room for both panels, also for the world view (TD-018);
  map controls move left of the country panel instead of hiding behind it.
- First unit tests (`npm test`, Node.js test runner): 9 tests of the filter logic.

**Verification**
- `data:check` ✅ `typecheck` ✅ `lint` ✅ `test` (9/9) ✅ `build` ✅.
- Headless Chromium, dev and production, 1440×900 and 1024×768: rentier → 4,
  plus secondary → 5, AND closed autocracy → 3 (Saudi Arabia shown, Norway
  faded); faceted counts; chip removal; reset restores 242; legend hover;
  search with accents, ISO code, no-result message, Enter selects and frames the
  entity; Escape clears the search without closing the panel; hide/reopen
  panel; no console errors or failed requests.
- Fixed during testing: active-filter chips at the top pushed the list down,
  so the pointer landed on another archetype after a click (chips moved to the
  bottom of the panel); map controls were hidden behind the country panel.

### 2026-12-21 — Phase 6: Classification of all entities

**Done**
- Owner decisions (MASTER_SPEC v1.2): archetype 04 is now *Tourism-Dependent
  Economy* (small non-island economies included) and archetype 11 is *Aid- and
  Remittance-Dependent Economy*; IDs renamed to `tourism-dependent` and
  `aid-remittance-dependent`.
- Evidence table for every entity (`npm run data:evidence`,
  `docs/reviews/classification-evidence.csv`): 13 World Bank indicators tied
  to the archetype criteria, income groups and Factbook export commodities.
- 208 new analytical records (`provisional`): 195 classified and 13
  documented as *Unclassified* with the reason (uninhabited territories,
  Antarctica, entities without separate sourced data). Every entity now has a
  record; the panel shows the reason for unclassified ones.
- Review document with the 58 judgement calls and their alternatives:
  `docs/reviews/PHASE6_CLASSIFICATION_REVIEW.md`.
- `data:check` now validates unclassified records and reports classified,
  provisional and unclassified counts.
- Owner review (2026-12-21): the 58 judgement calls were presented in five
  groups with alternatives; the owner approved all 208 records as proposed
  (status `reviewed`).

**Verification**
- `data:check` ✅ (242 entities, 229 classified, 195 provisional, 13
  unclassified), `typecheck` ✅ `lint` ✅ `test` ✅ `build` ✅.
- Headless Chromium: legend counts add up to 242; panels of Montserrat and
  Antarctica show the unclassified reason; Andorra and Macau show the widened
  archetype 04; El Salvador shows archetype 11; filter by archetype 11 → 41
  entities; no console errors.

### 2026-12-21 — Phase 7: Expanded profile, charts and methodology

**Done**
- Owner decision: strengths and vulnerabilities are generated from data with
  transparent rules; Historical Context is shown as *planned* and will be
  written by region with owner review (TD-022).
- Data: 19 more World Bank indicators (demography, prices and jobs,
  manufacturing, trade openness and composition, remittances, FDI, aid,
  resource rents, tourism, high-tech exports) in a server-only
  `profile-indicators.json` (TD-020); main export/import goods and partners
  from the CIA World Factbook (`npm run data:trade`, `trade.json`).
  `data:check` validates both, with ranges defined in `src/config/indicators.ts`.
- Full profile at `/country/[id]` for all 242 entities, pre-rendered at build
  time, with the eight MASTER_SPEC sections, a table of contents, Recharts bar
  charts (sector value added, export composition) and partner-share bars
  (TD-021). The side panel's *Full profile* button now opens it.
- 16 structural-note rules (`src/config/structuralNotes.ts`) with 8 unit tests;
  each note shows value, year, source and threshold.
- Methodology page (`/about`) generated from the configuration: three kinds of
  information, the dimensions, the archetypes with criteria and counts, every
  indicator with its source series, every structural rule, sources, limitations.
- The selected country is kept in the URL (`/?country=CHL`): shareable, and
  *Back to map* / the browser's Back button return with it selected (TD-023).
- Fixed: returning to the map by client navigation raised *Style is not done
  loading* (map effects now wait for the re-created map instance).

**Verification**
- `data:check` ✅ (8 core + 19 profile indicators, trade profiles),
  `test` ✅ (17), `typecheck` ✅ `lint` ✅ `build` ✅ (248 static pages,
  242 profiles). Profile data is absent from the browser bundles.
- Headless Chromium, dev and production, 1440×900 and 1024×768: Brazil,
  Nigeria, Greenland, Montserrat and Antarctica profiles render all 8 sections;
  charts show 8 bars where data exists and a *Data unavailable* message
  otherwise; tooltip shows the definition; Nigeria lists fuels, inflation and
  life expectancy as vulnerabilities; unknown id → not-found page; map → profile → back keeps Chile selected; `/?country=JPN`
  opens Japan; Greenland's profile links to Denmark's; methodology lists 12
  archetype entries, 27 indicators, 16 rules; filter regression checks pass;
  no console errors.

### 2026-12-21 — Phase 8: Responsiveness, accessibility, tests, release preparation

**Done**
- Three layout modes (TD-024): wide; compact (tablets: selecting a country
  folds the explore panel); phone (explore panel as an overlay, country panel
  as an expandable bottom sheet, short navigation labels). The camera leaves
  room for a bottom sheet.
- Accessibility (TD-025): `ink-faint` raised to reach 4.5:1 contrast; skip link;
  keyboard order search → map → panel; focusable panel scroll area.
- End-to-end suite (TD-026): 20 Playwright tests (`npm run test:e2e`) covering
  the map, filters, search, URL selection, profiles, methodology, axe audits
  and tablet/phone layouts.
- Performance baseline with Lighthouse (TD-027).
- Release preparation: Node ≥ 22.6 in `engines`; deployment steps in README.

**Verification**
- `data:check` ✅ `test` ✅ (17) `typecheck` ✅ `lint` ✅ `build` ✅
  `test:e2e` ✅ (20/20, three consecutive runs).
- axe: 0 violations on map, map + panel, profile and methodology (before: 1–2
  rules failing per page, contrast and a non-focusable scroll area).
- Lighthouse accessibility 100 and SEO 100 on all three pages.
- Headless Chromium at 1440×900, 1180×820, 820×1180 and 390×844: no horizontal
  overflow, panels inside the viewport, no console errors.

### 2026-12-22 — Production deployment

**Done**
- `vercel.json` declares a single Next.js app (TD-028); merged into `main`.
- The owner imported the repository in Vercel (choosing *Import single project*
  for the Next.js app, not "Services"). Live at
  <https://world-economic-atlas-claude.vercel.app/>.

**Verification**
- The full end-to-end suite (20 tests: map, filters, search, URL selection,
  profiles, methodology, axe audits, tablet and phone layouts) run against the
  live site: 20/20 passed. No console errors.

## Known issues

- Vercel project not yet created (requires the owner's account).
- Metadata text (10–11 px) is small on phones; Lighthouse counts about half of
  the profile's text as below 12 px.
- On a portrait phone the world view is slightly wider than the screen
  (a MapLibre Mercator limit, TD-024).
- The side panel does not list main exports and imports; they are on the full
  profile (keeping the trade file out of the map's JavaScript, TD-020).
- Historical Context is a planned section (to be written by region and reviewed
  by the owner).
- An unknown profile id shows the not-found page (noindex), but its HTTP
  status can be 200 instead of 404 (TD-021).
- Regime forms (one-party, military-led, ruling monarchy) come only from the
  Factbook's wording; e.g. the military governments of the Sahel are not yet
  tagged. Analytical regime-form tags are not yet added.
- Filters are not kept in the URL (only the selected country is).
- The bottom sheet is expanded with a button; dragging it is not supported.
