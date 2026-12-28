# Which rolls reach the blot?

Open **index.html** in the rolls folder of the extracted lesson. Try the printable **worksheet.html** first, then compare your answers to the diagram. The activity works offline. Optional reading links need internet access. Designed for ages 11–16 or a first introduction to probability. No prior knowledge of backgammon is required.

## A 15-minute activity for a first probability lesson

Students should be able to explain why moving the same dice in either order can give two routes but only one outcome. By the end, they should be able to calculate an exact probability and explain why it changes when a landing point closes. Start with the difference between rolling a particular number and rolling a pair with a particular sum.

Allow five minutes for the questions, five for comparing rolls with a partner and five for an individual check. For the check, move the target to five pips. Ask which single intermediate block would reduce the number of successful rolls. The answer is none. For each of 1–4, 4–1, 2–3 and 3–2, the other move order stays open. No double reaches exactly five in at most four steps. Eleven direct rolls and four combinations succeed.

## Five minutes at the board

1. Set the distance to six and clear the blocks. Ask which rolls reach the target in one step. Count both orders of a roll with different faces.
2. Select 2–4 and block point 2. Try 2–2. Which roll still works, and why?
3. Block point 4 as well. Does the probability drop by one or two more outcomes? Compare 3–3.
4. Predict what happens at seven pips before changing the distance. Then try twelve pips. Which three doubles succeed on an open path?

**Key.** At six pips, one or both dice show six in 11 rolls. Six more rolls reach six by adding steps. They are 1–5, 5–1, 2–4, 4–2, 2–2 and 3–3. With point 2 closed, 2–2 fails, but 2–4 and 4–2 can both use 4 first. When point 4 closes too, both of those rolls fail. The counts fall from 17 to 16 to 14 out of 36. At seven pips the six ordered pairs summing to seven work. At twelve pips the successful doubles are 3–3, 4–4 and 6–6.

## What the numbers mean

A single checker starts at offset 0. The target is a single opposing checker at distance 1 through 12. An intermediate point is open or occupied by a pair of opposing checkers. A maximum of seven pairs leaves a fifteenth checker for the target. Offsets are measured in the direction of movement. They are not absolute board point numbers.

Both dice are fair and independent. Test both move orders for unequal dice, and up to four equal steps for doubles. Stop at the first exact landing on the target. An intermediate block matters only when a step lands on it. Count each ordered roll once, even when both move orders succeed. The probability in a fixed layout is successful_rolls divided by all_rolls.

**Limits.** This is a geometric reachability exercise. It excludes other moving checkers, mandatory bar entry, forced dice usage, the rest of the turn, contact elsewhere and bearing off. The layouts do not represent the frequencies of real positions. The output cannot establish real match hit rates, fairness, optimal play, move legality on a full board or expected wins.

## Working with the files

- **layouts.csv** has 3,796 rows plus a header. A stable layout_id combines distance with the decimal value of a bit mask whose least significant bit represents offset 1. closed_points is a space-separated list of offsets. An empty field means none. The four disjoint outcome counts sum to 36. successful_rolls counts direct and multistep together.
- **rolls.csv** has 136,656 rows plus a header. Join on layout_id. The key is (layout_id, die_a, die_b). A direct outcome needs one step. A multistep outcome needs two to four. A blocked outcome would work on a clear path. An out_of_reach outcome has no candidate route. Routes list successive offsets with > between landings and | between alternatives. An empty routes field is an empty set.
- **Download 36 rolls** in the HTML exports one self-contained view. The interactive view combines direct and multistep as reaches. Each export includes the distance and block list.
- **generate.py** rebuilds the two full CSVs in this directory with Python 3.9 or later. Run `python3 generate.py` from an extracted copy. It overwrites those two CSVs. No third-party packages are needed.

The generator compares enumerated paths with an independent arithmetic rule for every outcome. It checks die symmetry, direct outcomes, monotonicity when adding a block, row counts and hand-verifiable examples. For practice, group by distance and closed_count. Find two positions with the same number of blocks and different probabilities. Discuss why block location matters.


## Reproduce the sensitivity table

In a spreadsheet, filter layouts.csv to distances of 6 and closed_count of 0 or 1. Find the minimum successful_rolls, then subtract it from the count at zero blocks. Repeat for all distances. The optional build script at the root, build_notes.py, regenerates the summary and the printable teacher guide with Python and the Markdown package. The lesson and the experiment itself need no packages.

[Movement rules](https://boardgammon.com/backgammon/rules/) · [Open-board probabilities](https://boardgammon.com/blog/backgammon/backgammon-dice-probability/)

Original activity and tables © 2026 Poyesh Software, shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cite [Board Study Lab](https://poyeshsoftware.github.io/board-study-lab/rolls/) and mark adaptations. The source code is MIT licensed.
