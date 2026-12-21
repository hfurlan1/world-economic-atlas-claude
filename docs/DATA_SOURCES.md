# Data Sources

No data has been imported yet. This file will record every source,
indicator, reference year, known limitation and the update procedure.

## Planned sources

| Source | Use | Access |
|---|---|---|
| [Natural Earth](https://www.naturalearthdata.com/) admin-0, 1:50m | Country and territory boundaries | Public domain; via the official GitHub repository |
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
