"""Independent move/escape check for the specific three-piece positions. Standard library only."""

from pathlib import Path
import csv
import sys

HERE = Path(__file__).resolve().parent
# Run only from a clone with the original deck and its independent geometry helper.
sys.path.insert(0, str(HERE.parent / "tests"))
from verify_chess import guards, squares, dist, puzzles


def candidates(pieces):
    black = next(k for k, v in pieces.items() if v == "k")
    for start, role in pieces.items():
        if role == "k":
            continue
        for end in squares:
            if end in pieces:
                continue
            if role == "K":
                if dist(start, end) != 1 or dist(black, end) == 1:
                    continue
            elif start not in guards(pieces, end):
                continue
            new = pieces.copy()
            new[end] = new.pop(start)
            safe = sorted(s for s in squares if dist(black, s) == 1 and not guards(new, s))
            checked = bool(guards(new, black))
            if safe:
                label = "check" if checked else "play"
            else:
                label = "checkmate" if checked else "stalemate"
            yield start + end, label, safe


if __name__ == "__main__":
    with (HERE / "all-moves.csv").open(newline="", encoding="utf-8") as data:
        rows = list(csv.DictReader(data))
    reported = {(int(r["position"]), r["uci"]): r for r in rows}
    assert len(reported) == len(rows)
    for i, p in enumerate(puzzles, 1):
        assert len(p["pieces"]) == 3
        offered = {m["move"] for m in p["choices"]}
        for move, label, safe in candidates(p["pieces"]):
            r = reported.pop((i, move))
            assert r["fen"] == p["fen"] and r["result"] == label
            assert int(r["offered"]) == (move in offered)
            assert int(r["in_check"]) == (label in ("check", "checkmate"))
            assert int(r["reply_count"]) == len(safe) and r["replies"].split() == safe
    assert not reported
    print("Verified", len(rows), "moves, membership flags and full reply sets.")
