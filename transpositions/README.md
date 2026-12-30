# Same squares, same position?

[Try the six lines](https://poyeshsoftware.github.io/board-study-lab/transpositions/). Each button moves to the position *after* the named half-move. Use Tab, Enter or Space. A position has a board and a text alternative listing its pieces. Print for the linear exercise, then cover the answer under each pair of lines until you are ready to check it.

## What learners can test

- **A**. Enter 1.Nf3 d5 2.d4 and 1.d4 d5 2.Nf3. Both land on P03. The original FEN strings disagree on the halfmove clock and the raw en passant target. Neither position allows en passant. A key built from the full string would incorrectly split this node.
- **B**. Follow the route where the rook returns from h3. The diagram at P13 equals the one at P15. White retains queenside rights in both, but has lost kingside rights at P13. The bishop still on f1 is a temporary obstacle, different from permanent loss of rights.
- **C**. Reconstruct the two four-ply lines. Try exd6 immediately in each. Only P19 permits it. The key must retain a real capture option and drop an unusable one.

## Rebuild or import

Run these commands from this directory in a disposable Python 3.11+ virtual environment. The generator rewrites the three CSV files. The browser does not need any dependencies.

    python3 -m pip install chess==2.1.0
    python3 build.py

The result has 23 positions including the initial node, 23 distinct directed moves and 26 visits after individual plies. The graph data and the three examples are original. Python is used at build time to validate moves and construct position keys. The interactive page embeds a snapshot of the same CSV data, so editing the CSV alone does not modify the page.

Use the [Graph Commons import guide](https://docs.graphcommons.com/create/importing-data). Start with **edges.csv** as the directed edge table. Keep the SAN move in Edge Type, preserving case. Source and target have type Position. **nodes.csv** adds descriptions and four-field position keys, joined by node type and name. Do not treat **visits.csv** as more edges. It is the path trace for verification. Check that P03 has two incoming edges, that the two B endpoints are distinct and that only one C endpoint has an en passant target. A graph tool that changes case, merges labels or rearranges fields may need manual column mapping.

The key is specific to standard chess. The library produces a FEN with only *legal* en passant targets for the first four fields. The strict FEN saved per visit retains the square following a double pawn step, even where capturing is impossible. The clocks and the preceding positions have additional meaning for draw rules. This tiny graph is for move-order analysis. It is not a draw adjudicator, a collection of player games or an opening recommendation.

[python-chess Board.fen](https://python-chess.readthedocs.io/en/latest/core.html#chess.Board.fen) documents the two modes. The external python-chess library by Niklas Fiekas is separately licensed under GPL 3 or later and is not included in this folder. Original examples and code are MIT. Created by Poyesh Software with AI assistance.
