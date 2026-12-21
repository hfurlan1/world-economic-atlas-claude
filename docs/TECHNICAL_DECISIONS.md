# Technical Decisions

Each entry records a significant decision, the alternatives considered and
the reasoning. Newest entries at the bottom.

---

## TD-001 — Visual theme: dark editorial

- **Decision:** dark interface, as stated in MASTER_SPEC §3.
- **Context:** the visual reference (farflung.game) is a *light* vintage-paper
  design. The owner chose to follow the spec's dark direction and borrow the
  reference's *principles*: map-first layout, serif editorial typography,
  floating panels over the map, minimal chrome.
- **Alternative:** light paper theme closer to the reference. Rejected by owner.

## TD-002 — Framework versions

- **Decision:** Next.js 16.5 (App Router), React 19.3, Tailwind CSS 4.3,
  TypeScript 5 (strict mode), ESLint 10 — current stable releases.
- Next.js defaults kept: `cacheComponents` + `partialPrefetching` (Next 16's
  recommended rendering model). All pages are currently static.

## TD-003 — No external database; data as versioned files

- **Decision:** all entity, classification and indicator data stored as
  JSON/TypeScript files in the repository (MASTER_SPEC §2, §4).
- **Why:** free, simple, fully auditable through Git history, no secrets.
  Data access will go through a small module in `src/lib/data/` so a future
  database can replace the files without touching UI components.

## TD-004 — Boundaries: Natural Earth 1:10m, simplified; no basemap tiles

- **Decision:** country/territory polygons from Natural Earth admin-0
  **1:10m** (v5.1.2, public domain), simplified with mapshaper to 5% of
  vertices (weighted Visvalingam, `keep-shapes`), rendered directly by
  MapLibre over a plain ocean background. No tile provider, no API key.
  Output: ~550 KB (~190 KB compressed in transfer).
- **Why one scale:** a first attempt mixed 1:50m (large countries) with
  1:10m (small ones). Neighbouring borders then no longer matched (visible
  around Hong Kong / China). mapshaper simplifies the shared *topology*, so a
  single source keeps borders identical between neighbours.
- **Alternatives:** 1:110m (lacks Hong Kong, Macau, Singapore, Maldives…);
  1:50m only (outlines too coarse for small entities when zoomed);
  unsimplified 1:10m (13 MB); vector tiles (more infrastructure than the MVP
  needs); commercial tiles (paid, against MASTER_SPEC §9).
- **Stable IDs:** Natural Earth `ADM0_A3` (unique; `ISO_A3` is `-99` for
  France, Norway, Kosovo…). ISO codes come from the `_EH` fields.
- **Entity rules** (`scripts/geo/build-boundaries.mjs`):
  - 242 selectable entities: the 242 Natural Earth 1:50m entities + Gibraltar,
    minus Siachen Glacier (made a minor area in Phase 2, owner decision).
  - Leased areas merged into the host state (sovereignty stays with the
    host): Baikonur → Kazakhstan, Guantanamo Bay → Cuba.
  - 14 minor areas drawn as neutral land but not selectable (UN buffer zone
    in Cyprus, UK sovereign base areas, Bir Tawil, Siachen Glacier, uninhabited or disputed
    islets/banks). Reviewed with the owner in Phase 2.
  - French overseas departments remain part of France (legally correct).
- **Camera framing:** each entity has precomputed bounds that ignore small
  far-away parts (France frames Europe, not French Guiana) and handle the
  antimeridian (Fiji, Russia).
- **Small entities:** 81 entities under 12,000 km² get a point marker so they
  can be clicked at world zoom. When markers overlap, the one nearest to the
  cursor wins. A name search (Phase 5) will complete this.
- **Known limitation:** outlines become angular beyond zoom ~6. Automatic
  framing stops at zoom 5.5; manual zoom is capped at 8.

## TD-005 — Map rendered only in the browser

- **Decision:** MapLibre needs `window`/WebGL, so `WorldMap` is loaded with
  `next/dynamic` and `ssr: false` (`src/components/map/MapLoader.tsx`). The
  server-rendered page shows a loading state instead.
- MapLibre adds `position: relative` to its container, so the container is
  sized with `h-full w-full` rather than absolute positioning.

## TD-006 — Data pipeline in Python (proposed, Phase 3)

- **Proposal:** scripts in `scripts/` fetch World Bank / UNDP / IMF data and
  write JSON snapshots with value, unit, year, source and status. The web
  app never calls these APIs at runtime.
- **Why Python:** the owner already knows Python/pandas and can audit the
  pipeline. Outputs are committed, so Vercel never runs Python.

## TD-007 — MapLibre 6 worker file served from `public/vendor`

- **Problem:** MapLibre 6 loads a Web Worker from a separate file located
  next to its own module. Next.js bundles MapLibre elsewhere, so the worker
  was not found ("Worker failed to load").
- **Decision:** `scripts/copy-maplibre-worker.mjs` copies the worker into
  `public/vendor/` automatically before `dev` and `build` (npm `predev` /
  `prebuild` hooks), and `setWorkerUrl()` points to it with the MapLibre
  version as a cache-busting query string. The copy is not committed.

## TD-008 — Self-hosted map label glyphs

- **Decision:** MapLibre needs fonts in a special "glyph PBF" format for map
  labels. Noto Sans Regular and Medium (SIL Open Font License) are stored in
  `public/fonts/glyphs/` (Latin ranges only, ~550 KB), from
  protomaps/basemaps-assets. No external font server at runtime.
- The interface itself uses Inter / Source Serif 4; Noto Sans is visually
  close and only used inside the map canvas.

## TD-009 — Interaction model

- Hover and selection are MapLibre *feature states* applied to both the
  polygon and the label-point source (`src/lib/map/featureState.ts`).
- Clicking the ocean or pressing Escape clears the selection without moving
  the camera; the globe button clears it and returns to the world view.
- Rotation and pitch are disabled: this is a flat thematic atlas.
- `window.__atlasMap` is exposed in development builds only, for automated
  browser tests.

## TD-010 — Data model: registry, sourced and analytical classifications

- **Decision:** three layers of data files, all keyed by the entity ID
  (`ADM0_A3`): the **entity registry** (identity), **institutional
  classifications** (sourced, generated) and **analytical classifications**
  (project-made, hand-edited). Types in `src/types/atlas.ts`; vocabularies in
  `src/config/`; the interface reads data only through `src/lib/data/atlasData.ts`.
- **Why:** MASTER_SPEC §11–12 require separating official/institutional data
  from the project's own analysis. Generated and hand-edited files never mix,
  so re-running a script cannot overwrite curated work.
- **Alternatives:** one big file per country (simpler to read, but mixes
  sources and makes regeneration risky); TypeScript data modules (type-checked,
  but awkward to generate from Python).
- **Validation:** JSON imports are not type-checked by TypeScript, so
  `npm run data:check` (`scripts/data/check-data.mjs`) validates every value
  against the vocabularies in `src/config/`. It imports those `.ts` files
  directly with Node's built-in type stripping (`--experimental-strip-types`),
  so the vocabularies are defined once.

## TD-011 — Registry pipeline in Python with pinned sources

- **Decision:** `scripts/data/build_registry.py` builds the registry and the
  institutional classifications from UN M49, the CIA World Factbook and V-Dem
  v16, each pinned to a fixed commit. Implements TD-006 for these datasets.
- **V-Dem access:** v-dem.net is not reachable from the build environment; the
  dataset is read from V-Dem's official `vdemdata` GitHub package (R data file,
  read in Python with `pyreadr`). Only `v2x_regime` is extracted.
- **Curated overrides** live in `scripts/data/entity-overrides.json` and in
  `INSTITUTIONAL_OVERRIDES` inside the script, each with a reason.

## TD-012 — Fifth sovereignty status: limited recognition

- **Decision:** add `limited-recognition` (Kosovo, Taiwan, Palestine) to the
  four statuses in MASTER_SPEC §7. Unrecognized or disputed entities
  (Northern Cyprus, Somaliland, Western Sahara) are
  `other-non-sovereign`, with the internationally recognized state as parent
  where one exists.
- **Why:** treating these states as either fully sovereign or as territories
  would be inaccurate.

## TD-013 — Archetype colors through MapLibre "match" expressions

- **Decision:** the fill color of each entity is a `match` expression on the
  feature `id`, generated from the classifications when the style is built
  (`src/lib/map/thematicLayer.ts`). Hover and selection use lighter tints of
  the same hue. Legend highlighting uses a `dimmed` feature state that lowers
  opacity; Phase 5 filters will reuse it.
- **Why:** no need to regenerate the GeoJSON when a classification changes;
  colors come from one configuration (`src/config/taxonomy.ts`).
- Map labels use the registry display names through the same mechanism.
- **Palette limitation:** eleven categories cannot all be distinguished under
  colour-vision deficiency; the legend highlight, tooltip and selection panel
  always name the archetype (see TAXONOMY.md).

## TD-014 — Indicator snapshot: rules for years, fallbacks and gaps

- **Decision:** `scripts/data/build_indicators.py` downloads the World Bank,
  UNDP and IMF data and writes one committed snapshot,
  `src/data/indicators/indicators.json`. The site never calls these APIs.
- **Year rule:** latest year per indicator, between 2015 and 2025; each value
  carries its own year. *Alternative:* one common year for all countries —
  rejected, because it would discard the most recent data for most countries.
- **Sector shares** share one year per country so they can be compared.
- **IMF fallback** only where the World Bank has nothing (Taiwan above all),
  capped at 2024 to avoid IMF projections. *Alternative:* no fallback —
  rejected, Taiwan would show no GDP at all.
- **Downloads are cached** in `scripts/.cache/indicators`; `--refresh`
  forces a new download. The World Bank release date is stored in the file and
  exposed as the atlas's data reference date (`indicatorsUpdatedOn`).
- **Formatting** of values lives in `src/lib/format/indicators.ts`, separate
  from the components, so every panel formats numbers the same way.

## TD-015 — Country side panel floats over the map

- **Decision:** the panel (`src/components/panel/CountryPanel.tsx`) floats
  over the right side of the map instead of shrinking it. The camera adds the
  panel width (`src/config/layout.ts`) to its right padding when framing a
  selected entity, so the entity stays visible to the left of the panel. On
  maps narrower than twice the panel width this allowance is dropped.
- **Why:** the map keeps its size (no re-render or jump when the panel opens),
  and MASTER_SPEC §10 asks to "preserve the underlying map".
- Clicking the parent state in a territory's panel selects the parent.
- The full-screen profile button is shown as *soon* (Phase 7).

## TD-016 — Flags from the flag-icons package, copied at build time

- **Decision:** 4:3 SVG flags from `flag-icons` (MIT). `scripts/copy-flags.mjs`
  copies only the flags of registry entities into `public/flags/` before `dev`
  and `build` (like TD-007); the copies are not committed.
- **Alternatives:** emoji flags (not rendered on Windows); a flag CDN (external
  runtime dependency); committing all SVGs (≈1.6 MB of duplicated files).
- **Western Sahara** shows no flag: the only flag in common use is that of the
  Sahrawi Arab Democratic Republic, one party to the dispute
  (`flagCode: null` override). Entities without an ISO code show a neutral
  placeholder.

## TD-017 — Filter rules: OR within a group, AND between groups, faceted counts

- **Decision:** selecting several values of one group widens the result
  ("State Capitalism *or* State Socialism"); each active group narrows it
  ("… *and* closed autocracy"). Each option shows how many entities would match
  if it were selected, given the other groups. The rules are pure functions in
  `src/lib/filters/filterEntities.ts`, unit-tested with Node's built-in test
  runner (`npm test`), so no test framework dependency was added.
- **Alternatives:** AND inside a group (an entity has one primary archetype, so
  two archetypes would always give zero); plain totals instead of faceted counts
  (misleading once another group is active).
- Entities outside the filters are faded, not hidden: geography stays readable
  and every entity remains selectable. Unclassified entities have no economic
  system or productive structure, so those groups exclude them.

## TD-018 — Explore panel on the left; camera insets on both sides

- **Decision:** search, filters and legend live in one panel on the left
  (300 px, `EXPLORE_PANEL_WIDTH`); the archetype filter is the legend. The
  camera adds the widths of the open panels to its padding for both the world
  view and a selected entity (`src/lib/map/camera.ts`), dropping them when less
  than 40 % of the map would remain. Active-filter chips sit at the bottom of the
  panel so that ticking an option never shifts the list under the pointer.
- **Alternatives:** a separate legend plus a filter drawer (two overlapping
  floating boxes); a top filter bar (too many groups for one row).

## TD-019 — Classification evidence table and documented "unclassified" records

- **Decision:** analytical classifications are written by hand, but each one
  is checked against a generated evidence table (`scripts/data/build_evidence.py`
  → `docs/reviews/classification-evidence.csv`) of World Bank indicators that
  match the archetype criteria, plus the Factbook's export commodities. The
  table is committed for review; the website does not read it.
- Every entity now has an analytical record. Where no archetype can be
  justified, the record has `primaryArchetype: "unclassified"`, a null economic
  system, no productive structure and a rationale explaining why, which the
  panel shows.
- **Alternatives:** automatic classification by thresholds (rejected: the
  archetypes are analytical judgements and many economies sit between two;
  thresholds are used only as rules of thumb, listed in TAXONOMY.md); leaving
  such entities without a record (rejected: users could not tell "not done yet"
  from "cannot be classified").
- Archetype IDs were renamed together with the owner's renaming of archetypes
  04 and 11 (v1.2), so IDs keep describing their content.

