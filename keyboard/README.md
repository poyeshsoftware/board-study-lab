# What the right arrow should do when a chessboard turns around

Put keyboard focus on d4. Press the right arrow. If White sits at the bottom, focus should move to e4. Now rotate the board and try the same key from d4. The destination is c4.

It is easy to write a test that passes both times while the second interaction is broken. Use exactly the same coordinate conversion in your test and your keyboard handler. If the conversion assumes White is always at the bottom, the two sides will agree perfectly.

A small chess exercise called [Last Exit](https://poyeshsoftware.github.io/board-study-lab/escape/) makes a useful test fixture. It offers three continuations for a position. One accidentally stalemates the opponent. Before choosing, you can explore the squares using the keyboard. Looking at the board from the defender’s seat is particularly helpful. That makes a broken rotation more than a cosmetic problem.

## The contract lives on the screen

A chess engine has good reasons to give a1 the index zero and h8 the index 63. Chess notation belongs to the position. The direction of a cursor belongs to the person facing the display. They describe two coordinate spaces.

In the normal orientation, moving right increments a file and moving up increments a rank. Rotation reverses both signs. The code used by the exercise handles the two horizontal boundaries separately. If a number is still between zero and 63 but has crossed into a different rank, the horizontal movement is invalid. The cursor stays put.

|View|Start|Key|Expected focus|What an orientation-blind handler does|
|---|---|---|---|---|
|White below|d4|Right|e4|e4|
|Black below|d4|Right|c4|e4|
|Black below|a4|Right|a4|b4|
|Black below|d4|Up|d3|d5|
|Black below|h8|Left|h8|g8|

These are cursor transitions. The rules for a king entering check do not apply to a person inspecting the board. A square may be important precisely because the king cannot move there. [This explanation of stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/) supplies a compact classroom example.

## Build the expected result a different way

Last Exit renders 64 focusable square buttons in row-major display order. Take a snapshot of the rendered children after every orientation change. For each index, compute the row and column in that list. Apply the arrow to that screen coordinate and ask which existing element should receive focus.

```js
const cells = Array.from(board.children)
const x = index % 8
const y = Math.floor(index / 8)
const nextX = x + dx
const nextY = y + dy
const outside = nextX < 0 || nextX > 7 || nextY < 0 || nextY > 7
const expected = outside ? cells[index] : cells[8 * nextY + nextX]
cells[index].focus()
cells[index].dispatchEvent(new window.KeyboardEvent("keydown", {
  key, bubbles: true, cancelable: true
}))
assert.equal(document.activeElement.id, expected.id)
```

The expected element is derived without parsing the square name. The production handler still uses chess coordinates and the rotation flag. A sign error in the production conversion cannot silently change the expected destination.

The precondition matters. If a board uses a CSS transform to rotate the entire surface, the order of its DOM children might stay fixed. In that case this test can lie. In a real browser, record the centers of the square buttons, cluster centers that share the same displayed row and sort the rows by their displayed vertical position. ArrowRight should then pick the nearest center to the right in the current row. A layout-free DOM emulator cannot tell you where a transformed element is painted.

## Break the rule on purpose

The [test in the public project](https://github.com/poyeshsoftware/board-study-lab/blob/main/tests/chess.cjs) exercises 64 squares, four arrows and two orientations. That gives 512 focus transitions. All passed. It then asks the production coordinate helper for the same destinations with rotation forcibly ignored. On the rotated board this comparator disagrees on all 256 transitions, including the borders.

This was a deliberate fault injection. There is no claim of a failure in a shipping chess client. The point of the experiment is to show that the test can detect the exact mistake it is intended to catch.

To reproduce it, use a temporary working directory with Node 24, then run

```sh
git clone https://github.com/poyeshsoftware/board-study-lab.git
cd board-study-lab
npm install --no-save --ignore-scripts jsdom@27.4.0
node tests/chess.cjs
```

Expect 512 checks and 256 orientation-blind mismatches. If a future redesign changes the ordering of the buttons, review the expected-position algorithm before updating these assertions.

## The checks a passing suite leaves out

Start a real keyboard session on a narrow display. Rotate the board twice. Inspect d4, travel to an edge and press the outward arrow several times. Watch whether focus disappears, whether the page scrolls instead of the board moving and whether the focused button remains visible. Try selecting a proposed move and returning to the board. A test of 512 destinations says very little about focus after replacing the board’s entire subtree.

A screen-reader pass deserves its own evidence. Confirm that each control announces the square, the piece if present and any relevant state. Ask whether an empty attacked square remains explorable. In a teaching tool, hiding those squares can hide the explanation of the puzzle.

The most useful regression here is small enough to run after every change. One system knows the rules of the board. A second check observes the interface the user actually navigates. Keep those sources of evidence separate.

*Technical note from Poyesh Software, developer of Chess Moment. AI assisted in the code and text. The reported counts cover a DOM test and a controlled faulty comparator. Native assistive-technology testing remains a separate task.*
