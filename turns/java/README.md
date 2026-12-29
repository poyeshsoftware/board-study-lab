# Testing a legal step that ruins a whole turn

You are testing a move generator. A checker on point 8 can move two spaces to point 6 and land on the opponent's lone checker. The step is possible. Can your program safely add the hit to its list of legal turns?

Here is a regression case you can keep in one screen. White has two checkers left, on 8 and 12. White moves toward 1. Black has one checker on 6 and blocks 5, 11, 14, 15, 16, 20 and 22. The roll is 1 and 2. Try these two lines before opening the code.

| First step | Remaining die | What happens next |
|---|---:|---|
| 8 to 6 | 1 | From 6 the destination is 5. From 12 it is 11. Both are blocked. |
| 8 to 7 | 2 | From 12, 10 is open. Both dice can be used. |

A test such as `assertEquals(6, from - die)` passes in the first case. So can a test that checks whether 6 is open. The missing assertion concerns **all the alternatives available at the start of the turn**. Because at least one path spends both dice, the one-step hit is illegal. The [backgammon movement rules](https://boardgammon.com/backgammon/rules/) explain the full-turn requirement. Poyesh Software develops Boardgammon.

## Run the regression suite

The solver uses only the Java 17 standard library. The test suite also needs a JDK, the [JUnit Platform Console Standalone 6.1.3 JAR](https://repo.maven.apache.org/maven2/org/junit/platform/junit-platform-console-standalone/6.1.3/) and the [reference table](../turns.csv). The JAR is a build tool and is not included in this repository. From this directory on macOS or Linux, point the script at an absolute path to the downloaded file.

```sh
JUNIT_JAR="$HOME/Downloads/junit-platform-console-standalone-6.1.3.jar" sh run.sh
```

Expect eight passing tests. One test reads 43,200 decisions, including both orders of the dice. If you have moved the table, set `TURNS_CSV` to its absolute path. Compilation takes place in a temporary directory. To compile without the test runner, use `javac --release 17 TwoCheckerTurn.java`.

Try this in JShell with `jshell TwoCheckerTurn.java`. JShell imports java.util by default.

```java
var p = new TwoCheckerTurn(8, 12, 6, Set.of(5, 11, 14, 15, 16, 20, 22));
var answer = p.assess(1, 2);
answer.outcome()        // MAXIMUM
answer.used()           // 2
answer.legalSequences() // 3
answer.example()        // one turn using both dice
```

## Choosing the right assertions

The search in [TwoCheckerTurn.java](TwoCheckerTurn.java) visits complete turns, stopping when no remaining die is playable. It branches on the die as well as the checker. A double supplies four equal dice. At a stack, moving either identical checker produces the same step. Counting both would inflate the number of sequences.

Each candidate is a list of steps. First keep the longest lists. Only if that length is one and the dice differ, retain the higher playable die. Finally, test whether any surviving list contains a hit. A checker can hit and then move away, so looking only at the final position loses information.

| Outcome | What to verify |
|---|---|
| `ALLOWED` | At least one complete legal sequence visits the target. The returned example is such a sequence. |
| `UNREACHABLE` | No sequence reaches the target, even before filtering. |
| `MAXIMUM` | A hit was possible only in a shorter sequence. |
| `HIGHER` | A hit survived the length test and lost the higher-die comparison. |

A pass contributes one empty sequence. A destination of zero means borne off. Distinct paths can lead to the same final board. The order of the input dice cannot affect the result. The solver sorts them once to make its example reproducible.

## Break the implementation on purpose

In a scratch copy, replace `legal = longest;` with `legal = ends;` in the declaration of `legal`. Run the suite again. The corner case wrongly allows the hit because the program is asking about every reachable ending. Revert that edit. Now remove just the higher-die filter. The first example passes again, but the second regression in [TwoCheckerTurnTest.java](TwoCheckerTurnTest.java) should fail.

For that second case White starts on 7 and 16, the target is 5, and the roll is 2 and 5. Points 6, 11, 14, 15, 17, 20 and 24 are blocked. Playing 7 to 5 uses the smaller die. Playing 7 to 2 uses the larger. No two-step line exists, so only 7 to 2 is permitted. Conversely, when the larger die cannot be used at all, the smaller one remains legal. The third test guards against rejecting it.

## What the fixture tells you

[The fixture generator](../enumerate_turns.py) builds 1,200 synthetic layouts and uses a separate labeled-checker traversal to check hit eligibility. Both the Java and Python implementations share a rule interpretation. Agreement is evidence of consistency within this small model. The hand cases matter because two implementations can share a mistaken assumption.

The CSV reader handles this exact generated format, which has no quoted fields. It is unsuitable for arbitrary CSV imports. This solver covers a single turn with two White checkers on the board, all other White checkers off, a lone opposing target and closed points. It does not handle bar entry, opening arrangements, future turns, cube decisions or match scoring. Layouts were selected for testing. Their frequencies say nothing about how often these cases arise in play.

Code MIT. Original text and tables CC BY 4.0. See the [credits](../../CREDITS.md). Developed with AI assistance.
