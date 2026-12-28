# The last three squares

A black king on a8 has only three destinations. White’s king stays on c6. The queen starts on b6, b7 or a7. That one change separates a stalemate, a checkmate and a legal capture. [Open the exercise](https://poyeshsoftware.github.io/board-study-lab/corner/) or save the HTML, CSS and JavaScript side by side and open the HTML file offline. No package install, account, storage or network connection is needed to play.

## A five-minute club game for two

One player sets the queen, the second names a verdict. Award one point to the second player for the correct verdict and a second for identifying every legal move, or the attackers covering all three exits. A missed square earns neither an extra point nor a penalty. Swap roles each round. Give each side one turn on each of A, B and C, then each sets one new position. Four guesses per player give a maximum of eight points apiece. A tie stands. Use the controls only after both people have recorded the claim.

| Queen | Is a8 attacked? | a7 | b7 | b8 | Verdict |
|---|---|---|---|---|---|
| b6 | No | Queen | Both | Queen | Stalemate |
| b7 | Yes | Queen | King after capture | Queen | Checkmate |
| a7 | Yes | Free after capture | Both | Queen | Kxa7, then bare kings |

For a harder round try d5. The straight diagonal to a8 runs through c6. The piece blocking that ray belongs to the attacker. For another test put the queen on b8. Could Black take it, even though the queen currently attacks a8? Work from the board after the move. The corner marker identifies the square under investigation. It does not show a new board state.

For a text-only round, Tab to the square list and use the arrow keys to select a square. Read the caption with the full material list. The four inspection buttons report the current check and hypothetical attacks individually. The verdict buttons reveal the full list of replies without requiring the picture, pointer or color. “Try again” clears the explanations and keeps the same queen.

## A longer paper game

[Play the twelve-card edition on Screentop](https://screentop.gg/@poyeshsoftware/three-squares). Open a room and have the second player join it in a separate browser. Drag **one** card clear of the stack, give the verdict and explain the exits, then select that card and press **F** to reveal its answer. Keep played cards apart from the remaining stack. The twelve-card format uses six turns and a maximum of twelve points per player. The shorter activity above has a different score limit.

[Print the twelve cards and separate answer key](https://poyeshsoftware.github.io/board-study-lab/corner/cards.html).
Use single-sided A4 or US Letter paper with browser headers and footers off.
Give each player six turns, alternating who answers. A correct verdict is worth
one point. A full explanation after a correct verdict earns a second. Each player
can score twelve in this format. With the cards shuffled, one person may get
harder positions. For a balanced practice session, have both players write
answers for all twelve before revealing the key and score out of 24 each.

For text-only play, read the coordinates down the left side of the card. The
letters k, K and Q mean black king, white king and white queen. The answer
sheet shows each legal capture with an x. When a square is covered it lists
the pieces that still attack that square after the king moves.

The print file contains all diagrams and styles. To change the selection, edit
the array at the top of `deck.mjs`, keep twelve distinct positions, update the
worked notes and run `node deck.mjs` beside `script.js` and `cards.css`.
The printable lesson and answer sheet are [CC BY 4.0](../CREDITS.md).
The code is MIT. Test the answers again after changing the position set.

## Audit the answers

Black has no piece besides its king. The exercise removes any captured queen and then checks king adjacency, queen alignment and obstruction by c6. The old king square does not block the new attack. There is no move clock, repetition history, castling or en passant in the model. The program answers whether Black has a move in this static diagram, without inferring the game result from earlier moves.

From this folder with Python 3, Node.js and the Python package `chess` installed, run `python verify.py`. The test builds all 62 placements independently, compares check status, every legal move in standard algebraic notation and the verdict. Expect 59 with a reply, two stalemates and one checkmate. A uniform choice of the queen's square is an exercise generator, not a sample of played games.

Poyesh Software develops Chess Moment. The [lesson on checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/) explains the distinction used for scoring. The AI-assisted implementation is released under the repository’s MIT license. It uses standard chess symbols rendered by the local font.
