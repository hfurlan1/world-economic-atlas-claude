# Data Sources

This file records every source, indicator, reference year, known
limitation and the update procedure.

## Imported data

### Boundaries — Natural Earth

| Item | Value |
|---|---|
| Dataset | Admin 0 – Countries, 1:10m |
| Version | v5.1.2 (pinned) |
| License | Public domain |
| Source | <https://www.naturalearthdata.com/> (files from the official GitHub repository `nvkelso/natural-earth-vector`) |
| Processing | `npm run data:geo` → `scripts/geo/build-boundaries.mjs` (simplified to 5% of vertices with mapshaper) |
| Outputs | `public/data/geo/boundaries.geojson`, `public/data/geo/label-points.geojson`, `src/data/geo/boundary-index.json` |

Notes and limitations:

- Natural Earth draws boundaries *de facto*. Its names and sovereignty labels
  (e.g. listing Somaliland as a sovereign country) are **not** used as the
  project's classification. Sovereignty status, parent state and display
  names will come from the project's entity registry (Phase 2).
- The `areaKm2` field in the boundary index is computed from simplified
  geometry. It drives display logic only and is **not** a statistic.
- Label positions use Natural Earth's `LABEL_X` / `LABEL_Y`.

**Update procedure:** change `NE_VERSION` in the script, run
`npm run data:geo`, review the console summary and the map, commit the outputs.

### Map label fonts

Noto Sans Regular / Medium glyphs (SIL Open Font License) from
protomaps/basemaps-assets, in `public/fonts/glyphs/` with the license file.

## Planned sources

| Source | Use | Access |
|---|---|---|
| [World Bank Open Data](https://data.worldbank.org/) | Population, GDP, GDP per capita, GDP growth, sector shares | Public API (`api.worldbank.org`), no key |
| [UNDP HDR](https://hdr.undp.org/data-center) | Human Development Index | Public CSV download |
| [IMF](https://www.imf.org/en/Data) | Macroeconomic fallback / outlook | Public DataMapper API, no key |
| [V-Dem](https://www.v-dem.net/) | Political regime classification | Dataset download (access to be configured) |

## Rules

- Every quantitative indicator stores **value, unit, reference year, source
  and data status**.
- Years are never mixed silently; each indicator shows its own year.
- Missing values are shown as *Data unavailable* — never estimated or invented.
- Project-made analytical classifications are labelled as such and carry a
  rationale and review date.
