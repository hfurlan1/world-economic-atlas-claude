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
Phase 6: the other 208 entities, reviewed and approved by the owner on 2026-12-21.

**Classification evidence** (`npm run data:evidence` →
`docs/reviews/classification-evidence.csv`, review aid; not shown on the site):
World Bank WDI `TX.VAL.FUEL.ZS.UN`, `TX.VAL.MMTL.ZS.UN`, `TX.VAL.FOOD.ZS.UN`,
`TX.VAL.AGRI.ZS.UN`, `TX.VAL.MANF.ZS.UN` (shares of merchandise exports),
`NY.GDP.TOTL.RT.ZS` (natural-resource rents), `ST.INT.RCPT.XP.ZS` (tourism
receipts, % of exports; the 2019 value is also kept because of the pandemic
collapse), `BX.TRF.PWKR.DT.GD.ZS` (remittances), `DT.ODA.ODAT.GN.ZS` (net ODA),
`NE.TRD.GNFS.ZS` (trade), `NV.IND.MANF.ZS` (manufacturing), `TX.VAL.TECH.MF.ZS`
(high-technology exports), `BX.GSR.INSF.ZS` (insurance and financial services),
the World Bank income groups, and the Factbook's "Exports - commodities".
Same year window as the indicators (latest year from 2015). Known limitation:
non-monetary gold is often missing from the export-composition shares, so
gold exporters (Burkina Faso, Mali, Ghana) show shares that do not add up;
the Factbook commodity list is used to cross-check.

### Map label fonts

Noto Sans Regular / Medium glyphs (SIL Open Font License) from
protomaps/basemaps-assets, in `public/fonts/glyphs/` with the license file.

### Quantitative indicators

Built by `npm run data:indicators` → `scripts/data/build_indicators.py`
(Python standard library only). Outputs:

- `src/data/indicators/indicators.json` — the 8 **core** indicators (map, filters, side panel);
- `src/data/indicators/profile-indicators.json` — 19 **profile** indicators (full profile pages only, read on the server; TD-020).

Core indicators:

| Indicator | Source | Code | Unit |
|---|---|---|---|
| Population | World Bank WDI | `SP.POP.TOTL` | people |
| Nominal GDP | World Bank WDI | `NY.GDP.MKTP.CD` | current US$ |
| GDP per capita | World Bank WDI | `NY.GDP.PCAP.CD` | current US$ |
| GDP growth | World Bank WDI | `NY.GDP.MKTP.KD.ZG` | annual %, constant prices |
| Agriculture / industry / services share of GDP | World Bank WDI | `NV.AGR.TOTL.ZS`, `NV.IND.TOTL.ZS`, `NV.SRV.TOTL.ZS` | % of GDP (value added) |
| Human Development Index | UNDP, Human Development Report 2026 (composite indices time series) | `hdi_YYYY` | index 0–1 |
| Fallback for population, GDP, GDP per capita, growth | IMF World Economic Outlook (DataMapper API) | `LP`, `NGDPD`, `NGDPDPC`, `NGDP_RPCH` | converted to the units above |

Profile indicators (all World Bank WDI):

| Indicator | Code | Unit | Entities with a value |
|---|---|---|---|
| Population growth | `SP.POP.GROW` | annual % | 216 |
| Urban population | `SP.URB.TOTL.IN.ZS` | % of population | 216 |
| Life expectancy at birth | `SP.DYN.LE00.IN` | years | 216 |
| Inflation, consumer prices | `FP.CPI.TOTL.ZG` | annual % | 190 |
| Unemployment (ILO modelled) | `SL.UEM.TOTL.ZS` | % of labour force | 186 |
| Manufacturing, value added | `NV.IND.MANF.ZS` | % of GDP | 196 |
| Exports / imports of goods and services | `NE.EXP.GNFS.ZS`, `NE.IMP.GNFS.ZS` | % of GDP | 188 |
| Personal remittances received | `BX.TRF.PWKR.DT.GD.ZS` | % of GDP | 187 |
| Foreign direct investment, net inflows | `BX.KLT.DINV.WD.GD.ZS` | % of GDP | 200 |
| Net official development assistance received | `DT.ODA.ODAT.GN.ZS` | % of GNI | 138 (latest 2023) |
| Total natural resource rents | `NY.GDP.TOTL.RT.ZS` | % of GDP | 210 (latest 2021) |
| International tourism receipts | `ST.INT.RCPT.XP.ZS` | % of total exports | 169 (latest 2019) |
| High-technology exports | `TX.VAL.TECH.MF.ZS` | % of manufactured exports | 184 |
| Fuel / ores and metals / food / agricultural raw materials / manufactures exports | `TX.VAL.FUEL.ZS.UN`, `TX.VAL.MMTL.ZS.UN`, `TX.VAL.FOOD.ZS.UN`, `TX.VAL.AGRI.ZS.UN`, `TX.VAL.MANF.ZS.UN` | % of merchandise exports | 184 |

Snapshot used: World Bank WDI updated **2026-12-16**; HDR 2026 (HDI up to 2025).

**Rules**

- **Latest year per indicator**, searched from 2015 to 2025. Values older
  than 2015 are treated as unavailable. Each value keeps its own year, so a
  country may show 2025 population and 2018 GDP (e.g. Yemen) — the year is
  always displayed.
- **Sector shares** come from the latest year in which all three are
  reported, so they describe one economy at one time. They do **not** sum to
  100 %: World Bank value added excludes net taxes on products.
- **Export composition** (the five product groups) also comes from one common
  year. The groups do not sum to 100 %: some goods are not classified in them.
- **Tourism receipts** skip 2020–2021 (pandemic collapse of travel); the
  latest usable year in this release is 2019.
- **IMF fallback** only when the World Bank has no value since 2015 (currently
  Taiwan, Eritrea, Liechtenstein for some indicators), using years up to 2024
  only, because recent WEO years can be projections. The value is labelled
  with the IMF as its source and a note.
- No value is interpolated, estimated or copied from another entity.
  Entities without an ISO code (Northern Cyprus, Somaliland, Ashmore and
  Cartier, Christmas and Cocos Islands) show *Data unavailable*.

**Coverage (242 entities):** population 217, GDP 214, GDP per capita 214,
growth 214, sector shares 200, HDI 193. North Korea has population only;
Vatican City has no data.

**Terms:** World Bank data is published under CC BY 4.0. UNDP HDR and IMF
data may be reused with attribution under their terms of use. Each value in
the interface names its source.

**Update procedure:** run `npm run data:indicators -- --refresh` (downloads
everything again), then `npm run data:check`, review the summary printed by
the script and the Git diff, and commit. When UNDP publishes a new report,
update `HDR_URL` and `HDR_EDITION` in the script; extend `LAST_YEAR` each year.

### Trade lists

Built by `npm run data:trade` → `scripts/data/build_trade.py` (Python standard
library; reuses the pinned Factbook snapshot of the registry, commit `144d697`).
Output: `src/data/trade/trade.json`.

| Factbook field | Stored as | Entities with a list |
|---|---|---|
| Exports - commodities | up to 5 goods, by value | 232 (1 undated) |
| Exports - partners | up to 5 partners with % share | 230 |
| Imports - commodities | up to 5 goods, by value | 232 (3 undated) |
| Imports - partners | up to 5 partners with % share | 230 |

Notes and limitations:

- Each list keeps the year the Factbook gives ("(2023)"); lists without one
  are marked *year not stated by source*. Years range from 2012 (Western
  Sahara) to 2023.
- Partner names are kept as the Factbook writes them ("USA", "Bahamas, The").
  Shares are the Factbook's rounded percentages; "0%" means under 0.5 %.
  Where the source gives no share (Monaco, Guernsey, Jersey, the Isle of Man), the share
  is null and shown as *share not stated*.
- Entities without a resident economy (Antarctica, uninhabited islands) have
  no lists and show *Not reported by the source*.

**Update procedure:** after changing the Factbook commit in `build_registry.py`,
run `npm run data:trade`, then `npm run data:check`, review the Git diff and commit.

## Rules

- Every quantitative indicator stores **value, unit, reference year, source
  and data status**.
- Years are never mixed silently; each indicator shows its own year.
- Missing values are shown as *Data unavailable* — never estimated or invented.
- Project-made analytical classifications are labelled as such and carry a
  rationale and review date.
