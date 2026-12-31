# Where did the other openings go?

A chart of the ten most common first-move pairs leaves out 2,537 of the 12,000 games. Which group has the largest share outside those ten?

## Reproduce the chart

Download the files together and run these commands from their directory. Use a fresh project or virtual environment.

```sh
npm install --ignore-scripts @rawgraphs/rawgraphs-core@1.0.0 @rawgraphs/rawgraphs-charts@1.1.0 jsdom@25.0.1
node render.cjs
```

Sum wins for White, draws and wins for Black in each row. Group the ten rows by rating band. Subtract their sum from 1,500. Open counts.csv in RAWGraphs, choose Stacked Bar Chart, map Band to Stacks and both numeric columns to Bars with Sum. Use original order. The script uses the same RAWGraphs libraries, then adds two print colours, a responsive viewBox and counts inside the amber blocks.

## Check the result

Eight equal stacks. Games outside the ten range from 285 at 1200–1399 to 362 at 2200 and above.

Each rating band contains 1,500 games. The lower teal block counts the same ten pairs in every band. The upper amber block counts the remainder.

## Scope and credit

Both players fell in the same Lichess rating band. Each band supplied 1,500 randomly sampled rated standard games with ten minutes and no increment from September 2026. Abandoned games, rules infractions and games shorter than one move by each side were excluded. Equal quotas give each band equal weight here. These are sample descriptions, not population estimates or evidence that rating causes the differences.

[Chess Moment study and original table](https://boardgammon.com/chess/opening-statistics/). Original games via the [Lichess open database](https://database.lichess.org/) under CC0. Poyesh Software prepared this AI-assisted lesson. Original figure and article CC BY 4.0, example code MIT under the repository license. External packages retain their own licenses.
