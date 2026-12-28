"""Reproducibly choose teaching questions without sampling both roll orders."""

from pathlib import Path
import csv, json, random
from collections import defaultdict

HERE = Path(__file__).parent
by_reason = defaultdict(list)
with (HERE.parent / "turns/turns.csv").open() as f:
    for r in csv.DictReader(f):
        if r["die_a"] <= r["die_b"] and r["dice_used"] != "0":
            by_reason[r["reason"]].append(r)
rng = random.Random(938)
rows = []
seen = set()
for k, n in [("higher", 36), ("maximum", 82), ("allowed", 183), ("unreachable", 65)]:
    rng.shuffle(by_reason[k])
    for r in by_reason[k]:
        if r["layout"] in seen:
            continue
        rows.append(
            [
                int(r[x])
                for x in ("layout", "white_low", "white_high", "blot", "die_a", "die_b")
            ]
            + [list(map(int, r["closed"].split()))]
        )
        seen.add(r["layout"])
        n -= 1
        if n == 0:
            break
    assert n == 0, k
rng.shuffle(rows)
assert len(rows) == len(seen) == 366
(HERE / "pack.js").write_text(
    "const deck = " + json.dumps(rows, separators=(",", ":")) + ";\n"
)
