#!/usr/bin/env python3
"""
Builds the evidence table used to make and review the analytical
classifications (economic archetypes, productive structure).

Usage (from the project root):  npm run data:evidence
                           or:  python3 scripts/data/build_evidence.py [--refresh]

The archetypes are analytical judgements (TAXONOMY.md), but each judgement
must rest on observable structure. This script gathers, for every entity,
the indicators that the archetype criteria refer to:

  - World Bank WDI: export composition (fuels, ores and metals, food,
    agricultural raw materials, manufactures), total natural-resource rents,
    international tourism receipts, workers' remittances, net official
    development assistance (ODA), trade openness, manufacturing share,
    high-technology exports, financial services exports, and the World Bank
    income group.
  - CIA World Factbook (same pinned version as the registry): main export
    commodities, as a qualitative cross-check and for territories the World
    Bank does not cover.

Each value keeps its own year (latest year from MIN_YEAR, see
build_indicators.py). Tourism receipts also keep the 2019 value, because
the 2020–2021 pandemic collapse would otherwise hide tourism economies.

Output (committed, for review; not read by the website):
  - docs/reviews/classification-evidence.csv
"""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_indicators import CODE_ALIASES, FIRST_YEAR, LAST_YEAR, MIN_YEAR, WB_URL, fetch  # noqa: E402
from build_registry import factbook_field, load_factbook  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
ENTITIES = ROOT / "src" / "data" / "entities" / "entities.json"
OVERRIDES = ROOT / "scripts" / "data" / "entity-overrides.json"
OUTPUT = ROOT / "docs" / "reviews" / "classification-evidence.csv"

COUNTRY_META_URL = "https://api.worldbank.org/v2/country?format=json&per_page=400"

# Column name → WDI code. All values are percentages.
EVIDENCE_INDICATORS = {
    "fuelExportsPct": "TX.VAL.FUEL.ZS.UN",  # % of merchandise exports
    "oresMetalsExportsPct": "TX.VAL.MMTL.ZS.UN",  # % of merchandise exports
    "foodExportsPct": "TX.VAL.FOOD.ZS.UN",  # % of merchandise exports
    "agriRawExportsPct": "TX.VAL.AGRI.ZS.UN",  # % of merchandise exports
    "manufExportsPct": "TX.VAL.MANF.ZS.UN",  # % of merchandise exports
    "resourceRentsPctGdp": "NY.GDP.TOTL.RT.ZS",
    "tourismPctExports": "ST.INT.RCPT.XP.ZS",  # % of total exports
    "remittancesPctGdp": "BX.TRF.PWKR.DT.GD.ZS",
    "odaPctGni": "DT.ODA.ODAT.GN.ZS",
    "tradePctGdp": "NE.TRD.GNFS.ZS",
    "manufacturingPctGdp": "NV.IND.MANF.ZS",
    "highTechPctManufExports": "TX.VAL.TECH.MF.ZS",
    "financialPctServiceExports": "BX.GSR.INSF.ZS",  # insurance and financial services
}


def load_series(code: str, refresh: bool) -> dict[str, dict[int, float]]:
    raw = fetch(WB_URL.format(code=code, first=FIRST_YEAR, last=LAST_YEAR), f"wb-{code}.json", refresh)
    meta, rows = json.loads(raw)
    if meta["pages"] != 1:
        sys.exit(f"World Bank {code}: response has several pages; raise per_page")
    series: dict[str, dict[int, float]] = {}
    for row in rows:
        if row["value"] is None or not row["countryiso3code"]:
            continue
        entity = CODE_ALIASES.get(row["countryiso3code"], row["countryiso3code"])
        series.setdefault(entity, {})[int(row["date"])] = float(row["value"])
    return series


def latest_cell(series: dict[int, float] | None) -> str:
    if not series:
        return ""
    years = [year for year in series if MIN_YEAR <= year <= LAST_YEAR]
    if not years:
        return ""
    year = max(years)
    return f"{series[year]:.1f} ({year})"


def load_income_groups(refresh: bool) -> dict[str, str]:
    meta, rows = json.loads(fetch(COUNTRY_META_URL, "wb-country-metadata.json", refresh))
    groups = {}
    for row in rows:
        level = row["incomeLevel"]["value"]
        if level and level != "Aggregates":
            groups[CODE_ALIASES.get(row["id"], row["id"])] = level
    return groups


def main() -> None:
    refresh = "--refresh" in sys.argv
    entities = json.loads(ENTITIES.read_text("utf8"))["entities"]
    factbook_files: dict[str, str] = json.loads(OVERRIDES.read_text("utf8"))["factbookFiles"]
    series = {name: load_series(code, refresh) for name, code in EVIDENCE_INDICATORS.items()}
    income = load_income_groups(refresh)

    columns = ["id", "name", "sovereignty", "incomeGroup", *EVIDENCE_INDICATORS, "tourismPctExports2019", "factbookExports"]
    rows = []
    for entity_id, entity in sorted(entities.items(), key=lambda item: item[1]["name"]):
        code = entity_id if entity_id == "KOS" else entity["iso3"]
        row = {"id": entity_id, "name": entity["name"], "sovereignty": entity["sovereignty"], "incomeGroup": income.get(code or "", "")}
        for name in EVIDENCE_INDICATORS:
            row[name] = latest_cell(series[name].get(code or ""))
        tourism = series["tourismPctExports"].get(code or "", {})
        row["tourismPctExports2019"] = f"{tourism[2019]:.1f}" if 2019 in tourism else ""
        fb = load_factbook(factbook_files[entity_id]) if entity_id in factbook_files else {}
        row["factbookExports"] = factbook_field(fb.get("Economy", {}), "Exports - commodities") or ""
        rows.append(row)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf8") as file:
        writer = csv.DictWriter(file, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)

    print(f"✓ Evidence for {len(rows)} entities → {OUTPUT.relative_to(ROOT)}")
    for name in [*EVIDENCE_INDICATORS, "factbookExports"]:
        print(f"  {name:28} {sum(1 for row in rows if row[name]):3} entities")


if __name__ == "__main__":
    main()
