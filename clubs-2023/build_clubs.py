"""Rebuild the French chess tables using Python 3.9+ and the standard library.
Run python3 build_clubs.py [path/to/clubs-data-2023.csv]. Without an argument
the input comes directly from the INJEP resource identified below.
The HTML is both the template and the deliverable. Only its embedded JSON changes.
"""
from pathlib import Path
import collections
import csv
import hashlib
import io
import json
import sys
import urllib.request

SOURCE = "https://static.data.gouv.fr/resources/donnees-geocodees-issues-du-recensement-des-licences-et-clubs-aupres-des-federations-sportives-agreees-par-le-ministere-charge-des-sports/20251229-163249/clubs-data-2023.csv"
DIGEST = "9972eb7ade247155acb8563c2d1353961f77589bee6908bea377671a78342056"
BASE = Path(__file__).resolve().parent


def read_input():
    if len(sys.argv) > 2:
        raise SystemExit("Usage: python3 build_clubs.py [source.csv]")
    if len(sys.argv) == 2:
        content = Path(sys.argv[1]).read_bytes()
    else:
        with urllib.request.urlopen(SOURCE, timeout=60) as response:
            content = response.read()
    if hashlib.sha256(content).hexdigest() != DIGEST:
        raise SystemExit("Input differs from the 29 December 2025 release. Review its provenance, schema and totals.")
    return csv.DictReader(io.StringIO(content.decode("utf-8-sig")), delimiter=";")


def aggregate(source):
    groups = collections.defaultdict(lambda: [0, 0, 0])
    for row in source:
        if row["Code"] != "220":
            continue
        if row["Fédération"] != "FF des Échecs":
            raise ValueError("Unexpected federation name")
        n, active = int(row["Clubs"]), int(row["Clubs_actifs"])
        if not (0 <= active <= n):
            raise ValueError("Unexpected count")
        key = (row["Statut géo"], row["Région"], row["Département"])
        tally = groups[key]
        tally[0] += 1
        tally[1] += n
        tally[2] += active
    rows = [list(k) + v for k, v in sorted(groups.items())]
    expected = {"1.Champ geoc": (816, 889, 879), "2.Hors Champ geoc": (5, 8, 7), "3.NR": (1, 1, 1)}
    actual = {s: tuple(sum(r[i] for r in rows if r[0] == s) for i in [3, 4, 5]) for s in {r[0] for r in rows}}
    if actual != expected or len(rows) != 105:
        raise ValueError(f"Check aggregated totals: {actual}")
    return rows


def write_output(rows):
    page = BASE / "index.html"
    start = '<script type="application/json" id="data">'
    before, marker, tail = page.read_text(encoding="utf-8").partition(start)
    _, end, after = tail.partition("</script>")
    if not marker or not end:
        raise ValueError("HTML template unavailable")
    inline = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    page.write_text(before + marker + inline + end + after, encoding="utf-8")
    with (BASE / "clubs-echecs-2023.csv").open("w", encoding="utf-8-sig", newline="") as out:
        writer = csv.writer(out, delimiter=";")
        writer.writerow(["Statut géo", "Région", "Département", "Lignes source", "Clubs", "Clubs_actifs"])
        writer.writerows(rows)


if __name__ == "__main__":
    result = aggregate(read_input())
    write_output(result)
    print("Source rows / clubs / active clubs:", [sum(r[i] for r in result) for i in [3, 4, 5]])
