# Board Proof

[Open the standalone checker](https://poyeshsoftware.github.io/board-study-lab/proof/public/).
Try two questions before sending a chess diagram to print. Do the axes still
make sense from the other side of the table? Does a marker remain distinct on
both types of square?

Board Proof has a local checker and a read-only Penpot integration.
The browser version accepts colors and typed labels. The plugin adds selection
inspection for label bounds and simple fills. Nothing recolors a layer or
changes the document. Make any corrections in the editor and use its normal
undo command.

## Exercise 1 · A position seen from two sides

| White at the bottom | Black at the bottom |
|---|---|
| ![White at bottom with the black king in the upper left](public/white.svg) | ![Black at bottom with the black king in the lower right](public/black.svg) |

Download either editable SVG. Keep the letters upright. In both, the black
king is on a8, the white king on c6 and the white queen on b6. The lower-case
k and dark disk represent Black. Black moves next. In both diagrams find a8 and name all three
adjacent squares before deciding whether Black has any legal move.

1. With **White** at the bottom, enter `abdcefgh` across and `87654321` down.
   The report should flag the swapped c and d. Correct the file order.
2. Select **Black** at the bottom. Keep the same strings and run the check
   again. Both strips should be reversed. Use `hgfedcba` across and `12345678`
   down. Compare the second SVG, rotated 180° with upright labels.
3. In the second image find a7, b7 and b8. Black is safe on a8 but cannot
   escape. The queen attacks a7 and b8. Both white pieces cover b7. Review
   the [Chess Moment explanation of checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/).
   Move the queen to b7 and ask whether a capture would be safe after removing
   it. The white king still protects b7, so this time Black is checkmated.

The checker evaluates labels only. Correct order alone cannot detect an
incorrectly placed piece. That is why the exercise includes a position to
verify by hand.

## Exercise 2 · A marker that nearly disappears

Leave the default colors in place. Comparing `#83949b` with `#f7efe0` gives
about 2.754 to 1. Change the mark to `#142929` and the square to `#9fb9b4`.
The ratio is now about 7.305 to 1. Test the other square color too, followed
by any outline that carries information.

The first strip shows the original colors. The second converts relative
luminance back to the closest 8-bit neutral sRGB shade. It helps expose pairs
that rely mainly on hue. A printer, paper or color-vision simulation can give
a different result. Always retain a second cue such as shape or an outline.

We report 4.5 to 1 for ordinary text and 3 to 1 for relevant graphics as
reference points, using the unrounded contrast ratio. Check the actual
context and exceptions against the W3C explanations for
[text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and
[non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
Two swatches cannot certify a final diagram. For example, opacity inherited
from a group, a patterned background, shadows, strokes or the printed size of
a label can change what a reader sees.

## Penpot setup

The [manifest](https://poyeshsoftware.github.io/board-study-lab/proof/public/manifest.json)
is for testing in a disposable design. See the [Penpot plugin guide](https://help.penpot.app/plugins/create-a-plugin/)
for the Plugin Manager. This build requests only `content:read`. It does not
write, export or upload the selection. Its panel and script are static files
served by GitHub Pages. The typed sandbox also works offline with all three
files, `index.html`, `demo.js` and `style.css`, in the same folder.

- For coordinates, use an upright board. Place one strip of eight file labels
  and one strip of eight rank labels as visible, direct children, one text
  layer per coordinate. Select only the board. Choose which player is at the
  bottom and click **Check selection**. Recheck after each edit.
- The checker sorts the centers of the text bounds, ignoring names and layer
  order. It flags missing, duplicate, rotated, overlapping and out-of-frame
  coordinates. An overflow is labeled separately when clipping is off.
  Letters A through H and numbers 1 through 8 in unrelated text layers can be
  mistaken for coordinates. Groups, paths and labels baked into images are
  ignored. Checks run separately along each axis. They cannot verify a common
  baseline, a collision between strips or the correspondence of labels with
  actual cells. A displaced label may still have the expected order.
  Importing an SVG can create groups or outlines, so use the examples
  as visual references and create native text layers for a host test.
- For colors, select two visible shapes with single, opaque solid fills in
  normal blend mode. Order does not affect the ratio. Mixed fills, images,
  transparency and gradients need manual inspection. The tool suggests black
  or white against each selected background. It cannot infer what actually
  lies behind a piece.
- For an edge test, move the a label one pixel outside the frame, turn clipping
  off, then repeat. Restore its original position. Confirm that flipping the
  expected reading direction changes the report without moving the artwork.

## Rebuild and verify

Use Node 24 and npm from this folder. The tests exercise the calculation and a
mock Penpot selection. The deployed panel URL in `src/host.ts` needs updating
if you move the plugin to a different host.

```sh
npm ci
npm run build
npm test
node examples.mjs
```

The SVG generator recreates both diagrams. Type checks use Penpot plugin types
1.7.0. The hosted integration was checked in a disposable Penpot design on 28 December 2026.
The following cases also make a short regression test after an editor update.

| Selection | Change | Expected result |
|---|---|---|
| A board without text | Run the check | Missing labels on both axes |
| A board with 16 native labels | Choose White | [Eight files and eight ranks in order](examples/labels.jpg) |
| The same board | Choose Black without moving the labels | [Both sequences reversed](examples/direction.jpg) |
| Two new rectangles with the same fill | Keep the default opacity | 1.000 to 1 |
| The same rectangles | Set fill opacity to 50% | Restore full opacity before comparing |
| Two opaque rectangles | Use #123c41 and #b1b2b5 | [5.665 to 1, plus grayscale swatches](examples/contrast.jpg) |

The host can omit the opacity of a newly drawn shape. Board Proof now treats
an omitted value as fully opaque. A specified opacity below 100% still stops
the comparison. These tests cover the editor. Verify your exported and printed
sheet separately. Please report the smallest reproducing example without a private file.

Poyesh Software develops Chess Moment. AI-assisted implementation and original
diagrams. [MIT license](LICENSE).
