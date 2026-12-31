# Where do the lines meet?

[Open the comparison](https://poyeshsoftware.github.io/board-study-lab/move-merge/) · [Read the source](https://github.com/poyeshsoftware/board-study-lab/tree/main/move-merge)

A local chess lab for two people who disagree about whether move order matters. Paste a main line into each box and choose **Compare**. The first meeting after a split is selected. If there is no such meeting, the first difference is selected, or step zero when everything agrees. Select a node, press Previous or Next, or use the slider's arrow keys. The expandable table contains all steps, including steps outside the graph window.

### Try it with a partner

1. Ask your partner to stop at step 3 of the example. White’s kingside knight is on f3 in both lines. Compare Black’s d7 pawn and g8 knight. Which is still at home in each line?
2. Advance one turn. In A the pawn moves from d7 to d5. In B the knight leaves g8 for f6. The four fields that matter now agree. The half-move clocks differ because a pawn move resets the clock.
3. Replace 3. g3 with 3. c4 in B. Predict how many nodes disappear. Two pairs become two single nodes, so the total falls from twelve to ten.
4. Shorten B to just `1. Nf3 d5 *`. Step 3 now says A only. A shorter record is different from a conflicting move.

### Two starts that look alike

Paste this entire record into both boxes. Then change **only** the castling flag in the second record from K to a dash. The two games now start with the same pieces, yet cannot be compared. A king could have moved and returned.

```pgn
[SetUp "1"]
[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]

1. Rh2 *
```

The example is intentionally small. An accepted FEN is no proof of historical reachability. If you have a branching PGN, export one main line at a time with the shared starting tags. This tool does not evaluate or rank moves.

### How the graph works

[compare.mjs](compare.mjs) uses chess.js in strict mode for standard chess. At each half-move it compares the first four fields of the emitted FEN, including an en passant square when a legal capture exists. Equal positions at different step numbers stay separate. Identical diagrams alone can miss differences in turn or castling. Equal keys can hide different histories and draw claims. The comparison includes step zero and keeps both move labels at a reunion.

[demo.jsx](demo.jsx) places shared nodes in the middle and draws two lanes otherwise. Shared consecutive steps need one edge. At most seven timestamps are rendered in React Flow at once, even when both inputs have 512 half-moves. A range input and HTML table provide another route to every result. An edit clears the previous diagram until the next successful comparison.

### Run locally

Download this folder. For offline use open index.html in a current browser with app.js and app.css beside it. There are no CDN imports. For development, Node 24 was tested.

```sh
npm ci
npm test
npm run build
```

The build produces app.js, app.css and THIRD_PARTY.txt. Preserve all three with index.html when distributing the demo. Test cases include move-order transposition, PGN comments, invalid moves, different starting positions, length bounds and an unequal ending. To investigate a discrepancy, run the shortest two records that still differ. Avoid real names, notes or personal headers. Each line is limited to 64,000 JavaScript string units, 2,200 whitespace-separated movetext tokens and 512 half-moves. This is a comparison of two known main lines, not a bulk PGN importer.

Poyesh Software built this educational tool with AI assistance. Original code is MIT licensed. Third-party notices are in [THIRD_PARTY.txt](THIRD_PARTY.txt).
