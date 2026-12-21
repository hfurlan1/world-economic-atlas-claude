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
  names come from the project's entity registry.
- The `areaKm2` field in the boundary index is computed from simplified
  geometry. It drives display logic only and is **not** a statistic.
- Label positions use Natural Earth's `LABEL_X` / `LABEL_Y`.

**Update procedure:** change `NE_VERSION` in the script, run
`npm run data:geo`, review the console summary and the map, commit the outputs.

### Entity registry and institutional classifications

Built by `npm run data:registry` → `scripts/data/build_registry.py`
(Python; requires `pip install -r scripts/requirements.txt` for the V-Dem file).
Every input is pinned to a fixed version; downloads are cached in `scripts/.cache/`.

| Source | Used for | Version | License |
|---|---|---|---|
| UN M49 standard, via [lukes/ISO-3166-Countries-with-Regional-Codes](https://github.com/lukes/ISO-3166-Countries-with-Regional-Codes) | Continent, subregion | commit `145f1ad` | CC BY-SA 4.0 (dataset), UN M49 is public |
| [CIA World Factbook](https://www.cia.gov/the-world-factbook/), via [factbook/factbook.json](https://github.com/factbook/factbook.json) | Capital, official name, government type → institutional structure, regime-form tags | commit `144d697` (2026-09-11) | Public domain |
| [V-Dem dataset](https://www.v-dem.net/data/the-v-dem-dataset/) v16, via the official [vdemdata](https://github.com/vdeminstitute/vdemdata) package | Regime type (`v2x_regime`, Regimes of the World), latest year = 2025 | v16, commit `f4dd269` | CC BY-SA 4.0 — cite: Coppedge et al., *V-Dem Dataset v16*, Varieties of Democracy Project |
| `scripts/data/entity-overrides.json` | Curated display names, sovereignty status, parent states, notes, multi-capital cases, Factbook file mapping | — | Project |

Notes and limitations:

- **Coverage:** V-Dem covers 177 of the 242 entities. Microstates it does not
  cover (e.g. Andorra, Monaco, most Caribbean and Pacific island states) show
  *Data unavailable*; non-sovereign entities show *Not applicable* unless V-Dem
  codes them separately (Hong Kong, Somaliland, Palestine/West Bank).
- **Factbook wording** is mapped to the project vocabulary by keyword rules plus
  documented overrides (`INSTITUTIONAL_OVERRIDES` in the script). The original
  wording is kept in `sourceText`.
- Capitals are the Factbook text up to the first ";" without parentheses;
  entities with several capitals are curated by hand.
- Natural Earth assigns Australia's ISO codes to Ashmore and Cartier Islands and
  to the Australian Indian Ocean Territories; the registry sets them to null.

**Update procedure:** change the pinned commit constants at the top of
`build_registry.py`, delete `scripts/.cache/`, run `npm run data:registry`,
then `npm run data:check`, review the Git diff and commit.

### Analytical classifications

`src/data/classifications/analytical.json` is written by hand following
[TAXONOMY.md](TAXONOMY.md). These are **project-made analytical
classifications**, not official data; each carries a rationale, status and
review date. Phase 2 pilot: 34 entities, reviewed and approved by the owner on 2026-12-21.

### Map label fonts

Noto Sans Regular / Medium glyphs (SIL Open Font License) from
protomaps/basemaps-assets, in `public/fonts/glyphs/` with the license file.

## Planned sources

| Source | Use | Access |
|---|---|---|
| [World Bank Open Data](https://data.worldbank.org/) | Population, GDP, GDP per capita, GDP growth, sector shares | Public API (`api.worldbank.org`), no key |
| [UNDP HDR](https://hdr.undp.org/data-center) | Human Development Index | Public CSV download |
| [IMF](https://www.imf.org/en/Data) | Macroeconomic fallback / outlook | Public DataMapper API, no key |

## Rules

- Every quantitative indicator stores **value, unit, reference year, source
  and data status**.
- Years are never mixed silently; each indicator shows its own year.
- Missing values are shown as *Data unavailable* — never estimated or invented.
- Project-made analytical classifications are labelled as such and carry a
  rationale and review date.
