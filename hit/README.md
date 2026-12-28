# One Roll to Hit

[Try today’s position](https://poyeshsoftware.github.io/board-study-lab/hit/) or [open the first card](https://poyeshsoftware.github.io/board-study-lab/hit/#2026-12-28). The challenge is to decide whether White can hit a single exposed checker during a legal turn. You do not need to estimate the chances of winning. One legal hitting sequence proves a yes. A no requires an argument about every permitted turn.

## Try this without a board

White has checkers on 8 and 12 and thirteen off. Black has one on 6 and two each on 5, 11, 14, 15, 16, 20 and 22. White rolls 1 and 2. Can White hit?

Write down the two ways you might spend the 1 after playing 8 to 6. The checker on 6 cannot reach 5. The checker on 12 cannot reach 11. Both destinations are closed. Is a one-die turn allowed? Try moving 8 to 7 first. Now 12 to 10 consumes the 2. Using two dice is possible, so the one-die hit is illegal. Playing 12 to 10 first also spends the only 2. Neither checker can reach the blot with the remaining 1.

Change the roll to **double 2**. White can play 8 to 6, 6 to 4, 4 to 2, then 12 to 10. The hit survives a full four moves. The distinction between these turns is easy to miss if you count only the distance.

## A ten-minute lesson

1. Open a date and copy its address for a partner. The undated page advances at midnight UTC. A link ending in a date stays on that card. Print before answering to keep the grid hidden.
2. Sketch the board from the text. White counts down, W marks a checker, 1 marks a blot and 2 marks a closed point. Use the hint if you disagree about the number of moves required.
3. Answer and read the legal line from left to right. In “8 → 7 (1)” the parenthesis shows the die used. “Off” removes that checker. A pass has no steps.
4. Predict what happens if just the smaller die changes. Select the corresponding square in the grid, then check the explanation. A cross means a hitting route exists but another obligation overrides it. A dash means no route reaches the blot.
5. Download the CSV after answering. Sum the hits column and divide by 36 to get the probability of a legal hit on this board with two fair independent dice. Each unequal combination appears twice. A double appears once, although it permits up to four moves. Compare the total with the number of rows where the reason is maximum or higher.

## Where the answer comes from

The [source table](../turns/) contains 1,200 constructed two-checker layouts. The browser independently explores one die at a time, trying every remaining die value and every distinct occupied point. Landings on closed points are excluded. Bearing off requires that all remaining white checkers are home. An oversized die can remove only the highest remaining checker. At each terminal node the solver records the sequence and retains all turns of maximum length. If the length is one it enforces the larger die when possible. A legal hit at any step counts, including a checker that moves on afterward.

Only one blot is present. It goes to the bar on contact. Its vacated point and the point occupied by the hitting checker are both traversable for White, so the solver need not track Black's bar during this single turn. It never simulates Black's reply. This simplification is specific to this exercise.

**Selection matters.** A seeded shuffle takes one question per distinct layout in the following groups. There are 183 allowed hits, 82 maximum-use exclusions, 36 higher-die exclusions and 65 unreachable blots. Initial passes are excluded, although changing the roll can produce a pass. These proportions make a balanced exercise. They say nothing about real match frequencies. The deck repeats every 366 days starting 28 December 2026.

## Reproduce the checks

From the repository root, use Python 3.12 and Node 24. The solver and basic checks need no packages. The optional DOM test uses jsdom.

```sh
python3 hit/build.py
git diff --exit-code -- hit/pack.js
node tests/hit.cjs
npm install --prefix /tmp/hit-check jsdom@29
NODE_PATH=/tmp/hit-check/node_modules node tests/hit.cjs --dom
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/hit/ or open index.html directly. No server, login or network is needed for play. The basic test compares the hit, reachability, number of dice used and exclusion reason with all 43,200 records and checks that every question comes from its stated layout. The DOM check exercises the cycle boundary, hint, date limits and answer grid. To reproduce the reference data, follow the [turn table instructions](../turns/README.md).

Poyesh Software develops Boardgammon. The [movement rules](https://boardgammon.com/backgammon/rules/) give the wider game context. This AI-assisted teaching project includes no player records. [Reuse and attribution](../CREDITS.md).
