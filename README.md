# Board Study Lab

[One Roll to Hit](https://poyeshsoftware.github.io/board-study-lab/hit/) · A daily legal-move puzzle with a roll explorer, printable prompts and a CSV answer key. [How to teach it, reproduce the deck and test the solver](hit/README.md).

What changes when one more landing point closes? Can a king be trapped and still draw? These experiments let students make a prediction, inspect a counterexample and reconstruct the answer without an account. Everything needed to play works offline.

[Open the lab](https://poyeshsoftware.github.io/board-study-lab/) · [Get the complete source and tables](https://github.com/poyeshsoftware/board-study-lab/archive/refs/heads/main.zip) · [Reuse and credits](CREDITS.md)

| Activity | Starting question | Try now | Teaching materials |
|---|---|---|---|
| Which rolls reach the blot? | Can two different move orders count as just one outcome? | [Change the blocks](https://poyeshsoftware.github.io/board-study-lab/rolls/) | [Worksheet, solution and data dictionary](rolls/README.md) |
| Last Exit | Which of three legal moves leaves the other king with no move and no check? | [Today's puzzle](https://poyeshsoftware.github.io/board-study-lab/escape/) | [Example, composition method and verification](escape/README.md) |

## Run a club night

| Task | Start here | Try this check |
|---|---|---|
| Set the schedule | [Club Clock Planner](clock/README.md) | Compare a 40-turn estimate with 60 turns and check the room deadline. |
| Test a timer | [Turn Bench](turn-bench/README.md) | Replay a bouncing switch, pause and counter rollover on a simulated Arduino Uno. |
| Keep the scores | [Calc scorebook](scorebook/README.md) | Change Chess C9 from 3 to 1 in the example and find both rows marked Fix. |
| Teach a corner position | [The last three squares](corner/README.md) | Explain why the queen is protected on b7 but can be captured on a7. |
| Draw a teaching aid | [Study marks](marks/README.md) and [Board Proof](proof/README.md) | Rotate the example with upright text and check both axes. |
| Compare schedules | [Club Night](club-night/README.md) and [ranking recovery](attendance/README.md) | Compare the longest wait with the median. Then ask what a minimum-games rule hides. |

## For a club or a classroom

Start with paper. Label the dice A and B. Ask half the group to count outcomes and half to draw possible routes. When their answers disagree, let one group point to a square in the 6 × 6 table and the other show both paths it represents. Then close point 2 and repeat. The distinction between an outcome and a way of using that outcome is the whole lesson.

For a second station, share the [first chess puzzle](https://poyeshsoftware.github.io/board-study-lab/escape/#2026-12-28). One student names a move and their partner must either produce a safe reply or explain why each escape is covered. Swap roles, turn the board round and try again. A learner can use the move choices and the written list of covered squares without reading the diagram.

The lab is a project of Poyesh Software, the developer of [Boardgammon](https://boardgammon.com/) and [Chess Moment](https://boardgammon.com/chess/). The links in the exercises lead to the relevant rules. No game installation, membership or player data is involved.

## Reproduce the results

Download and extract the source. Open `rolls/index.html` or `escape/index.html` directly, or serve this directory with `python3 -m http.server 8000 --bind 127.0.0.1`. The Python audit uses a different representation than the move generator. Run the first two commands without installing any packages.

```sh
python3 rolls/generate.py
python3 tests/verify_chess.py
# Optional build dependency for regenerating the deck
python3 -m venv .venv
.venv/bin/python -m pip install chess==2.0.0
.venv/bin/python escape/compose.py
python3 tests/verify_chess.py
# Optional interactive tests with Node 22.12+ or 24
npm install --no-save --package-lock=false jsdom@27.4.0
node tests/rolls.cjs
node tests/chess.cjs
```

Rebuilding overwrites the two roll tables and the deck in place. Use a fresh copy. The chess recipe was tested with CPython 3.12. For strict comparisons pin the interpreter and chess package. The browser test reads the exported files and compares every candidate path, open path and classification. It also checks edge-clamping and orientation on all 64 squares in both views. The tests exercise DOM state in jsdom. They do not measure screen reader or real-device usability.

## Boundaries

In **Which rolls reach the blot?**, the probability model ends as soon as the designated checker reaches a target. It cannot settle move legality for a whole board. **Last Exit** offers three candidate moves for each three-piece chess diagram. Those examples reflect deliberate lesson design. No win-rate, player-skill or fairness claims follow from these tables. Report a suspected error with the layout ID and dice or the puzzle date and move. Avoid sharing names, account details or game histories.

Code is MIT licensed. The original lessons and data are CC BY 4.0. See [credits](CREDITS.md) for attribution and dependency details.

## Next experiments

[Who gets e5?](opposition/README.md) compares all six first moves in a pawn ending. [Can you legally play that hit?](turns/README.md) tests two full-turn rules across 43,200 roll decisions.

[Which choices were counted?](choices/README.md) compares 9,442 legal chess moves with the choices selected for a quiz. It also shows how to reconstruct the 36 ordered dice outcomes from 21 rows of backgammon data.

## Programming workshops

[Which rolls survive?](crossing/README.md) isolates the effect of closing a landing point.
[The hit that disappears](blot/README.md) gives a separate Dash exercise with four cases.
[Quatre positions pour huit chemins](chemins/README.md) explains in French how several paths can reach one position.

| Exercise | What to try | Acceptance check |
|---|---|---|
| [Arrow keys after a rotation](keyboard/README.md) · English | Check visual movement independently of the handler’s chess coordinates. Introduce a faulty orientation flag to make sure the test responds. | 512 correct transitions, 256 mismatches in the deliberately faulty comparison. |
| [Deux dés, deux chemins](fr/README.md) · Français | Lancer `python3 fr/toutes.py` et comparer les grilles obtenues en interdisant le 2 puis le 3. | Deux grilles à 16 succès, deux cellules différentes. Contrôle de 147 420 lancers. |
| [Wenn der letzte Zug fehlt](event-audit/README.md) · Deutsch | Die unabhängige Soll-Liste mit einem Ereignisprotokoll in DuckDB verbinden und fehlende Schritte von Wiederholungen trennen. | Drei von sieben Abläufen lassen sich eindeutig rekonstruieren. |

The [mobility study](https://poyeshsoftware.github.io/board-study-lab/mobility/) is a self-published experiment with synthetic positions. Its baselines illustrate how a train/test split changes what a reported score means. No player telemetry was used.
