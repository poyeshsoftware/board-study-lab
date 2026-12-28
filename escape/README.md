# Last Exit

[Play online](https://poyeshsoftware.github.io/board-study-lab/escape/) or open `index.html` next to `deck.js`, `play.js` and `style.css`. No engine or network call runs when you pick a move. A date after the hash chooses a fixed puzzle. The order repeats every 366 days starting on 28 December 2026 UTC. Use Previous or Next to move through the collection. Open the starting FEN to copy it. Each response displays a complete list of legal black king destinations. Flip preserves the position.

## Try puzzle 001 with a partner

White king c3, white queen h4, black king a3. White moves. Compare Qb4, Qc4 and Qh1. Before looking down, list a2, a4, b2, b3 and b4 on paper. Cross out a square only when you can identify its guard.

**Solution.** Qc4 is stalemate. The queen looks diagonally toward a2 through b3 and along the rank toward a4 through b4. The white king covers b2, b3 and b4. Nothing checks a3. Qb4+ looks similar but checks a3 directly and leaves a2 free. After Qh1, both a2 and a4 work. The exercise asks for stalemate among the displayed moves. It makes no claim that Black will draw after any other move.

## Where the diagrams come from

The seeded composer places a lone black king on the edge, a white king two king steps away and a white rook or queen on a remaining square. It rejects invalid positions and removes duplicates under the eight symmetries of a square, preserving piece roles. It then generates every legal white move. A diagram is eligible if the choices can include a stalemate, a quiet move leaving a reply and either checkmate or a check that permits escape. The composer prefers a mating distractor when possible.

The resulting 366 positions contain 46 rook and 320 queen endings. In 148 problems one option mates. This stratified selection makes the answers varied. It is not a sample of played games or an estimate of how often players miss stalemate.

## Audit a response

Each deck record stores FEN, pieces by square and three choices. `move` is coordinate notation such as `h4c4`. `san` includes actual check and mate suffixes, hidden on the choice buttons. `replies` contains the legal king destinations in sorted order. `covered` gives the attackers of every other on-board neighboring square after removing the old king and any piece the king tries to capture. That last step matters when an apparent hiding place is behind a blocker.

The independent standard-library checker in `tests/verify_chess.py` computes guard rays with coordinate differences and checks all 1,098 response maps. The DOM suite also walks every calendar entry and simulates 512 orientation-sensitive arrow commands. See the [build steps](../README.md) and [reuse terms](../CREDITS.md). For a longer explanation of the underlying rule see the [Chess Moment illustrated lesson](https://boardgammon.com/chess/learn/check-mate-stalemate/).
