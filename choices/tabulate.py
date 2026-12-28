"""Build the two classroom comparisons in this directory. Python 3.12 and chess 2.0.0."""

from collections import Counter, defaultdict
from pathlib import Path
import csv
import json

import chess

HERE = Path(__file__).resolve().parent
LAB = HERE.parent


def save(name, header, rows):
    with (HERE / name).open("w", encoding="utf-8", newline="") as out:
        table = csv.writer(out, lineterminator="\n")
        table.writerow(header)
        table.writerows(rows)


def chess_moves():
    deck = json.loads((LAB / "escape/deck.js").read_text().split(" = ", 1)[1].rstrip(";\n"))
    rows = []
    pool = Counter()
    offered = Counter()
    for number, puzzle in enumerate(deck, 1):
        choices = {x["move"]: x for x in puzzle["choices"]}
        board = chess.Board(puzzle["fen"])
        legal = sorted(board.legal_moves, key=lambda x: x.uci())
        assert len(choices) == 3 and set(choices) <= {x.uci() for x in legal}
        for move in legal:
            uci = move.uci()
            board.push(move)
            is_check = board.is_check()
            replies = sorted(x.uci()[2:4] for x in board.legal_moves)
            if replies:
                result = "check" if is_check else "play"
            else:
                result = "checkmate" if is_check else "stalemate"
            board.pop()
            rows.append([number, puzzle["fen"], uci, int(uci in choices),
                         result, int(is_check), len(replies), " ".join(replies)])
            pool[result] += 1
            if uci in choices:
                assert (result, replies) == (choices[uci]["verdict"], choices[uci]["replies"])
                offered[result] += 1
    assert (len(deck), len(rows), sum(offered.values())) == (366, 9442, 1098)
    save("all-moves.csv", ["position", "fen", "uci", "offered", "result", "in_check",
                           "reply_count", "replies"], rows)
    labels = [("stalemate", "Stalemate"), ("checkmate", "Checkmate"),
              ("check", "Check with replies"), ("play", "No check, replies")]
    save("chess-share.csv", ["Result", "Quiz choices", "All legal moves"],
         [(label, round(100 * offered[k] / offered.total(), 2),
           round(100 * pool[k] / pool.total(), 2)) for k, label in labels])
    print("Offered", offered, "All", pool)


def rolls():
    pairs = defaultdict(Counter)
    refs = {}
    totals = Counter()
    with (LAB / "turns/turns.csv").open(newline="", encoding="utf-8") as source:
        for record in csv.DictReader(source):
            a, b = int(record["die_a"]), int(record["die_b"])
            reason = record["reason"]
            key = int(record["layout"]), a, b
            assert key not in refs and reason in {"allowed", "maximum", "higher", "unreachable"}
            refs[key] = reason
            pairs[a, b][reason] += 1
            totals[reason] += 1
    assert len(refs) == 43200 and len(pairs) == 36
    for (layout, a, b), reason in refs.items():
        assert refs[layout, b, a] == reason
    weighted = Counter()
    rows = []
    for (a, b), counts in sorted(pairs.items()):
        if a > b:
            continue
        assert counts.total() == 1200
        for reason, n in counts.items():
            weighted[reason] += (1 + (a != b)) * n
        reachable = 1200 - counts["unreachable"]
        assert reachable == counts["allowed"] + counts["maximum"] + counts["higher"]
        rows.append([f"{a} + {b}", reachable, counts["maximum"],
                     counts["higher"], counts["allowed"]])
    assert len(rows) == 21 and weighted == totals
    save("by-roll.csv", ["Dice", "Reachable", "More dice", "Higher die", "Legal hits"], rows)
    print("Ordered totals", weighted)


if __name__ == "__main__":
    chess_moves()
    rolls()
