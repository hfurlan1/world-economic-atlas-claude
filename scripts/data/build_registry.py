#!/usr/bin/env python3
"""
Builds the entity registry and the sourced institutional classifications.

Usage (from the project root):  npm run data:registry
                           or:  python3 scripts/data/build_registry.py

Inputs (downloaded once into scripts/.cache, all pinned to fixed versions):
  - src/data/geo/boundary-index.json          Map entities (from `npm run data:geo`).
  - scripts/data/entity-overrides.json        Curated, hand-edited corrections.
  - UN M49 regions (ISO 3166 table by lukes)  Continent and subregion.
  - CIA World Factbook (public domain)        Capital, official name, government type.
  - V-Dem dataset v16 (vdemdata R package)    Regimes of the World, latest year.

Outputs (committed; the website never runs this script):
  - src/data/entities/entities.json
  - src/data/classifications/institutional.json

Only *sourced* classifications are produced here. The project's analytical
classifications (archetypes, economic system, productive structure) are
written by hand in src/data/classifications/analytical.json.
See docs/DATA_SCHEMA.md and docs/DATA_SOURCES.md.
"""

from __future__ import annotations

import csv
import html
import io
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / "scripts" / ".cache"
BOUNDARY_INDEX = ROOT / "src" / "data" / "geo" / "boundary-index.json"
OVERRIDES = ROOT / "scripts" / "data" / "entity-overrides.json"
OUT_ENTITIES = ROOT / "src" / "data" / "entities" / "entities.json"
OUT_INSTITUTIONAL = ROOT / "src" / "data" / "classifications" / "institutional.json"

M49_COMMIT = "145f1ad3caff212ed25f42b0ee2c8b92a75af895"
M49_URL = f"https://raw.githubusercontent.com/lukes/ISO-3166-Countries-with-Regional-Codes/{M49_COMMIT}/all/all.csv"
FACTBOOK_COMMIT = "144d6977b2b01ac1cbd220de754c0a005616760b"
FACTBOOK_URL = f"https://raw.githubusercontent.com/factbook/factbook.json/{FACTBOOK_COMMIT}/{{path}}"
VDEM_COMMIT = "f4dd26922e658442524dfd954bf14f7ebe622d5d"
VDEM_VERSION = "v16"
VDEM_URL = f"https://raw.githubusercontent.com/vdeminstitute/vdemdata/{VDEM_COMMIT}/data/vdem.RData"

# V-Dem country_text_id values that differ from our entity IDs / ISO3 codes.
VDEM_ID_ALIASES = {"XKX": "KOS", "SML": "SOL"}
# V-Dem `v2x_regime` (Regimes of the World) codes.
VDEM_REGIME = {0: "closed-autocracy", 1: "electoral-autocracy", 2: "electoral-democracy", 3: "liberal-democracy"}
VDEM_NOTES = {
    "PSX": "V-Dem score for Palestine/West Bank; Gaza is coded separately by V-Dem.",
    "SOL": "V-Dem codes Somaliland separately from Somalia.",
    "HKG": "V-Dem codes Hong Kong separately from China.",
}

# Institutional structure overrides where the Factbook wording needs judgement.
# Each value: (structure id, reason).
INSTITUTIONAL_OVERRIDES = {
    "USA": ("presidential-republic", "Factbook: 'constitutional federal republic' with an elected president as head of state and government."),
    "CHE": ("other-structure", "Directorial system: a seven-member Federal Council acts collectively as head of state and government."),
    "AND": ("constitutional-monarchy", "Parliamentary co-principality; the two co-princes are constitutional heads of state."),
    "ISR": ("parliamentary-republic", "Factbook: 'parliamentary democracy'; head of state is a president elected by parliament."),
    "ARM": ("parliamentary-republic", "Factbook: 'parliamentary democracy' after the 2015 constitutional reform."),
    "MHL": ("other-structure", "Factbook: 'mixed presidential-parliamentary system'; the president is elected by parliament."),
    "ARE": ("other-structure", "Federation of seven hereditary monarchies (emirates)."),
    "ERI": ("other-structure", "Factbook: 'authoritarian'; the 1997 constitution has never been implemented."),
    "VAT": ("absolute-monarchy", "Factbook: 'ecclesiastical elective monarchy; self-described as an absolute monarchy'."),
    "BRB": ("parliamentary-republic", "Factbook: 'parliamentary republic' since 2021."),
    "RUS": ("semi-presidential-republic", "Factbook: 'semi-presidential federation'."),
    "BLR": ("presidential-republic", "Factbook: 'presidential republic in name, although in fact a dictatorship'."),
    "NER": ("provisional-arrangement", "Factbook: 'formerly, semi-presidential republic'; constitution suspended after the 2023 coup."),
    "SYR": ("provisional-arrangement", "Factbook: 'transitional presidential republic'."),
    "LBY": ("provisional-arrangement", "Factbook: 'in transition'."),
    "YEM": ("provisional-arrangement", "Factbook: 'in transition'."),
    "MMR": ("provisional-arrangement", "Factbook: 'military regime'."),
    "AFG": ("theocratic-system", "Factbook: 'theocratic'; the Taliban government is not widely recognized."),
    "CYP": ("presidential-republic", "Factbook: Republic of Cyprus is a presidential republic."),
    "KOS": ("parliamentary-republic", "Factbook: 'parliamentary republic'."),
    "TWN": ("semi-presidential-republic", "Factbook: 'semi-presidential republic'."),
}

NON_SOVEREIGN = {"dependent-territory", "special-administrative-region", "other-non-sovereign"}


def download(url: str, name: str) -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    target = CACHE / name
    if not target.exists():
        print(f"Downloading {url}")
        target.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(url) as response:  # noqa: S310 (fixed, pinned URLs)
            target.write_bytes(response.read())
    return target


def clean_text(value: str | None) -> str | None:
    """Factbook text contains HTML entities and occasional tags."""
    if not value:
        return None
    text = re.sub(r"<[^>]+>", "", html.unescape(value)).strip()
    return text or None


def clean_capital(value: str | None) -> str | None:
    """'Santiago; note - …' → 'Santiago'; 'Tripoli (Tarabulus)' → 'Tripoli'."""
    text = clean_text(value)
    if not text:
        return None
    text = text.split(";")[0]
    text = re.sub(r"\s*\([^)]*\)", "", text).strip(" ,")
    return text or None


def load_m49() -> dict[str, dict[str, str]]:
    """ISO alpha-2 → {continent, subregion} following the UN M49 standard."""
    rows = csv.DictReader(io.StringIO(download(M49_URL, f"m49-{M49_COMMIT[:7]}.csv").read_text("utf8")))
    result = {}
    for row in rows:
        region, sub, intermediate = row["region"], row["sub-region"], row["intermediate-region"]
        if not region:
            continue
        # M49 has no "North/South America" regions: derive them from the intermediate region.
        if region == "Americas":
            continent = "South America" if intermediate == "South America" else "North America"
        else:
            continent = region
        # Use the finer intermediate region where M49 provides one (e.g. Eastern Africa, Caribbean).
        result[row["alpha-2"]] = {"continent": continent, "subregion": intermediate or sub}
    return result


def load_factbook(path: str) -> dict:
    file = download(FACTBOOK_URL.format(path=path), f"factbook-{FACTBOOK_COMMIT[:7]}/{path}")
    return json.loads(file.read_text("utf8"))


def factbook_field(data: dict, *keys: str) -> str | None:
    node = data
    for key in keys:
        if not isinstance(node, dict):
            return None
        node = node.get(key)
    return clean_text(node.get("text")) if isinstance(node, dict) else None


def load_vdem() -> dict[str, dict]:
    """Latest Regimes of the World value per V-Dem country (text id → {year, value})."""
    try:
        import pyreadr  # type: ignore
    except ImportError:
        sys.exit("pyreadr is required: pip install -r scripts/requirements.txt")
    file = download(VDEM_URL, f"vdem-{VDEM_VERSION}.RData")
    frame = pyreadr.read_r(str(file), use_objects=["vdem"])["vdem"]
    frame = frame[["country_text_id", "year", "v2x_regime"]].dropna(subset=["v2x_regime"])
    latest = frame.sort_values("year").groupby("country_text_id").tail(1)
    return {
        VDEM_ID_ALIASES.get(row.country_text_id, row.country_text_id): {"year": int(row.year), "value": int(row.v2x_regime)}
        for row in latest.itertuples()
    }


def institutional_structure(entity_id: str, sovereignty: str, text: str | None) -> tuple[str, str | None]:
    """Maps the Factbook 'Government type' text to the project vocabulary."""
    if entity_id in INSTITUTIONAL_OVERRIDES:
        return INSTITUTIONAL_OVERRIDES[entity_id]
    if sovereignty in NON_SOVEREIGN:
        return "non-sovereign-government", None
    if not text:
        return "no-data", None
    t = text.lower()
    rules = [
        ("communist", "one-party-socialist-republic"),
        ("single-party", "one-party-socialist-republic"),
        ("absolute monarchy", "absolute-monarchy"),
        ("theocratic", "theocratic-system"),
        ("monarchy", "constitutional-monarchy"),
        ("semi-presidential", "semi-presidential-republic"),
        ("presidential republic", "presidential-republic"),
        ("parliamentary", "parliamentary-republic"),
    ]
    for keyword, structure in rules:
        if keyword in t:
            return structure, None
    return "other-structure", None


def regime_forms(text: str | None) -> list[str]:
    """Regime-form tags stated explicitly by the Factbook government type."""
    if not text:
        return []
    t = text.lower()
    forms = []
    if "communist" in t or "single-party" in t:
        forms.append("one-party")
    if "military regime" in t or "military junta" in t:
        forms.append("military-led")
    if "absolute monarchy" in t or "federation of monarchies" in t:
        forms.append("ruling-monarchy")
    return forms


def main() -> None:
    boundaries = json.loads(BOUNDARY_INDEX.read_text("utf8"))["entities"]
    overrides = json.loads(OVERRIDES.read_text("utf8"))
    entity_overrides: dict[str, dict] = overrides["entities"]
    factbook_files: dict[str, str] = overrides["factbookFiles"]
    m49 = load_m49()
    vdem = load_vdem()

    entities: dict[str, dict] = {}
    institutional: dict[str, dict] = {}
    problems: list[str] = []

    for entity_id in sorted(boundaries):
        geo = boundaries[entity_id]
        ov = entity_overrides.get(entity_id, {})
        fb = load_factbook(factbook_files[entity_id]) if entity_id in factbook_files else {}
        government = fb.get("Government", {})

        iso2 = ov["iso2"] if "iso2" in ov else geo["iso2"]
        iso3 = ov["iso3"] if "iso3" in ov else geo["iso3"]
        region = m49.get(iso2 or "", {})
        name = ov.get("name", geo["geoName"])
        official = factbook_field(government, "Country name", "conventional long form")
        if official and official.lower() == "none":
            official = None
        alt_names = sorted({n for n in [geo["geoName"], factbook_field(government, "Country name", "conventional short form"), official] if n and n.lower() != "none" and n != name})
        capital = ov["capital"] if "capital" in ov else clean_capital(factbook_field(government, "Capital", "name"))
        sovereignty = ov.get("sovereignty", "sovereign")

        entity = {
            "id": entity_id,
            "iso2": iso2,
            "iso3": iso3,
            "name": name,
            "officialName": official,
            "altNames": alt_names,
            "flagCode": ov["flagCode"] if "flagCode" in ov else (iso2.lower() if iso2 else None),
            "sovereignty": sovereignty,
            "parentId": ov.get("parentId"),
            "sovereigntyNote": ov.get("sovereigntyNote"),
            "continent": ov.get("continent", region.get("continent")),
            "subregion": ov.get("subregion", region.get("subregion")),
            "capital": capital,
            "capitalNote": ov.get("capitalNote"),
        }
        if not entity["continent"]:
            problems.append(f"{entity_id}: no continent")
        if entity["parentId"] and entity["parentId"] not in boundaries:
            problems.append(f"{entity_id}: unknown parent {entity['parentId']}")
        entities[entity_id] = entity

        gov_text = factbook_field(government, "Government type")
        structure, reason = institutional_structure(entity_id, sovereignty, gov_text)
        regime = vdem.get(entity_id) or (vdem.get(iso3) if iso3 else None)
        if regime:
            regime_record = {"regimeType": VDEM_REGIME[regime["value"]], "year": regime["year"], "source": "vdem", "note": VDEM_NOTES.get(entity_id)}
        elif sovereignty in NON_SOVEREIGN:
            regime_record = {"regimeType": "not-applicable", "year": None, "source": None, "note": "Non-sovereign entity: national regime classifications apply to the sovereign state."}
        else:
            regime_record = {"regimeType": "no-data", "year": None, "source": None, "note": "Not covered by V-Dem."}

        institutional[entity_id] = {
            "politicalRegime": {**regime_record, "regimeForms": [] if sovereignty in NON_SOVEREIGN else regime_forms(gov_text)},
            "institutionalStructure": {
                "value": structure,
                "source": "cia-factbook" if gov_text or reason else None,
                "sourceText": gov_text,
                "note": reason,
            },
        }

    if problems:
        sys.exit("Problems found:\n  " + "\n  ".join(problems))

    meta_sources = {
        "m49": {"name": "UN M49 regions via lukes/ISO-3166-Countries-with-Regional-Codes", "version": M49_COMMIT[:7], "url": M49_URL},
        "factbook": {"name": "CIA World Factbook via factbook/factbook.json", "version": FACTBOOK_COMMIT[:7], "url": FACTBOOK_URL.format(path="")},
        "vdem": {"name": f"V-Dem Dataset {VDEM_VERSION} (Regimes of the World, v2x_regime)", "version": VDEM_VERSION, "url": VDEM_URL},
    }
    OUT_ENTITIES.parent.mkdir(parents=True, exist_ok=True)
    OUT_INSTITUTIONAL.parent.mkdir(parents=True, exist_ok=True)
    OUT_ENTITIES.write_text(
        json.dumps({"meta": {"entityCount": len(entities), "sources": {k: meta_sources[k] for k in ("m49", "factbook")}}, "entities": entities}, indent=1, ensure_ascii=False) + "\n",
        "utf8",
    )
    OUT_INSTITUTIONAL.write_text(
        json.dumps({"meta": {"sources": {k: meta_sources[k] for k in ("vdem", "factbook")}}, "entities": institutional}, indent=1, ensure_ascii=False) + "\n",
        "utf8",
    )

    counts: dict[str, int] = {}
    for e in entities.values():
        counts[e["sovereignty"]] = counts.get(e["sovereignty"], 0) + 1
    covered = sum(1 for r in institutional.values() if r["politicalRegime"]["source"])
    print(f"✓ {len(entities)} entities {counts}")
    print(f"✓ V-Dem regime for {covered} entities; capitals for {sum(1 for e in entities.values() if e['capital'])}")


if __name__ == "__main__":
    main()
