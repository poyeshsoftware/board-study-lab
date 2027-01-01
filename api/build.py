"""Build the finite, static Turn Atlas v1 from Board Study Lab's published fixtures."""

from collections import Counter
import csv
from itertools import product
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
TURNS = HERE.parent / "turns"
V1 = HERE / "v1"
REASONS = {
    "allowed": "At least one legal sequence lands on the blot.",
    "unreachable": "No playable sequence reaches the blot, even before comparing turn lengths.",
    "maximum": "A shorter play hits, but every play using the most dice misses.",
    "higher": "Only one die can be used. The lower one hits, but the higher one is playable and misses.",
}


def rows(name):
    with (TURNS / name).open(encoding="utf-8", newline="") as stream:
        yield from csv.DictReader(stream)


def steps(encoded):
    """The source distinguishes a pass from an absent counterexample."""
    if encoded in ("pass", ""):
        return []
    result = []
    for step in encoded.split():
        move, dst = step.split(">")
        src, die = move.split("-")
        result.append({"start": int(src), "die": int(die), "end": int(dst)})
    return result


def emit(name, data):
    dest = V1 / (name + ".json")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(
        json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n",
        encoding="utf-8",
    )


def build():
    source = iter(rows("turns.csv"))
    counts = Counter()
    catalog = []
    picks = {category: [] for category in REASONS}
    for i, layout in enumerate(rows("summary.csv"), 1):
        assert str(i) == layout["layout"]
        board = {
            "id": i,
            "white": [int(layout["white_low"]), int(layout["white_high"])],
            "closed": list(map(int, layout["closed"].split())),
            "blot": int(layout["blot"]),
        }
        rolls = []
        chosen = set()
        for a, b in product(range(1, 7), repeat=2):
            row = next(source)
            assert all(
                row[field] == layout[field]
                for field in ("layout", "white_low", "white_high", "closed", "blot")
            )
            assert (int(row["die_a"]), int(row["die_b"])) == (a, b)
            reason = row["reason"]
            turn = {
                "dice": [a, b],
                "reachable": bool(int(row["relaxed"])),
                "canHit": bool(int(row["legal"])),
                "usable": int(row["dice_used"]),
                "legalPaths": int(row["maximal_sequences"]),
                "reason": reason,
                "play": steps(row["witness"]),
                "rejectedHit": steps(row["excluded"]),
            }
            rolls.append(turn)
            if reason not in chosen and len(picks[reason]) < 12:
                picks[reason].append({"board": board, "roll": turn})
                chosen.add(reason)
        freq = Counter(turn["reason"] for turn in rolls)
        counts.update(freq)
        stats = {
            "id": i,
            "hits": freq["allowed"],
            "maximum": freq["maximum"],
            "higher": freq["higher"],
        }
        assert (stats["hits"], stats["maximum"], stats["higher"]) == tuple(
            int(layout[k]) for k in ("legal_rolls", "maximum_losses", "higher_losses")
        )
        assert sum(turn["reachable"] for turn in rolls) == int(layout["relaxed_rolls"])
        catalog.append(stats)
        emit("layouts/" + str(i), {"board": board, "rolls": rolls})
    assert next(source, None) is None and len(catalog) == 1200
    assert all(len(batch) == 12 for batch in picks.values())
    emit("catalog", {"version": "1.0.0", "counts": dict(counts), "layouts": catalog})
    for kind, examples in picks.items():
        emit(
            "examples/" + kind,
            {"reason": kind, "explanation": REASONS[kind], "examples": examples},
        )
    print(
        f"{len(catalog)} layouts, {sum(counts.values())} ordered rolls, {sum(map(len, picks.values()))} examples."
    )
    print(dict(counts))


if __name__ == "__main__":
    build()
