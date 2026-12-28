"""Run against the published Tempo Tables and chess==2.0.0 with Python 3.12."""

import csv
import chess
from tempo import endgame

position = chess.Board("8/4k3/8/3K4/4P3/8/8/8 w - - 0 1")


def score(b):
    def name(piece):
        return chess.square_name(next(iter(b.pieces(piece, chess.WHITE))))

    return endgame(
        name(chess.KING), name(chess.PAWN), chess.square_name(b.king(chess.BLACK))
    )["white_first" if b.turn else "black_first"]


assert score(position) == "win"
with open("moves.csv", "w", newline="") as f, open("replies.csv", "w", newline="") as g:
    left, right = csv.writer(f), csv.writer(g)
    left.writerow(
        [
            "White move",
            "Result",
            "Drawing replies",
            "All replies",
            "Black can draw with",
        ]
    )
    right.writerow(["White move", "Black reply", "White outcome", "FEN"])
    for move in sorted(position.legal_moves, key=position.san):
        b = position.copy()
        name = b.san(move)
        b.push(move)
        result = score(b)
        responses = []
        for reply in sorted(b.legal_moves, key=b.san):
            label = b.san(reply)
            b.push(reply)
            v = score(b)
            assert v in ("draw", "win")
            if v == "draw":
                responses.append(label)
            right.writerow([name, label, v, b.fen()])
            b.pop()
        assert bool(responses) == (result == "draw")
        left.writerow(
            [
                name,
                result,
                len(responses),
                b.legal_moves.count(),
                " or ".join(responses) or "None",
            ]
        )
