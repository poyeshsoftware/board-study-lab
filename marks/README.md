# Board study marks

[Browse the examples](https://poyeshsoftware.github.io/board-study-lab/marks/) or [download the library](https://poyeshsoftware.github.io/board-study-lab/marks/board-study.excalidrawlib). Import the file through the Excalidraw library menu. The preview is a separate image for checking the composition. It is not the editable file.

Each item consists of native shapes, strokes and labels. Keep a group intact when repositioning it. Ungroup only when changing the geometry. A copy button supplies one group in Excalidraw's clipboard format. If the browser denies clipboard access, select the provided text and copy it manually. Copying an item replaces the current clipboard contents. No automatic clipboard reads, network writes or remote artwork.

## What to use in class

- The six die faces have one to six solid pips. The candidate arrow is dashed. The move arrow is solid. Crosses reject a landing and a circled check accepts it.
- A dark checker uses a pale bar and a light checker uses a dark dot. Each side has a single checker, a pair and a five-stack. When using a grayscale printer, check that the bar and dot survive copying and that dashes remain separate. Use the preview at full width on A4 or letter paper, then enlarge individual diagrams for small groups.
- The corner boards use a lowercase k for Black and uppercase Q and K for White. In both positions Black moves. Replace b7 with a7 and test the capture after removing the queen. The king on c6 protects b7 and misses a7. The [Chess Moment lesson on checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/) supplies the definitions. The line without an arrow marks a defense. The arrow represents Kxa7. A cross marks an unsafe exit.
- The four-point strip isolates a runner on 8 moving down with a 2 and a 1. A pair of opposing checkers closes 7. The order 8/6 6/5 works. Ask learners to remove a single opposing checker and explain the hit. That difference is why the [backgammon movement rules](https://boardgammon.com/backgammon/rules/) apply at intermediate points. Assume no forced bar entry and an empty 6 and 5.

## Rebuild or adapt

Use Python 3.10 or later. Run `python build.py` in this directory. The script rewrites the library only. Its IDs and geometry are deterministic. For new marks, begin a new item, draw into it, then update the item-count check here and in the example page. A duplicate ID raises an assertion. Serve the directory over localhost to test individual copy buttons.

The v2 file contains 20 groups with 134 elements. It was parsed with the Excalidraw 0.18.1 library loader and all groups were exported to SVG to inspect the preview. Neither the file nor the sample contains remote images or production game artwork. This AI-assisted release is under the [MIT license](../LICENSE). Poyesh Software develops the two linked games. Rights in those sites do not transfer with this library.
