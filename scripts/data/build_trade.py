#!/usr/bin/env python3
"""
Builds the international trade profile: main export and import commodities
and main trading partners of every entity.

Usage (from the project root):  npm run data:trade
                           or:  python3 scripts/data/build_trade.py

Source: CIA World Factbook, the same pinned version as the registry
(build_registry.py). The Factbook lists the top five commodities (by value)
and the top five partners (by share) with a reference year, e.g.
"soybeans, crude petroleum, iron ore, raw sugar, corn (2023)".

Rules:
  - The text is split into items; nothing is added or estimated.
  - The reference year is taken from the trailing "(YYYY)" or "(YYYY est.)".
    Lists without a year are kept, with year null, and shown as undated.
  - Missing lists are stored as unavailable.

Output (committed; the website never calls the source):
  - src/data/trade/trade.json
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_registry import FACTBOOK_COMMIT, factbook_field, load_factbook  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
ENTITIES = ROOT / "src" / "data" / "entities" / "entities.json"
OVERRIDES = ROOT / "scripts" / "data" / "entity-overrides.json"
OUTPUT = ROOT / "src" / "data" / "trade" / "trade.json"

YEAR = re.compile(r"\s*\((\d{4})(?:\s*est\.)?\)\s*$")
PARTNER = re.compile(r"^(?P<name>.+?)\s+(?P<share>\d+(?:\.\d+)?)%$")


def split_year(text: str) -> tuple[str, int | None]:
    match = YEAR.search(text)
    if not match:
        return text.strip(), None
    return text[: match.start()].strip(), int(match.group(1))


def commodity_list(text: str | None) -> dict:
    if not text:
        return {"items": [], "year": None, "status": "unavailable"}
    body, year = split_year(text)
    items = [item.strip() for item in body.split(",") if item.strip()]
    return {"items": items, "year": year, "status": "available" if items else "unavailable"}


def partner_list(text: str | None) -> dict:
    if not text:
        return {"items": [], "year": None, "status": "unavailable"}
    body, year = split_year(text)
    # Names with an inverted comma ("Bahamas, The 13%", "Congo, Republic of the 5%") are
    # split by the comma: a piece without a share is joined to the next piece.
    pieces = [p.strip() for p in body.split(",")]
    if not any(PARTNER.match(piece) for piece in pieces):
        # A plain list of names without shares (e.g. Monaco).
        return {"items": [{"name": p, "share": None} for p in pieces if p], "year": year, "status": "available"}
    parts: list[str] = []
    pending = ""
    for piece in pieces:
        piece = f"{pending}, {piece}" if pending else piece
        if PARTNER.match(piece) or not piece:
            parts.append(piece)
            pending = ""
        else:
            pending = piece
    if pending:
        parts.append(pending)
    items = []
    for part in parts:
        match = PARTNER.match(part)
        if match:
            items.append({"name": match.group("name"), "share": float(match.group("share"))})
        elif part:
            items.append({"name": part, "share": None})
    return {"items": items, "year": year, "status": "available" if items else "unavailable"}


def main() -> None:
    entities = json.loads(ENTITIES.read_text("utf8"))["entities"]
    factbook_files: dict[str, str] = json.loads(OVERRIDES.read_text("utf8"))["factbookFiles"]

    output = {}
    for entity_id in sorted(entities):
        economy = load_factbook(factbook_files[entity_id]).get("Economy", {}) if entity_id in factbook_files else {}
        output[entity_id] = {
            "exportCommodities": commodity_list(factbook_field(economy, "Exports - commodities")),
            "exportPartners": partner_list(factbook_field(economy, "Exports - partners")),
            "importCommodities": commodity_list(factbook_field(economy, "Imports - commodities")),
            "importPartners": partner_list(factbook_field(economy, "Imports - partners")),
            "source": "cia-factbook",
        }

    meta = {"source": "CIA World Factbook via factbook/factbook.json", "version": FACTBOOK_COMMIT[:7]}
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({"meta": meta, "entities": output}, indent=1, ensure_ascii=False) + "\n", "utf8")

    print(f"✓ Trade profile for {len(output)} entities → {OUTPUT.relative_to(ROOT)}")
    for key in ("exportCommodities", "exportPartners", "importCommodities", "importPartners"):
        lists = [record[key] for record in output.values()]
        available = [item for item in lists if item["status"] == "available"]
        undated = sum(1 for item in available if item["year"] is None)
        years = sorted({item["year"] for item in available if item["year"]})
        span = f"{years[0]}–{years[-1]}" if years else "-"
        print(f"  {key:18} {len(available):3} available ({undated} undated), years {span}")


if __name__ == "__main__":
    main()
