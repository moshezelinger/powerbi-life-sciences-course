"""Prepare the fixed Portal lesson 8 files and reproducible checkpoints.

Run from any directory. Only the two documented cleaning rules are applied.
Empty strings and literal NA species codes are preserved by csv.DictReader.
"""
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "project/claude/שבוע 1/אפליקציות/data"
SOURCE = DATA / "Portal_rodents_2016_2026_update.csv"
SPECIES = DATA / "Portal_species.csv"


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def write(name, fields, rows):
    with (DATA / name).open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def prepare():
    raw, dimensions = read(SOURCE), read(SPECIES)
    keys = [row["speciescode"] for row in dimensions]
    assert all(keys) and len(keys) == len(set(keys)), "Invalid dimension key"
    fact = [r for r in raw if int(r["period"]) > 0 and r["species"].strip()]
    assert len({r["recordID"] for r in fact}) == len(fact), "Repeated capture ID"
    assert {r["species"] for r in fact} <= set(keys), "Unmatched species code"
    dim = {r["speciescode"]: r for r in dimensions}
    counts = Counter(r["species"] for r in fact)
    taxa = Counter(dim[r["species"]]["taxa"] for r in fact)
    write("L08_FactCaptures.csv", ["recordID", "year", "month", "day", "period", "plot", "species", "wgt", "id"], fact)
    write("L08_DimSpecies.csv", ["speciescode", "scientificname", "commonname", "taxa"], dimensions)
    audit = {
        "source": str(SOURCE.relative_to(ROOT)),
        "source_sha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        "dimension_source": str(SPECIES.relative_to(ROOT)),
        "dimension_source_sha256": hashlib.sha256(SPECIES.read_bytes()).hexdigest(),
        "rules": ["period > 0", "species is nonempty"],
        "raw_rows": len(raw), "fact_rows": len(fact),
        "dimension_rows": len(dimensions), "observed_codes": len(counts),
        "unmatched_codes": [], "capture_counts": dict(sorted(counts.items())),
        "taxa_counts": dict(sorted(taxa.items())),
        "source_min_date": min((int(r["year"]), int(r["month"]), int(r["day"])) for r in fact),
        "source_max_date": max((int(r["year"]), int(r["month"]), int(r["day"])) for r in fact),
    }
    (DATA / "L08_checkpoints.json").write_text(json.dumps(audit, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(audit, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    prepare()
