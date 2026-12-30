# Last Checker Hit Audit

Can the last checker hit a blot? Can it avoid doing so? A tool for a local assistant can return an exact fraction and still leave a student unable to tell those two questions apart. This one returns both answers and a short witness for each legal sequence.

[Worked lesson](https://poyeshsoftware.github.io/board-study-lab/last-checker/) · [Open WebUI tool source](last_checker.py) · [Executable tests](test_last_checker.py)

## Set up the board first

You have borne off fourteen checkers. Your last checker moves from a higher point toward zero. Your opponent has exactly one exposed checker ahead of you and two checkers on each listed closed point. All other checkers have been borne off. Neither side starts on the bar. Assume two independent fair six-sided dice. This is a constructed exercise, with no attempt to reconstruct the history of the position.

If the question is simply “I'm five away, can I hit?”, ask for the start point, the target, closed points and confirmation of this model. If the moving side has a second checker, stop here. It might absorb an otherwise unplayable die and change the result. A language model could guess a missing input. Check the first line of the output against the physical board. The software cannot detect omitted pieces.

## Run without a model

Save both Python files in one directory and run these commands from that directory with Python 3.10 or later. No installation, file access from the tool or network connection is required for the calculation.

```sh
python3 -m unittest -v
python3 -c 'from last_checker import audit; print(audit(7, 2, [4]))'
```

The pair of physical dice is ordered by colour. Each pair counts once even if two plays hit. The example gives 15 possible hits in 36 outcomes. Seven force a hit, eight offer a choice and 21 miss. The star marks the point of contact, including hits made before the end of the move.

```text
2,3  forced  7 -2-> 5 -3-> 2*
5,6  optional  7 -5-> 2* -6-> off | 7 -6-> 1 -5-> off
```

Here the checker can bear off with an oversized die once it is in the home board. It is the only one left. The other checker goes to the bar when hit, so it cannot block a subsequent step this turn.

## Try two changes

1. Close point 5 in addition to point 4. Run `audit(7, 2, [4, 5])`. Both versions of 2 and 3 disappear because the first step is blocked in each order. The total falls to 13 possible hits. Only five of the original seven forced hits stay forced. The two orders of 2 and 5 change from optional to forced because starting with 2 would land on the newly closed 5. The count of forced hits remains seven even though the set changes.
2. Run `audit(3, 1, [])`. With 2 and 5, bearing off immediately with 5 would use one die. Playing 2 first hits and lets you use both, so that route is compulsory. Compare 3 and 6. Only one die can be used, so 6 takes precedence even though 3 is an exact bear-off.

## Use with Open WebUI

Inspect the short source before installing it. A tool executes on the host. This file imports only the standard library, has no configuration, retrieves no web content and never evaluates user code. The surrounding chat service may log conversations. Use invented positions.

1. With tool creation permission, open Workspace → Tools, create a tool and paste the full contents of `last_checker.py`, including the metadata block. Save and enable it for a chat with a tool-capable model.
2. Try “I have one checker on 7, moving down. My opponent has a blot on 2 and two on 4. All others are off, nobody on the bar. Use Last Checker Hit Audit with closed [4]. Show the counts and compare 2–3 with 5–6.”
3. Open the raw tool output. Check that the input line matches, there are 36 rows and the model has kept optional and forced outcomes separate. If the chat model cannot call the tool, run the direct Python example. The local tests cover the Python entry point and async wrapper. They do not measure chat model performance or certify every host version.

[Open WebUI plugin guide](https://docs.openwebui.com/reference/plugins/) · [Rules and bearing off](https://boardgammon.com/backgammon/rules/), a companion reference by our team.

## Audit the algorithm

The implementation follows both die orders, or four steps for doubles. It stops at a closed point or when the checker is off. Retain the plays using the greatest number of dice. If only one die can be played, retain the higher playable die. Classify the surviving paths by whether any intermediate or final landing equals the blot. A pass has no landings.

The tests use an independent recursive search over remaining dice. For starts 2 through 24 they vary closure masks among the next six points while leaving point 1 open. They compare 41,436 ordered roll and position combinations. This checks paths, including doubles, against a separate implementation. It is not an exhaustive enumeration of every possible board. Invalid inputs include booleans, overlapping pieces, absent wall lists and more than seven blocks. Each block needs two opposing checkers in addition to the blot.

MIT · Poyesh Software. No game records, personal identifiers or account credentials are inputs. Hit opportunities do not predict a player's decisions, winning chances or cube equity.
