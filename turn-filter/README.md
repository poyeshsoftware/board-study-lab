# Turn Filter

[Play all three rounds](https://poyeshsoftware.github.io/board-study-lab/turn-filter/). The starter program accepts every path with at least one move. On board 2 it fails four rolls out of 36. Inspect the first cross. Can you repair the filter without mentioning either die by name?

The editor accepts one Boolean expression, like the condition in a SQL WHERE clause. A true result keeps a path. Each ordered roll gets a tick only if **every** path was classified correctly. Two different paths can land on the same square but deserve different answers. You are writing a test for each path, not deciding whether some path can win.

## A ten-minute debugging exercise

1. **Look for a counterexample.** Start on board 2 with 1 and 2. Compare 8 → 6 with 8 → 7 then 12 → 10. After the hit, neither 6 → 5 nor 12 → 11 is open. A different first move makes the second die usable. Which two column values expose that difference?
2. **Add a condition.** Keep as many steps as possible and require a visit to the blot. Use the same rule for every path, even when none qualifies. Ignore the one-step tie until round three.
3. **Test a tempting shortcut.** On board 37, roll 2 and 5. The 2 hits but the higher die must be used. On board 3, roll 2 and 6. The 6 is blocked. Run a rule against both boards before deciding which column describes a higher *playable* die.
4. **Explain a green tile.** Find a roll where every path is discarded correctly. Contrast that with a roll where several paths work. A green tile tells you the classification was correct. It says nothing about whether White can hit.

Select any square to inspect the first disagreement, then expand the path list. Click Next failed roll to move through a failing batch. Ctrl+Enter or Command+Enter runs the expression. Switching rounds keeps edits for this visit. Reset rule restores that round's starter. Reload to clear the session.

## Language and data

| Column | Meaning |
|---|---|
| used | Number of steps taken on this path |
| best | Largest step count on this board with this roll |
| hit | 1 if any step lands on the lone opposing checker, otherwise 0 |
| first | Die used for the first step, or zero on a pass |
| top | Largest first die on any path, or zero on a forced pass |
| high | Larger face on the dice, whether playable or blocked |

Compare two columns, a column and a digit, or two digits from 0 to 6. Use =, ==, !=, <, <=, > or >=. AND binds more tightly than OR. Parentheses group complete comparisons. Names are case insensitive. The parser accepts up to 200 characters. It interprets a finite grammar locally. It cannot run arbitrary code. Example: `hit = 0 AND (first = 1 OR first = 2)` finds misses that start with a small die.

## Solutions for instructors

- Round 1 · `used = best`. A forced pass is correct when best is zero.
- Round 2 · `used = best AND hit = 1`. This is an intermediate specification that ignores higher-die priority.
- Round 3 · `used = best AND hit = 1 AND (used != 1 OR first = top)`. Only a one-step outcome has to pass the extra comparison. The top field is taken across all paths. If one step is the maximum, every path with a move is already one of the longest.

White counts down from 24 toward 1 with thirteen checkers off. The remaining two white checkers have distinct starting points. Black has one exposed checker and seven pairs on closed points. Both bars begin empty. Only the current turn is considered. The black checker goes to the bar after a hit. It cannot block White on a later step. Doubles supply four moves. The [movement rules](https://boardgammon.com/backgammon/rules/) explain the higher-die obligation and when a checker can bear off.

## Reproduce the tests

From this directory run `python3 -B build.py` and then `node test.cjs` with Python 3.10+ and Node 18+. Open index.html locally to play. No dependencies or network service are needed. The neighbouring turns and hit directories provide the reference implementations.

The [original corpus](../turns/) supplies 24 fixed layouts chosen for instruction. All 36 ordered rolls per board yield 864 test groups and 2,939 terminal paths. A terminal path stops only when no remaining die can be used. The grader maximises the pair (steps taken, sum of dice spent). The second component can break a tie only when exactly one step is possible. The Python build cross-checks the existence of a legal hit using an independent labelled-checker search. The Node tests compare the **exact set of kept paths** against the separate JavaScript solver, and check syntax errors, operator precedence and three intentional mistakes.

The test deck is finite. Passing is evidence for these cases, not a proof over all possible games. It does not estimate match frequencies or move quality. No player records, cookies or uploaded solutions are used.

Poyesh Software, with AI assistance. [MIT code](../LICENSE) and [CC BY 4.0 original exercises and data](../CREDITS.md).
