# Seven or eight?

An introductory probability lab for pairs or individual study. It assumes addition, fractions and a willingness to count outcomes. Prior backgammon experience is unnecessary.

## Getting started

Save index.html and open it locally. All questions and feedback run offline. Keep rolls.csv and check.py beside the page for the optional activities. The first printed page is the exercise. The next contains the explanation. If you have only one copy, cover the key and let two pupils mark a blank six-by-six grid in pencil.

Each cell represents one ordered pair of independent fair dice. Press a cell again to change a selection. Use the question selector for a fresh grid, then check your answer. The step display changes labels without changing your choices. The raw roll appears in the row and column and is included in each button’s accessible name.

## Reproduce the results in a spreadsheet

Open the CSV as comma-separated integers with one header row. The red die is column A, the white die B. C counts spots, D counts offered steps. E to H are binary flags for a six, a spot total of six, at least twelve steps and a double. Zero means false.

1. In a spare column enter `=IF(A2=B2,4*A2,A2+B2)` and copy through row 37. Compare each value with column D. In some locales use semicolons as formula separators.
2. Compare `=AVERAGE(C2:C37)` and `=AVERAGE(D2:D37)`. They are 7 and 49/6 respectively. Sum E, F, G and H. Expect 11, 5, 4 and 6.
3. Independently run `python3 check.py` from this folder. It checks all pairs, each score and each event. The printed fractions are means or event probabilities. Swap the red and white columns and predict what should change.

## An extension for early finishers

If doubles gave three moves instead, only six scores would change. Their combined bonus would be 21. The mean would be 7 + 21/36 = 91/12. If doubles gave two moves, the scores would be identical to spot totals. Give one point for distinguishing events, one for correctly weighting mixed rolls and one for explaining why a board may reduce the amount played.

## Boundaries and reuse

These are enumerated possibilities, not observations. No board position, optimal strategy, game result or random-number generator is evaluated. No player data or account is required. Poyesh Software also publishes Boardgammon. The rules link is optional. Original educational material with AI assistance, under the repository MIT license. Keep the license notice with redistributed copies.
