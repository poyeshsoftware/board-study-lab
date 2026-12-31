# Pair Finder

Use in a MakeCode Arcade JavaScript project. Replace main.ts with the included file. No extensions or account data are required. The optional local check uses Node.js 24 and runs with `node check.cjs`. It checks the lesson logic with display stubs. Test the live simulator as well.

## Play with a partner

Use the arrows to move the yellow border. The number above it is the first die. The number to the left is the second. A chooses a square and B clears this round, including its miss count. The border wraps at the edges. Good guesses leave a plus sign. A repeated plus costs nothing. Wrong guesses add one miss, up to 999, with no timer. Once the target count is complete, read the fraction aloud. A starts the next question. The fifth leads back to the first.

Try (1, 6) and (6, 1). The sum is identical, but the grid keeps both because the dice have changed places. With two fair, independent dice the 36 squares are equally likely. The game enumerates possibilities. It does not roll dice.

## Five answers

1. A sum of seven forms a diagonal of six squares. Each first die has one partner.
2. Doubles occupy the opposite diagonal, six squares in total.
3. At least one six covers a row and a column. Count the crossing only once to get 11.
4. Totals above nine have 3 + 2 + 1 = 6 possibilities.
5. A gap of two gives four pairs above and four below the doubles diagonal. Count both orders to get 8.

After the game, ask for a new rule. Change the final condition in qualifies to a gap of three. Change its label too. Predict the new answer of six before playing. The checker includes independent expectations for the original rules and should now fail until you update that specification as well.

A related question during [backgammon on Boardgammon](https://boardgammon.com/) is how often a six is available. The third round counts rolls showing six. A legal route to a specific point can involve several moves and depends on the board.

Original project by Poyesh Software, developer of Boardgammon, with AI assistance. MIT licence. No stored game histories, ads or telemetry in the project code.
