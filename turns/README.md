# Can you legally play that hit?

A short landing path may be illegal because another sequence uses more dice. These deterministic test cases are for move generators, worksheet authors and anyone who has tried to answer “can this be hit?” from a distance chart.

**Start with layout 2**. White on 8 and 12, Black alone on 6, blocked points 5, 11, 14, 15, 16, 20, 22. Roll 1 and 2. Try 8 to 6. Now the 1 cannot play from 6 or 12. Yet 8 to 7 followed by 12 to 10 plays both dice. A hit is reachable but illegal.

**Layout 37 tests a different rule.** White on 7 and 16, blot on 5, blocks on 6, 11, 14, 15, 17, 20, 24. With 2 and 5, either die could be played alone. No complete sequence plays both. The 5 must be used. Playing 7 to 5 would illegally choose the smaller die. See the [movement rules](https://boardgammon.com/backgammon/rules/).

## Test a move generator in Java

[Walk through the Java 17 and JUnit example](java/README.md). Run eight tests against the reference decisions. Then deliberately weaken one filter and see which counterexample exposes it. The Java solver also handles a two-checker stack.

## Download and verify

- [1,200 layouts and aggregate counts](summary.csv)
- [43,200 roll decisions, legal witnesses and excluded hits](turns.csv)
- [Python source](enumerate_turns.py), using only the standard library. Run `python3 enumerate_turns.py` in a scratch directory with CPython 3.12 and assertions enabled. Both CSVs are replaced. Expect 13,598 allowed rolls, 28,842 unreachable, 636 lost to maximum usage and 124 lost to the high-die rule.
- The [simpler single-checker lesson](https://poyeshsoftware.github.io/board-study-lab/rolls/) deliberately omits those two turn constraints. Its sample space is different. Do not join the layouts by numeric ID.

## Sampling and scope

Seed 74192. Choose the blot uniformly from points 1–16 and one White checker from the next one to twelve higher points, capped at 24. Sample a second distinct White checker anywhere else except the blot. Choose seven closed points uniformly without replacement from the remaining 21 points. Sort the two White coordinates and the closed points. Reject duplicate layouts. Enumerate all 36 ordered rolls per layout, including both orders of unequal rolls. This oversamples short paths. These counts do not estimate match frequencies.

White moves from 24 toward 1 and has 13 checkers already off. Black has one checker on the blot and two on each closed point. Both bars begin empty. Only White's current turn is considered. A hit sends the opposing blot to the bar. That point stays open to White, so no change of the static block set is necessary. A roll can land on the other White checker. Exact and oversized bear-offs are allowed under the home-board and highest-checker restrictions. No claim is made about historical reachability, cube decisions or the best move.

The main search branches over all playable dice and distinct source points until no die can be used. It retains longest paths, breaking single-move ties by die value. A second traversal uses labeled checkers, fixed die orders and lexicographic maximization of length, total pips used and hit existence. An independent geometric prefix check verifies the relaxed label. The two traversals have distinct code but share assumptions. All data are deterministic computations from AI-assisted code. They have not received a human research review.

## Columns

`layout` identifies a position. `white_low`, `white_high` and `blot` are point numbers. `closed` lists seven coordinates separated by spaces. The ordered roll is `die_a` and `die_b`. `relaxed` tests an open path to the target, while `legal` requires at least one permissible turn containing a hit. `dice_used` is the maximum playable length. `maximal_sequences` counts distinct legal paths in the main search, treating indistinguishable stacked checkers as one choice. A pass has one empty sequence.

`reason` is allowed, unreachable, maximum or higher. `witness` gives one legal turn, preferring a hitting line. `excluded` records a disallowed hit only in the two loss categories. Read `8-1>7` as “from 8 use 1 to land on 7.” Zero means off. `summary.csv` counts successes and the two losses out of 36. Of 1,200 layouts, 301 have a discrepancy. The largest decrease is six ordered rolls.

```python
import csv
with open("turns.csv") as f:
    rows = list(csv.DictReader(f))
assert len(rows) == 43200
assert all(int(r["legal"]) <= int(r["relaxed"]) for r in rows)
print(next(r for r in rows if r["reason"] == "higher"))
```

Code MIT, original data and teaching material CC BY 4.0, Poyesh Software. No player logs or accounts were used.
