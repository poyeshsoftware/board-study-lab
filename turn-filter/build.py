"""Build the finite challenge deck from the open two-checker corpus."""
import csv
import json
from itertools import product
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "turns"))
from enumerate_turns import turns, verify

def deck():
    with (HERE.parent / "turns" / "summary.csv").open() as source:
        rows = {int(r["layout"]): r for r in csv.DictReader(source)}
    for number in [2, 37, 1, 3, 5, 6, 12, 15, 17, 29, 38, 42,
                   56, 83, 91, 120, 139, 144, 233, 336, 424, 610, 888, 1200]:
        row = rows[number]
        white = (int(row["white_low"]), int(row["white_high"]))
        closed = tuple(map(int, row["closed"].split()))
        blot = int(row["blot"])
        rolls = []
        for a, b in product(range(1, 7), repeat=2):
            dice = [a]*4 if a == b else [a, b]
            lines = list(turns(white, closed, dice))
            def score(line):
                return len(line), sum(d for _, d, _ in line)
            target = max(map(score, lines))
            can_hit = any(score(line) == target and any(q == blot for _, _, q in line)
                          for line in lines)
            assert verify(white, closed, blot, a, b) == (int(can_hit), target[0])
            rolls.append([a, b, lines])
        yield dict(id=number, white=white, closed=closed, blot=blot, rolls=rolls)

if __name__ == "__main__":
    data = list(deck())
    print(len(data), "boards,", sum(len(z) for r in data for a,b,z in r["rolls"]), "paths")
    (HERE/"deck.js").write_text("const boards = " + json.dumps(data, separators=(",",":")) + ";\n")
