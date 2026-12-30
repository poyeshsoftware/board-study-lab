# Which die gets you back in?

A six-minute backgammon lesson for pairs. Players who know the higher die rule sometimes use it too early. These examples separate the decision to enter from the duty to finish a turn.

Use the [playable lesson](https://poyeshsoftware.github.io/board-study-lab/bar-choice/) in a browser, print a copy or use [the slide text](lesson.md). No account or physical board is required. The lesson keeps the same point numbers for both players. Standard backgammon rules apply. White travels toward 1. Black travels toward 24.

## Presenter notes

1. **Ask for a prediction.** Allow six minutes. One reader will name both moves while the other challenges the order. The roles swap for Black.
2. **Set the position.** Count all 15 checkers of each colour. On paper write 24, 23, 19, 17, 10, 8, 4 and 1 in descending order. Mark 24, 17 and 8 as closed to White. Place one token beside the list for the bar. A second token starts at 10.
3. **Name the two entries.** Start by asking what the die means. Bar to 19 consumes a 6 and bar to 23 consumes a 2. Ask the second reader to name a blocked point.
4. **Vote in private.** Give ten seconds to pick A, B or C and to name the rule that supports it. In a linear reading, pause before each of the next three answers. For a shorter session, follow one branch and jump to the comparison.
5. **A.** Ask the pair to prove where the 2 could land. They should name both 17 and 8. The checkers on 1 cannot leave while a white checker is outside White’s home board.
6. **B.** Ask which checker plays the 6. The entered checker cannot land on 17. A different checker can jump over 8 because only the landing on 4 matters for a single die.
7. **C.** Ask for the position after just the first move. The white checker would still be on the bar. An identical final position can hide the illegal order.
8. **Compare.** Have the pair say the four candidate second landings aloud. Only 4 is open. If someone suggests combining the dice, ask for a legal intermediate landing.
9. **State the tie-break.** Suppose a second black pair also blocks 4. Now each entry works by itself and neither leaves a legal move. White must use the 6. To set this up, take two black checkers from 24. See [Boardgammon rules, sections 10–13](https://boardgammon.com/backgammon/rules/#using-both-dice).
10. **Change one fact.** Restore the starting position. Move one black checker from 8 to 24. Compare the hit with B. Neither player needs to decide which legal turn is strategically stronger.
11. **Reverse the task.** Set up a fresh position for Black. Keep the same point numbers. A 3 enters on 3. A 5 enters on 5. Ask the new speaker to give both moves before revealing the answer.
12. **Check for transfer.** After entering on 5, a 3 would take the new checker to 8 or the checker on 14 to 17. Both are closed. From 3, moving 5 also leads to 8, so the checker on 14 must move to 19. Give credit for the complete ordered turn and the reason the other entry fails.

## Reproduce the checks

[check.py](check.py) uses the Python 3 standard library to explore both die orders and every moving checker. Run it from a terminal with **python3 check.py**. It asserts the exact sequence in each of four positions. Each result names the die, starting point and landing point in order. White uses 25 and Black uses 0 to denote the bar. The script handles these particular two-die examples only. Bearing off is impossible in every turn tested. It does not evaluate position strength, doubles, or a full match.

The [rules guide](https://boardgammon.com/backgammon/rules/) covers blocking, hits and bearing off. Poyesh Software publishes Boardgammon. AI assisted with the examples and code. Original teaching material is [CC BY 4.0](../CREDITS.md). The code is [MIT](../LICENSE). Keep credit and identify changes when adapting the exercise.
