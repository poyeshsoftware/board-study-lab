"""Run with python-chess and Node.js. No browser or network required."""

from collections import Counter
import json
from pathlib import Path
import subprocess
import chess

src = Path(__file__).with_name("script.js").read_text()
cases = json.loads(
    subprocess.check_output(
        [
            "node",
            "-e",
            src
            + """
console.log(JSON.stringify(squares.filter(s=>!['a8','c6'].includes(s)).map(s=>[s,outcome(s)])))
""",
        ]
    )
)
assert len(dict(cases)) == 62
counter = Counter()
for name, data in cases:
    b = chess.Board.empty()
    b.turn = chess.BLACK
    for where, piece in (("a8", "k"), ("c6", "K"), (name, "Q")):
        b.set_piece_at(chess.parse_square(where), chess.Piece.from_symbol(piece))
    assert b.is_valid(), b.fen()
    assert data["checked"] == b.is_check()
    verdict = (
        "Checkmate"
        if b.is_checkmate()
        else "Stalemate"
        if b.is_stalemate()
        else "Legal reply"
    )
    assert verdict == data["answer"]
    assert sorted(data["replies"]) == sorted(b.san(m) for m in b.legal_moves), name
    counter[verdict] += 1
print(counter)
