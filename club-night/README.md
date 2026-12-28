# Should the same two players sit down again?

A volunteer running a 90-minute club night has a choice. Two players have finished
while every other table is busy. Should they start again immediately or wait a
few minutes for someone new? **Club Night** is a NetLogo 7.0.4 teaching model
for comparing those policies with the same arrivals and playing speeds.

[Download the model](https://poyeshsoftware.github.io/board-study-lab/club-night/club-night.nlogox)
· [Inspect all 120 runs](reference.csv) · [Check a new export](summarize.py)

## A ten-minute experiment

1. Open `club-night.nlogox` in [NetLogo](https://www.netlogo.org/).
   Set **club-size** to 4, **trial-seed** to 17 and **cooldown** to 0.
   Click **Setup**. The sliders are sampled at setup, so start again after changes.
2. Click **Step** until you see two downward triangles. Read the label as
   *player number / games started*. Up means due to arrive, right means
   available and down means playing. The view is a roster. Distance has no effect.
3. Click **Run** and let it stop at minute 90. Write down starts, repeats and
   the longest wait. In the Command Center, run `show reconciled?`.
4. Repeat with cooldown 5 and the same seed. Predict what happens with 20 players
   before trying the second pair of runs.

These are the values to look for at closing, using seed 17.

| Players | Cooldown in minutes | Starts | Repeats | Median wait | Longest wait | Idle person-minutes |
|---:|---:|---:|---:|---:|---:|---:|
| 4 | 0 | 24 | 22 | 0 | 4 | 7 |
| 4 | 5 | 21 | 1 | 2 | 5 | 65 |
| 20 | 0 | 95 | 61 | 0 | 3 | 11 |
| 20 | 5 | 90 | 1 | 0 | 5 | 65 |

Ask how the last line can have a median of zero. Each start ends two waiting
spells. At least half the completed spells are immediate, yet many small waits
can add up. The sum also includes open waits at closing. It would be a mistake
to tell a club that nobody waited.

## What counts as a repeat?

If Ada's last opponent was Bo, that pair counts as a repeat even if Bo has
since played someone else. The longer of the two current waits must reach
the cooldown before the pair can play each other. At minute 23, a player who
has waited since minute 18 may immediately face a returning former opponent
under the five-minute policy. Two players free since minute 22 cannot do that yet.

A game means one uninterrupted use of a table. If the players are playing to
a target score, decide what brings them back to the queue. For example, the
[backgammon rules on points and the doubling cube](https://boardgammon.com/backgammon/rules/)
explain why the number of games in a match can vary. For a first-to-five event
where the pair keeps its table, a whole match would be one seating. Measure
whole-match durations before changing the pace model for that setting.

## Pairing and timing

- Everyone arrives once, at a uniform integer minute from 0 to 20. Each player
  independently draws a fixed pace from 4 through 12 minutes. The slower pace
  determines the duration of a seating. Tables are unlimited.
- At each minute from 0 through 89 the longest-waiting available player gets
  the first eligible partner in queue order. Lower player number breaks ties.
  People without a partner wait. This is a greedy scheduling rule. It makes
  no attempt to find the largest feasible set of pairs.
- Count a start immediately, including a game that will finish after closing.
  Two available players who remain unpaired for one minute contribute two idle
  person-minutes. The screen at minute 90 shows who is free when new games stop.
- `median-start` uses completed wait spells including zeros. The sentinel −1
  means the first game has yet to start. `longest-spell` includes unfinished
  waits. `never-seated` counts people who arrived but never started a game.
  `still-waiting` counts everyone available at close, including people who just
  finished then. For four players at seed 17 and cooldown zero it reports two
  people, both with zero open minutes.
- `reconciled?` checks that seat assignments and completed waits each equal
  twice the starts, and that completed plus open waiting equals total idle time.
  It cannot check whether a different pairing would have been better.

## Reproduce the comparison

Choose **Tools → BehaviorSpace** and run the bundled **club-night** experiment.
Select **Table output**, save as `runs.csv`, and leave the experiment settings
unchanged. The file contains a single final row for each combination of two
roster sizes, two cooldowns and seeds 1 through 30. The exported time stamp and
row order can differ between machines. Use Python 3.10 or later with its standard
library in this directory.

```sh
python summarize.py reference.csv
python summarize.py runs.csv > comparison.csv
python -m unittest -v test_summary
```

The checker rejects missing or repeated scenarios, wrong time horizons and
rows where NetLogo reports failed accounting. The table omits individual wait
spells, so the checker cannot reconstruct their sum. It pairs by roster size and seed. Each change is the value
under five minutes minus the value under zero minutes, averaged over 30 paired
evenings. Counts in the final three columns are lower, unchanged or higher.
The example below rounds only after computing the differences.

| Players | Measure | Mean at 0 | Mean at 5 | Mean change | Lower | Same | Higher |
|---:|---|---:|---:|---:|---:|---:|---:|
| 4 | Starts | 18.37 | 15.20 | −3.17 | 27 | 3 | 0 |
| 4 | Repeats | 15.30 | 3.37 | −11.93 | 30 | 0 | 0 |
| 4 | Idle person-minutes | 9.33 | 60.93 | +51.60 | 0 | 0 | 30 |
| 20 | Starts | 92.03 | 87.93 | −4.10 | 24 | 2 | 4 |
| 20 | Repeats | 62.37 | 0.17 | −62.20 | 30 | 0 | 0 |
| 20 | Idle person-minutes | 10.23 | 72.57 | +62.33 | 0 | 0 | 30 |

**A counterexample.** Try 20 players and seed 11. Waiting five minutes allows
89 starts versus 86 even though idle time rises from 8 to 68 person-minutes.
Changing partners changes which playing speeds overlap. Counting starts alone
can hide that cost. For cross-size comparisons divide total idle time by roster
size before interpreting the difference.

## Where the model stops

These are synthetic scenarios. Actual clubs have limits on tables, preferences,
departures and variable game lengths. A repeat can be welcome. Nobody's
satisfaction was observed. To test a different tie-breaker, rotate the first
player at each minute, keep arrivals fixed and compare the longest wait as
well as the average. Changing seeds, roster sizes or time horizons also requires
updating the expected design in the checker.

Poyesh Software develops Boardgammon. This AI-assisted teaching example uses
no player records, accounts or network calls. Code and sample output are
covered by the [MIT license](../LICENSE).
