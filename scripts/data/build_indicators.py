#!/usr/bin/env python3
"""
Builds the quantitative indicator snapshot.

Usage (from the project root):  npm run data:indicators
                           or:  python3 scripts/data/build_indicators.py [--refresh]

Sources:
  - World Bank, World Development Indicators (public API, no key)
  - UNDP Human Development Report 2026, composite indices time series (CSV)
  - IMF World Economic Outlook via the DataMapper API — fallback only, for
    entities with no recent World Bank value (e.g. Taiwan)

Rules (MASTER_SPEC §11, DATA_SOURCES.md):
  - Each value keeps its own reference year, source and status.
  - The latest available year is used, but never older than MIN_YEAR.
  - The three sector shares always come from one common year.
  - Missing values are stored as "unavailable" — never estimated here.

Output (committed; the website never calls these APIs):
  - src/data/indicators/indicators.json          (main indicators and sector shares; used by the map)
  - src/data/indicators/profile-indicators.json  (profile-only indicators; used by the profile pages)

API responses are cached in scripts/.cache/indicators; pass --refresh to
download them again (e.g. when the World Bank publishes an update).
"""

from __future__ import annotations

import csv
import io
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / "scripts" / ".cache" / "indicators"
ENTITIES = ROOT / "src" / "data" / "entities" / "entities.json"
OUTPUT = ROOT / "src" / "data" / "indicators" / "indicators.json"
# Profile-only indicators: read on the server when the country profile pages are built,
# so they do not add to the map's download (TD-020).
PROFILE_OUTPUT = ROOT / "src" / "data" / "indicators" / "profile-indicators.json"
CORE_INDICATORS = ("population", "gdp", "gdpPerCapita", "gdpGrowth", "agricultureShare", "industryShare", "servicesShare", "hdi")

FIRST_YEAR, LAST_YEAR = 2015, 2025
# Values older than this are treated as unavailable: too old to describe the present economy.
MIN_YEAR = 2015
# IMF figures for recent years can be projections; only years up to this one are used.
IMF_LAST_YEAR = 2024

WB_URL = "https://api.worldbank.org/v2/country/all/indicator/{code}?format=json&per_page=20000&date={first}:{last}"
HDR_URL = "https://hdr.undp.org/sites/default/files/2026_HDR/HDR26_Composite_indices_complete_time_series.csv"
HDR_EDITION = "HDR 2026"
IMF_URL = "https://www.imf.org/external/datamapper/api/v1/{code}"

# Project indicator id → World Bank WDI code.
WB_INDICATORS = {
    "population": "SP.POP.TOTL",
    "gdp": "NY.GDP.MKTP.CD",
    "gdpPerCapita": "NY.GDP.PCAP.CD",
    "gdpGrowth": "NY.GDP.MKTP.KD.ZG",
    "agricultureShare": "NV.AGR.TOTL.ZS",
    "industryShare": "NV.IND.TOTL.ZS",
    "servicesShare": "NV.SRV.TOTL.ZS",
    # Phase 7: profile indicators (World Bank only, no IMF fallback)
    "populationGrowth": "SP.POP.GROW",
    "urbanShare": "SP.URB.TOTL.IN.ZS",
    "lifeExpectancy": "SP.DYN.LE00.IN",
    "inflation": "FP.CPI.TOTL.ZG",
    "unemployment": "SL.UEM.TOTL.ZS",
    "manufacturingShare": "NV.IND.MANF.ZS",
    "exportsShare": "NE.EXP.GNFS.ZS",
    "importsShare": "NE.IMP.GNFS.ZS",
    "remittances": "BX.TRF.PWKR.DT.GD.ZS",
    "fdiInflows": "BX.KLT.DINV.WD.GD.ZS",
    "aidReceived": "DT.ODA.ODAT.GN.ZS",
    "resourceRents": "NY.GDP.TOTL.RT.ZS",
    "tourismReceipts": "ST.INT.RCPT.XP.ZS",
    "highTechExports": "TX.VAL.TECH.MF.ZS",
    "fuelExports": "TX.VAL.FUEL.ZS.UN",
    "oresMetalsExports": "TX.VAL.MMTL.ZS.UN",
    "foodExports": "TX.VAL.FOOD.ZS.UN",
    "agriRawExports": "TX.VAL.AGRI.ZS.UN",
    "manufacturedExports": "TX.VAL.MANF.ZS.UN",
}
SECTOR_SHARES = ("agricultureShare", "industryShare", "servicesShare")
EXPORT_SHARES = ("fuelExports", "oresMetalsExports", "foodExports", "agriRawExports", "manufacturedExports")
# Groups of shares that must describe one economy in one year: the latest year in which all are reported.
COMMON_YEAR_GROUPS = (SECTOR_SHARES, EXPORT_SHARES)
GROUPED = {name for group in COMMON_YEAR_GROUPS for name in group}
# Years skipped when a later normal year exists (pandemic collapse of international tourism).
SKIP_YEARS = {"tourismReceipts": {2020, 2021}}

# Project indicator id → (IMF WEO code, multiplier to the project unit).
IMF_FALLBACK = {
    "population": ("LP", 1_000_000),  # millions of people
    "gdp": ("NGDPD", 1_000_000_000),  # billions of USD
    "gdpPerCapita": ("NGDPDPC", 1),
    "gdpGrowth": ("NGDP_RPCH", 1),
}

# Source codes that differ from our entity IDs / ISO3 codes.
CODE_ALIASES = {"XKX": "KOS"}


def fetch(url: str, name: str, refresh: bool) -> bytes:
    CACHE.mkdir(parents=True, exist_ok=True)
    target = CACHE / name
    if refresh or not target.exists():
        print(f"Downloading {url}")
        with urllib.request.urlopen(url, timeout=120) as response:  # noqa: S310 (fixed URLs)
            target.write_bytes(response.read())
    return target.read_bytes()


def tidy(value: float) -> float:
    """Rounds away floating-point noise: whole numbers for large values, four decimals otherwise (no precision the sources do not have)."""
    return float(round(value)) if abs(value) >= 1000 else round(value, 4)


def unavailable(note: str | None = None) -> dict:
    return {"value": None, "year": None, "source": None, "status": "unavailable", "note": note}


def latest(series: dict[int, float], max_year: int = LAST_YEAR) -> tuple[int, float] | None:
    years = [year for year in series if MIN_YEAR <= year <= max_year]
    return (max(years), series[max(years)]) if years else None


def load_world_bank(refresh: bool) -> tuple[dict[str, dict[str, dict[int, float]]], dict[str, str]]:
    """indicator → entity code → {year: value}; plus each indicator's last-updated date."""
    data: dict[str, dict[str, dict[int, float]]] = {}
    updated: dict[str, str] = {}
    for indicator, code in WB_INDICATORS.items():
        raw = fetch(WB_URL.format(code=code, first=FIRST_YEAR, last=LAST_YEAR), f"wb-{code}.json", refresh)
        meta, rows = json.loads(raw)
        if meta["pages"] != 1:
            sys.exit(f"World Bank {code}: response has several pages; raise per_page")
        updated[indicator] = meta.get("lastupdated", "")
        series: dict[str, dict[int, float]] = {}
        for row in rows:
            if row["value"] is None or not row["countryiso3code"]:
                continue
            entity = CODE_ALIASES.get(row["countryiso3code"], row["countryiso3code"])
            series.setdefault(entity, {})[int(row["date"])] = float(row["value"])
        data[indicator] = series
    return data, updated


def load_hdi(refresh: bool) -> dict[str, dict[int, float]]:
    text = fetch(HDR_URL, "hdr26-composite.csv", refresh).decode("latin-1")
    result: dict[str, dict[int, float]] = {}
    for row in csv.DictReader(io.StringIO(text)):
        code = CODE_ALIASES.get(row["iso3"], row["iso3"])
        if code.startswith("ZZ"):  # regional and world aggregates
            continue
        for column, value in row.items():
            if column.startswith("hdi_") and column[4:].isdigit() and value.strip():
                result.setdefault(code, {})[int(column[4:])] = float(value)
    return result


def load_imf(refresh: bool) -> dict[str, dict[str, dict[int, float]]]:
    data: dict[str, dict[str, dict[int, float]]] = {}
    for indicator, (code, factor) in IMF_FALLBACK.items():
        values = json.loads(fetch(IMF_URL.format(code=code), f"imf-{code}.json", refresh))["values"][code]
        data[indicator] = {
            CODE_ALIASES.get(country, country): {int(year): float(v) * factor for year, v in series.items() if v is not None}
            for country, series in values.items()
        }
    return data


def build_entity(code: str | None, wb: dict, hdi: dict, imf: dict) -> dict:
    record: dict[str, dict] = {}
    if code is None:
        return {name: unavailable("No ISO code: not covered by international statistics.") for name in [*WB_INDICATORS, "hdi"]}

    for indicator in WB_INDICATORS:
        if indicator in GROUPED:
            continue
        series = wb[indicator].get(code, {})
        skipped = {y: v for y, v in series.items() if y not in SKIP_YEARS.get(indicator, set())}
        found = latest(skipped) or latest(series)
        if found:
            year, value = found
            record[indicator] = {"value": tidy(value), "year": year, "source": "world-bank-wdi", "status": "available", "note": None}
            continue
        fallback = latest(imf.get(indicator, {}).get(code, {}), max_year=IMF_LAST_YEAR)
        if fallback:
            year, value = fallback
            record[indicator] = {
                "value": tidy(value),
                "year": year,
                "source": "imf-weo",
                "status": "available",
                "note": "Not available from the World Bank; IMF World Economic Outlook figure.",
            }
        else:
            record[indicator] = unavailable()

    # Share groups (sectors, export composition): one common year, so they describe one economy at one time.
    for group in COMMON_YEAR_GROUPS:
        shares = [wb[name].get(code, {}) for name in group]
        common = [year for year in set.intersection(*(set(s) for s in shares)) if MIN_YEAR <= year <= LAST_YEAR]
        for name, series in zip(group, shares):
            if common:
                year = max(common)
                record[name] = {"value": tidy(series[year]), "year": year, "source": "world-bank-wdi", "status": "available", "note": None}
            else:
                record[name] = unavailable()

    found = latest(hdi.get(code, {}))
    record["hdi"] = (
        {"value": tidy(found[1]), "year": found[0], "source": "undp-hdr", "status": "available", "note": None}
        if found
        else unavailable()
    )
    return record


def main() -> None:
    refresh = "--refresh" in sys.argv
    entities = json.loads(ENTITIES.read_text("utf8"))["entities"]
    wb, wb_updated = load_world_bank(refresh)
    hdi = load_hdi(refresh)
    imf = load_imf(refresh)

    output: dict[str, dict] = {}
    for entity_id, entity in sorted(entities.items()):
        # Natural Earth's "PSX" is the ISO "PSE" (West Bank and Gaza) used by both sources.
        code = entity_id if entity_id == "KOS" else entity["iso3"]
        output[entity_id] = build_entity(code, wb, hdi, imf)

    meta = {
        "worldBank": {"dataset": "World Development Indicators", "lastUpdated": max(wb_updated.values()), "codes": WB_INDICATORS},
        "undp": {"dataset": f"{HDR_EDITION} composite indices time series", "url": HDR_URL},
        "imf": {"dataset": "World Economic Outlook (DataMapper API)", "usedUpTo": IMF_LAST_YEAR, "codes": {k: v[0] for k, v in IMF_FALLBACK.items()}},
        "yearRange": [MIN_YEAR, LAST_YEAR],
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    core = {eid: {k: v for k, v in rec.items() if k in CORE_INDICATORS} for eid, rec in output.items()}
    profile = {eid: {k: v for k, v in rec.items() if k not in CORE_INDICATORS} for eid, rec in output.items()}
    OUTPUT.write_text(json.dumps({"meta": meta, "entities": core}, indent=1, ensure_ascii=False) + "\n", "utf8")
    PROFILE_OUTPUT.write_text(json.dumps({"meta": meta, "entities": profile}, indent=1, ensure_ascii=False) + "\n", "utf8")

    names = [*WB_INDICATORS, "hdi"]
    print(f"✓ Indicators for {len(output)} entities (World Bank updated {meta['worldBank']['lastUpdated']})")
    for name in names:
        values = [r[name] for r in output.values()]
        available = sum(1 for v in values if v["status"] == "available")
        imf_count = sum(1 for v in values if v["source"] == "imf-weo")
        years = sorted({v["year"] for v in values if v["year"]})
        span = f"{years[0]}–{years[-1]}" if years else "-"
        print(f"  {name:17} {available:3} available ({imf_count} from IMF), years {span}")


if __name__ == "__main__":
    main()
