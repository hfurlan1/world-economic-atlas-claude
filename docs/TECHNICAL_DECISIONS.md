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

## TD-004 — Boundaries: Natural Earth 1:50m, no basemap tiles

- **Decision:** country/territory polygons from Natural Earth admin-0
  (1:50m, public domain), rendered directly by MapLibre over a plain ocean
  background. No tile provider, no API key.
- **Alternatives:** 1:110m (too coarse — lacks Hong Kong, Macau, Singapore,
  Maldives, most territories); 1:10m (13 MB — too heavy for the browser);
  commercial vector tiles (paid, against MASTER_SPEC §9).
- **Known quirks to handle in Phase 1:** some features have `ISO_A3 = -99`
  (France, Norway, Kosovo, Somaliland, N. Cyprus…), so a stable internal
  ID will be derived from `ADM0_A3`. French overseas departments are part of
  France's polygon (legally correct). Microstates need point markers.

## TD-005 — Map rendered only in the browser

- **Decision (for Phase 1):** MapLibre needs `window`/WebGL, so the map
  component will be loaded with `next/dynamic` and `ssr: false` inside a
  Client Component, per the Next.js 16 lazy-loading guide.

## TD-006 — Data pipeline in Python (proposed, Phase 3)

- **Proposal:** scripts in `scripts/` fetch World Bank / UNDP / IMF data and
  write JSON snapshots with value, unit, year, source and status. The web
  app never calls these APIs at runtime.
- **Why Python:** the owner already knows Python/pandas and can audit the
  pipeline. Outputs are committed, so Vercel never runs Python.
