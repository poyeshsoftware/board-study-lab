# A chessboard for the classroom

[Open the board](https://poyeshsoftware.github.io/board-study-lab/handouts/). Save index.html to work offline. Everything needed for drawing and the French exercise is embedded. The CSV and verification script are optional downloads for teachers. No user positions are sent to a server.

## Make a worksheet

Paste the first field of a standard FEN. Choose who moves and select Draw my board. For example, try “7k/5K2/5Q2/8/8/8/8/8” with Black to move. The three pieces must be the white king on f7, white queen on f6 and black king on h8. The only legal answer is Kh7. Flip twice to check that the square list stays fixed. Print this position to get an unmarked answer area. The diagram shows uppercase for White and lowercase for Black even when background colors are disabled.

The placement parser rejects missing or extra ranks, malformed empty runs, invalid pieces and ranks covering the wrong number of squares. It intentionally does not try to prove that a board could arise from a legal game. Drawing your own position turns off the fixed answer buttons. Choose A–F to return to the six checked exercises. The printable pack always uses all six fixed cards, even when a custom position is on screen.

## Atelier de dix minutes

Distribuez une feuille pour deux élèves. Le premier repère les cases contrôlées par les Blancs. Le second fait de même pour les Noirs. Vérifiez le camp au trait avant de classer chaque fiche. Les lettres du dessin suivent la convention anglaise. Dans le corrigé français, R désigne le roi, et x indique une prise.

Dans les fiches C et D, comparez la distance entre la tour et le roi noir. Dans la fiche D, pourquoi le roi blanc ne protège-t-il pas la tour ? Dans B, testez chaque sortie du roi blanc avant de conclure au pat. On peut attribuer un point pour le classement et un autre pour la défense exacte ou l’explication de toutes les cases interdites.

Réponses attendues — A et D, échec avec défense. C et E, mat. B et F, pat. Le fichier positions.csv contient la justification complète de chaque cas. Aucun roque ni aucune prise en passant ne sont possibles dans ces positions.

## Verify the published cards

In an isolated environment with Python 3.11+ and chess 2.1.0 installed, run “python3 check.py”. The six fixed placements are checked for position validity, state and every legal move. A and D have only Kh7 and Kxh7 respectively. The other four have none. Editing the CSV does not automatically regenerate the embedded card data. Keep both versions together and recheck the explanation in each language.

The external python-chess dependency by Niklas Fiekas is separately licensed under GPL 3 or later and is not included in the HTML. The original code and exercises are MIT, by Poyesh Software with AI assistance.
