# Which choices were counted?

A puzzle writer selects three moves. A backgammon player sees a path to a hit. In each case a small set of choices hides a much larger calculation. These two classroom exercises ask what changes when we put the missing choices back.

## Chess · the quiz changes the answer

[Compare the eight percentages in Tableau Public](https://public.tableau.com/app/profile/peyman.ghaderkourehpaz/viz/Whatchessquizzesleaveout-9442legalmoveson366boards/Sheet1). Cover the blue bars and predict how often each outcome occurs in the complete move pool. Then compare the lengths within each pair. The two pools overlap. The orange choices are a subset of the blue pool, so adding the two percentages has no statistical meaning.

In the [first position](https://poyeshsoftware.github.io/board-study-lab/escape/#2026-12-28), White can play Qb4+, Qc4 or Qh1. One of these three moves is a stalemate. White can also play Kc2, which leaves Black a single escape on a2. Kc2 is absent from the question. What should the denominator be if we want to measure how often a legal move on this board stalemates Black?

We expanded each of the 366 positions in Last Exit to include **every legal first move**. Each row represents one position and one White move. A second calculation using only square coordinates verified the moves and all their legal replies. There are 1,098 rows tagged as quiz choices in a pool of 9,442 rows.

| Position after White’s move | Shown in the quiz | All legal moves |
|---|---:|---:|
| Stalemate | 366 (33.33%) | 656 (6.95%) |
| Checkmate | 148 (13.48%) | 236 (2.50%) |
| Check with at least one reply | 218 (19.85%) | 1,714 (18.15%) |
| No check, at least one reply | 366 (33.33%) | 6,836 (72.40%) |

Why the difference? Each puzzle deliberately offers one stalemate, one quiet continuation without check and either a checkmate or another checking move. The [distinction between checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/) depends on whether the king is attacked when no reply remains. The choices were selected to teach that distinction.

**Change the weighting.** The third column gives every position-move pair equal weight. A board with 25 moves contributes five times as much as a board with five. Group by position before averaging to give every starting position equal weight. Try the following from the folder containing [all-moves.csv](all-moves.csv).

```python
from collections import defaultdict
import csv
from statistics import mean

by_board = defaultdict(list)
with open("all-moves.csv", newline="") as stream:
    for row in csv.DictReader(stream):
        by_board[row["position"]].append(row["result"] == "stalemate")

print("Moves in puzzle 1", len(by_board["1"]))
print("Each board counts once", format(mean(map(mean, by_board.values())), ".2%"))
print("Each move counts once", format(mean(x for b in by_board.values() for x in b), ".2%"))
```

The first board has 26 legal moves. Giving each board the same weight produces 7.16% stalemates, compared with 6.95% when every move counts once. A learner can count the squares on the first diagram, then compare them with the `replies` column. The CSV records the pre-move position as FEN, the move in UCI notation, a binary `offered` flag, a result category and the check flag, count and destination squares after that move. `play` means a non-checking move with replies. A blank list means zero replies. [Percentage table for charting](chess-share.csv). Percentages are rounded separately.

Both calculations use deliberately composed positions with a black king on the edge of the board and a white king and queen or rook. Every position admits a stalemate. Nothing here estimates how often people stalemate in real games.

## Backgammon · a hit that disappears

Take a 1 and a 2. In [1,200 constructed positions](../turns/summary.csv), a White checker could physically reach Black’s lone checker in 419 positions. In 19 of those, every possible hit would leave a die unused even though another sequence uses both. In 3 more, only one die can be used and hitting requires choosing the smaller one. Subtract both groups and 397 layouts have a legal hitting turn.

The [rules for using both dice](https://boardgammon.com/backgammon/rules/) apply to the turn as a whole. Try layout 2 before opening the answer key. Move from high points to low. White has checkers on 8 and 12 and thirteen already off. Black has a single checker on 6 and pairs on 5, 11, 14, 15, 16, 20 and 22. Neither bar holds a checker. If White plays 8 to 6, where could the 1 go? Compare 8 to 7 followed by 12 to 10.

**Read across a row.** The [21-row table](by-roll.csv) has one entry for each pair of numbers. The plus sign separates the dice. A 1 and a 3 do not behave like two 2s. Each entry counts positions with at least one way to hit, regardless of how many hitting sequences exist. The two middle columns count disjoint reasons a geometric hit disappears. “More dice” applies when a non-hitting turn uses more dice. “Higher die” applies after that test when the high die is compulsory.

**Read down a column.** What if we draw a layout uniformly and roll two fair dice? A double appears once among 36 ordered rolls. Every unequal pair appears twice. Multiplying the unequal rows by two gives 43,200 equally weighted position-roll pairs. Of these, 28,842 have no open path, 636 fail the maximum-use test, 124 fail the higher-die test and 13,598 admit a legal hit. This is a calculation for the supplied set of layouts. The generator deliberately samples short distances.

For a second exercise, compare 2 + 5 with 4 + 6. Which roll loses more hits to the high-die rule? Which loses more overall? Locate the excluded line in layout 37 in [the complete decision table](../turns/turns.csv). Check it against the [turn generator and sampling notes](https://github.com/poyeshsoftware/board-study-lab/tree/main/turns). Do not combine these data with the single-checker layouts by ID.

## Reproduce both tables

Get a [complete source copy](https://github.com/poyeshsoftware/board-study-lab/archive/refs/heads/main.zip). Run the following in a fresh checkout, from its top-level directory. The first command checks the existing chess file using standard Python only. The rebuild overwrites the three CSV files in `choices`. Keep assertions enabled.

```sh
python3 choices/verify.py
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install chess==2.0.0
python choices/tabulate.py
python choices/verify.py
```

The second chess check uses the project’s independent ray-and-square routines. The backgammon cross-check compares the reason for every reversed pair of dice and recomputes weighted totals from the 21 rows. It reuses the turn decisions. For the two turn enumeration methods see the solvers in [enumerate_turns.py](https://github.com/poyeshsoftware/board-study-lab/blob/main/turns/enumerate_turns.py).

Poyesh Software develops both teaching examples and the two games cited here. Code and text were prepared with AI assistance. All positions are synthetic, with no user records. Code MIT, original data and teaching material [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
