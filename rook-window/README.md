# Rook window

[Open eight positions](https://poyeshsoftware.github.io/board-study-lab/rook-window/). A short exercise on one rook ray, for learners who know a rook moves in straight lines but are unsure what happens at the first blocker.

## Run a paired lesson

Give one person the controls and ask the other to read the squares in order. With the rook on b4, facing east, the ray is c4, d4, e4, f4, g4, h4. Place a friendly piece on f4. There are three destinations, ending at e4. Now replace the friendly piece with a rival without moving anything. The rook can capture on f4. There are four destinations. Why does g4 stay unavailable?

Use the practice panel to move the blocker one square at a time. When the friendly blocker reaches c4 there is no eastward move. Change its side and the one possible move is a capture on c4. Remove it and the rook can reach all the way to h4. Try to invent a question for which the answer changes from None to a capture with a single setting change.

For a second turn, swap roles. Give a learner the desired last square and ask them to construct two different positions with that answer. For example, from b4, a friendly blocker on f4 and a rival on e4 both give e4, but only one solution captures.

## Answers and reasoning

| No. | Ray | First blocker | Destinations in order | Last |
| --- | --- | --- | --- | --- |
| 1 | b4 east | friend f4 | c4 d4 e4 | e4 |
| 2 | b4 east | rival f4 | c4 d4 e4 f4 | f4 |
| 3 | e2 north | friend e3 | none | None |
| 4 | f7 south | rival f4 | f6 f5 f4 | f4 |
| 5 | g5 west | friend c5 | f5 e5 d5 | d5 |
| 6 | d4 north | clear | d5 d6 d7 d8 | d8 |
| 7 | a8 east | rival b8 | b8 | b8 |
| 8 | h6 south | friend h1 | h5 h4 h3 h2 | h2 |

The exercise asks about *destinations*. A rook protects a friendly first blocker but cannot move onto it. A rival is capturable and stops the ray, even when it is on the adjacent square. The diagrams deliberately omit kings. They do not prove a move is legal in a full chess position. A pinned rook can lose many of the options shown here.

## Controls and inclusion

The text names the start, direction, blocker and squares ahead. The answer buttons follow the order of travel. Use Tab, Enter or Space, or tap a choice. The response names the last square and lists every destination. The eight-question score records the first answer to each position. The practice dropdowns take effect when changed. They preserve the quiz score. Return to quiz restores the current question. Start over clears all progress. Closing the page also clears it.

The flat board has coordinate labels. Its letters distinguish a friend from a rival without relying on colour. The optional 3D view emphasises occlusion and piece shape. Switch between them while keeping the same exercise. The board is an illustration, so choose a labelled button to answer.

## Run locally

Serve the folder with `python3 -m http.server 8000 --bind 127.0.0.1` and open <http://127.0.0.1:8000>. Run `node test.cjs` to enumerate 2,304 directional cases, including empty rays at the edge, both blocker types and absent blockers. The expected lines are built by filtering all board coordinates. The implementation walks by file or rank until it exits the board.

- moves.js holds the eight positions and the pure movement rules. A lesson is [origin, direction, blocker, kind]. Use an empty string for no blocker and friend or rival for kind. Extend the score text as well if changing the set length.
- exercise.js owns the score, feedback, plain board and practice state. The rules have no dependency on the renderer.
- renderer.mjs loads PlayCanvas 2.25.0 from jsDelivr, pools 64 squares, one rook and two tokens, and requests a redraw after a position, view or size change. The board uses local x = file index − 3.5 and z = 3.5 − rank index, with both indices starting at zero. The flat board and text continue to work if the module cannot load.
- To test offline, block jsDelivr and repeat the quiz in flat view. To run 3D without network access, install playcanvas@2.25.0 separately, copy build/playcanvas.min.mjs beside renderer.mjs and change its dynamic import to ./playcanvas.min.mjs. Include the [engine's MIT notice](https://github.com/playcanvas/engine/blob/main/LICENSE) when redistributing it.

## Frame budget and limits

The compressed transfer depends on the network. The uncompressed pinned module is about 3 MB. Drawing a static board 60 times a second would allow about 16.7 ms per frame on a 60 Hz display. This example instead disables automatic rendering and requests frames when the display changes. The engine's application loop can still run. The drawing buffer width is capped at 1,100 pixels. Test first-load time separately from input latency. Browser zoom, mobile graphics drivers and other tabs affect both.

Desktop Chrome checks covered all eight correct answers by keyboard, a wrong answer, practice changes, a return to the quiz, reset, five window widths and simulated touch with the CDN blocked. No phone performance measurement or human accessibility study is claimed.

MIT for the example. Created by Poyesh Software, developer of Chess Moment, with AI assistance. All geometry is made from primitives. The project saves no accounts or move histories.
