# How often did someone miss mate?

In the lowest rating band, players missed more than half of their chances. Fewer than one game in four contained a miss. Both statements describe the same 1,500 games.

## Reproduce the chart

Download the files together and run these commands from their directory. Use a fresh project or virtual environment.

```sh
python3 -m pip install matplotlib==3.11.2
python3 chart.py
# Three-game example
python3 - <<'PY'
import chart
rows = [dict(rating_band="Example", games=3, turns_with_mate=4, misses=2, games_with_miss=1)]
chart.chart(rows).savefig("example.png")
PY
```

The script checks count inequalities, computes each row before rounding, handles an empty denominator explicitly and draws the two panels on identical scales. For a second chart, try this three-game sample. Game A has two misses, then mate. B has no chance. C gives mate at once. Expect 50.0% and 33.3%. For a different dataset with proportions over 60%, widen the axis and move the raw counts to a separate column.

## Check the result

Across the eight groups, misses per opportunity range from 54.7% to 18.7%. Games with at least one miss range from 22.7% to 2.1%.

The scales match. A point on the left represents a fraction of opportunities. A point on the right represents a fraction of games. The counts alongside each point give its denominator.

## Scope and credit

Both players fell in the same Lichess rating band. Each band supplied 1,500 randomly sampled rated standard games with ten minutes and no increment from September 2026. Abandoned games, rules infractions and games shorter than one move by each side were excluded. Equal quotas give each band equal weight here. These are sample descriptions, not population estimates or evidence that rating causes the differences.

[Chess Moment study and original table](https://boardgammon.com/chess/missed-checkmates/). Original games via the [Lichess open database](https://database.lichess.org/) under CC0. Poyesh Software prepared this AI-assisted lesson. Original figure and article CC BY 4.0, example code MIT under the repository license. External packages retain their own licenses.
