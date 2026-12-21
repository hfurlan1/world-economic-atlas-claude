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
  - 243 selectable entities: the 242 Natural Earth 1:50m entities + Gibraltar.
  - Leased areas merged into the host state (sovereignty stays with the
    host): Baikonur → Kazakhstan, Guantanamo Bay → Cuba.
  - 13 minor areas drawn as neutral land but not selectable (UN buffer zone
    in Cyprus, UK sovereign base areas, Bir Tawil, uninhabited or disputed
    islets/banks). *To be reviewed with the owner in Phase 2.*
  - French overseas departments remain part of France (legally correct).
- **Camera framing:** each entity has precomputed bounds that ignore small
  far-away parts (France frames Europe, not French Guiana) and handle the
  antimeridian (Fiji, Russia).
- **Small entities:** 82 entities under 12,000 km² get a point marker so they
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
