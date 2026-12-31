# Lantern Leaps

[Open the daily trail](https://poyeshsoftware.github.io/board-study-lab/lantern-leaps/) · [Open directly on the board](https://poyeshsoftware.github.io/board-study-lab/lantern-leaps/#play)

Can you light three lanterns before the bridge gives way? Each visit spends a square. The shortest route to a lantern may use the only way back from the corner.

## First game

1. Choose the daily puzzle for seven jumps or switch to five or nine in the menu. Everyone opening the daily page on the same UTC date sees the same challenge. A page left open keeps its original date and progress until reloaded.
2. Start on the cream square. Choose a tile with a light outline. A knight moves two squares along one axis and one along the other. It can cross mountains and used tiles. It cannot land on either.
3. Visit the three lanterns in any order. Reach the arched gate on the **last** jump. The gate cannot be a shortcut. On the final turn a legal destination exists only if you can finish.
4. Undo a jump to recover a square. Reset starts the current layout over. Hint checks for a complete finish from your current trail. If none exists it tells you to step back. A hint counts even when it reports a dead end. Reset retains the hint count for that attempt. Finish without hints to earn the star.
5. Copy result shares a short score without the route. If clipboard access is unavailable, the text is displayed for manual selection. Replays are unrestricted. This is a practice score, with no server ranking or saved history.

On a keyboard, Tab reaches the board. Move focus with the arrow keys, press Enter or Space to land, and use Backspace on a square to undo. A focused square and a legal destination are different. Each button names its coordinate, contents and whether it is reachable. The trail is written below the controls. The board uses files a–f from left to right and ranks 1–6 from bottom to top.

## A reproducible example for a club

Draw a six-by-six grid. Mark rocks on a1, a3, a4, b6, c2, d5, e6 and f1. Place the knight on a6, lanterns at b4, c6 and a5 and the gate at f4. The example uses seed 20261231. There is no need to change your clock.

* Give a partner seven counters, one per jump. Before moving, ask whether finishing in six would be possible. Compare the colours of a6 and f4 on an ordinary checkerboard. Each jump changes colour. Those two squares have opposite colours, so six jumps cannot connect them.
* Try **a6 → b4 → c6 → a5 → c4 → e5 → d3 → f4**. Name every change in file and rank. The first three jumps collect the lanterns. The other four use distinct open squares to reach the gate.
* Now consider the move a6 → c5. It is legal. Does that alone prove a solution exists? Draw the remaining paths as a branching tree and cross out a branch when a square repeats or too few jumps remain to collect every lantern and reach the gate. This is the distinction between a legal step and a solvable continuation. One alternative finish after c5 is b3 → a5 → c6 → b4 → d3 → f4.

For a conventional eight-by-eight board, see the [Chess Moment guide to piece movement](https://boardgammon.com/chess/learn/pieces/). This puzzle borrows the knight move. There are no kings, captures or checks.

## Generation and verification

The page generates a fresh route from a date seed. A deterministic shuffle orders possible moves. Depth-first search builds a path without repeated squares. Three different interior squares become lanterns. Rocks are sampled exclusively outside the path. This construction guarantees a witness but does not guarantee a unique solution, minimum length, or equal difficulty across dates.

The hint solver receives only the board and the visible trail. It checks legal successors and rejects any state with insufficient jumps for all remaining lanterns plus the gate. Hints may differ from the construction path. The longest game has nine jumps.

Run `node test.cjs` with Node.js 20 or later from this directory. The test checks 3,653 daily start dates and 2,000 practice seeds. It checks repeatability, route length, disjoint landmarks and each squared jump distance against 5. It also checks the daily layouts for exact repeats in the tested interval. No package install is required. The tests do not establish that a layout never repeats outside the tested dates.

## Hosting

Open index.html locally or serve it over HTTPS. The HTML includes all game logic, the inline vector artwork, instructions and styles. No SDK, external font, advertising, cookies, account, analytics, player records or network fetch is required. In an iframe, give the document a meaningful title, allow scripts and keep scrolling enabled. Use at least 320 pixels of width. A larger area such as 800 by 600 works well. The optional teaching link opens separately when a reader selects it. No popup is opened automatically.

Poyesh Software develops Chess Moment. This original puzzle was developed with AI assistance, including code, text and vector shapes. Distributed under the repository’s MIT licence.
