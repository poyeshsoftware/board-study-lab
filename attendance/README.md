# How much of a club ranking comes from showing up?

In the [worked season](examples/roster.csv), player 2 has the highest hidden
strength in the league. After seven games, player 2 trails player 0, who has
played 22, under a lottery. Change only how opponents are chosen. Now player 2
ranks above player 0. The number of games and the players' strengths have stayed
the same. Which of the two tables would you trust?

This is a small, reproducible simulation for teaching measurement and selection
bias. It gives you something a live standings table cannot provide, the
underlying order of skill. Every player and result is synthetic.

## Reproduce the experiment

Use Python 3.12 and the standard library from this directory. No API credentials,
game accounts or downloaded data are required. The CLI creates a new directory
for each invocation and refuses to replace one.

```sh
python -m unittest -v
python league.py first-run
python league.py smaller-update --k 12
python league.py larger-update --k 48
python league.py half-season --weeks 12
```

The default is 200 seeds, 24 weeks and an update factor of 24. Use `--seeds 3`
for a quick walk-through. The fixed samples use CPython 3.12. Other releases or
floating point implementations may change some draws, ties or schedules.

### Follow the first game by hand

1. Open [attendance.csv](examples/attendance.csv) and filter to week 1.
   If a bye is needed, remove the person with the fewest previous byes, breaking
   ties by the smallest bye priority. Keep the remaining rows in priority order.
2. Look at [games.csv](examples/games.csv). The first lottery game is player 1
   versus 18. Both are rated 1,200. The expected score for player 1 is 0.5.
   The observed score is 0, so the change is 24 × (0 − 0.5) = −12. The two
   ratings become 1,188 and 1,212. The league total stays fixed.
3. Filter [roster.csv](examples/roster.csv) to players 0 and 2. Compare the
   game counts under both schedules. Their final lottery ratings are 1,281.19
   and 1,228.63. Pairing neighbors gives 1,202.75 and 1,237.83.
4. Sort by games. Player 3 had two visits and left at midseason. Does a
   six-game eligibility rule improve the rating, or just remove this comparison
   from the report? Recompute the fraction with both denominators below.

**Answer key.** Seventeen players attend in the first week. Player 10 receives
the bye because the smallest bye priority among those present is 2. At the end,
players 3, 9 and 16 have fewer than six games. The remaining 21 people give
21 × 20 / 2 = 210 pairs. The lottery scores 219/276 overall and 172/210 among
the eligible players. Neighbors scores 221/276 and 173/210 respectively.

## Design

Each season has 24 players. Their fixed skills are a random permutation of
1,000 through 1,460 in steps of 20. Every public rating starts at 1,200.
The initial casual group is chosen independently of skill. Selective withdrawal
later depends on skill. For a given seed,
the two policies share arrivals, byes, player strength and a potential game
outcome for **every** pair in **every** week. No player plays twice in a week.

| Attendance | How the calendar is made |
|---|---|
| `all` | All 24 players attend every week. |
| `uneven` | Twelve people attend independently with probability 0.40 and twelve with probability 0.95 each week. |
| `withdraw` | Start with uneven attendance. Six people drawn uniformly from the whole roster stop after the first half. |
| `selective` | Start with uneven attendance. The six lowest hidden strengths stop after the first half. This is a stress test. |

For an odd number of weeks, the first half uses the integer part of weeks
divided by two. With an odd number of attendees, the person receiving a bye
gets no points and has no rating update. A new random order settles ties in
previous bye counts. A **separate** random order chooses opponents. Using one
order for both decisions can bias which players meet after a bye.

The **lottery** pairs consecutive players in that second random order.
**Neighbors** sorts the same list by current rating, lowest first, keeping the
random order within ties, then pairs adjacent players. Both allow rematches.
Consequently the number of games per person is identical in each paired season.
The policies differ in opponent mix and can generate quite different results.

For strengths A and B the chance A wins is
`1 / (1 + 10 ** ((B - A) / 400))`. Compare it with the uniform draw for the
unordered pair and week, always from the lower numbered player's perspective.
Only the two assigned players receive an update. Use the same formula with
current ratings in place of strength to compute the expected score. Add
`K × (observed − expected)` to one rating and subtract it from the other.

## What the simulation measures

At the end, compare each of the 276 unordered player pairs. Award one for
correct order, half for exactly tied ratings and zero for reversed order.
Average those scores within each season, then average the seasons equally.
The all-roster measure includes absent and withdrawn players. The eligible
measure keeps only those with at least six games. When fewer than two qualify,
the eligible score is blank and that seed is excluded from that comparison.

| Attendance | Lottery agreement | Neighbor agreement | Change in percentage points | Monte Carlo SE in points |
|---|---:|---:|---:|---:|
| All | 85.46% | 84.38% | −1.09 | 0.30 |
| Uneven | 80.36% | 80.79% | +0.43 | 0.33 |
| Random withdrawal | 79.09% | 79.05% | −0.04 | 0.35 |
| Selective withdrawal | 76.25% | 76.84% | +0.59 | 0.31 |

The last two columns use unrounded within-seed differences, neighbors minus
lottery. The standard error is their sample standard deviation divided by the
square root of the number of contributing seeds. This measures simulation noise
under the stated assumptions. Real-world uncertainty is outside its scope.
A game or pair is not an independent season. Treating every pair as independent
would ignore the many comparisons involving the same player.

**A useful trade-off.** With everyone present, the lottery gives a player an
average of 15.03 distinct opponents, compared with 12.19 under neighbors.
With selective withdrawal, the eligible-only lottery score rises from 76.25%
to 78.33% while an average of just 21.43 people qualify. The ratings themselves
did not change when the filter was applied. In all four settings the policies
have identical eligibility and short-schedule counts by construction. In each
of the three uneven settings the agreement change is less than two Monte Carlo
standard errors from zero. The order of the sample means alone is weak evidence
for choosing a policy.

### Try to reverse the finding

These are changes in agreement in percentage points, using the same 200 seeds.
A positive number favors neighbors. Keep an eye on how small several of these
differences are compared with the simulation errors in the linked tables.

| Setting | All | Uneven | Random withdrawal | Selective withdrawal |
|---|---:|---:|---:|---:|
| [K = 12](examples/k12.csv) | −1.22 | +0.49 | −0.03 | +0.96 |
| [K = 48](examples/k48.csv) | −0.12 | +0.78 | +0.22 | +0.14 |
| [12 weeks with K = 24](examples/w12.csv) | −0.12 | +0.46 | +0.05 | −0.17 |

Shortening the season changes the dropout week too. The selective-withdrawal
difference changes sign, but the shorter estimate is smaller than one Monte
Carlo standard error. These runs give little reason to declare a universal winner.

## Files and checks

- [settings.txt](examples/settings.txt) records the seeds, weeks and update factor.
  [results.csv](examples/results.csv) contains the means, paired change and
  standard error. [seasons.csv](examples/seasons.csv) has one row per policy,
  profile and seed. `eligible` counts players with six or more games,
  `short_schedule` counts players below three and `opponents` averages distinct
  opponents across the 24 players, including zeros.
- The roster, attendance and games files describe seed 1 under random withdrawal
  only. Player IDs run from 0 to 23. Week, priority and bye priority start at 1.
  Bye priority is drawn across the whole roster, so gaps are expected.
  `casual` flags a 40% attendee. `withdraws` flags a midseason departure.
  `left_win` is one for a win by the lower numbered player. No draws occur.
- [Tests](test_league.py) cover the 276 pair indices, tied standings, paired
  attendance, one game per week, conserved ratings, conditional bye fairness,
  identical results for shared fixtures and the short-season missing value.

## What would change in chess?

Draws, color, time controls, skill development and players leaving in response
to a loss are absent here. As an exercise, use the [Chess Moment lesson on
checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/)
to distinguish a draw from a loss. Give a draw a score of 0.5 in the update.
Before running it, decide how the draw probability depends on the difference in
strength and how to keep the three outcome probabilities consistent. To preserve
expected score p, the win probability plus half the draw probability must be p.
All three probabilities must be nonnegative and sum to one. Describe
the new model separately.

Poyesh Software develops Chess Moment. This AI-assisted experiment is unrelated
to its production rating system. [MIT code](../LICENSE) and
[CC BY 4.0 teaching materials and tables](../CREDITS.md).
