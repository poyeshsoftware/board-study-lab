# Club scorebook for LibreOffice Calc

Two friends are playing a five-point backgammon match while the other table runs a five-player chess event. The scorekeeper has two different jobs. In the match, the order of games decides whether the next double is legal. In the event, a single mistyped player ID can give someone two games in one round. This workbook makes both mistakes visible and keeps the original scores close enough to check.

[Open the blank template](https://poyeshsoftware.github.io/board-study-lab/scorebook/club-scorebook.ots) or [download the fictional example](https://poyeshsoftware.github.io/board-study-lab/scorebook/example.ods). If the browser displays the archive, save the file with its original extension and open it in LibreOffice Calc. Double-clicking an OTS creates a new document. Save that copy as an ODS. There are no macros, plug-ins, analytics, external data connections or accounts. The two optional rules references open in a browser only if clicked.

## Before the first round

Use either half independently. **Results** is the sheet to print. **Match** and **Chess** receive the entries. Only the roster and the match names, target and result cells need typing. Enter values in the amber cells. Use the lists or type digits directly. Numeric inputs pasted as text are flagged. For a correction, copy the old value into **Changes** first. Then edit the original result. **Start** contains the offline instructions. Avoid sorting an input sheet, deleting rows or pasting over formulas. Keep an unedited copy of the workbook.

## Walk through a match

1. Open the example and look at Mira's first game. A gammon at cube 2 scores four. In a race to five that makes the second game Crawford. The cube must stay at 1 for that game.
2. Enter 2 instead of 1 in Match D10. The row should say **Fix**, and the later games stop scoring because they depend on that score. The provisional totals are four and zero. Restore 1 to continue.
3. Jon wins one point and then a backgammon at cube 1. The third game is already after Crawford. Reaching four each does not create a second Crawford game. Mira's final single makes the result 5–4.
4. For a different match enter a whole target from 2 to 11 and two distinct names at the top. Record games consecutively. Enter the last **accepted** cube. If a double from 2 to 4 is refused, enter Single at 2. A gammon pays twice the cube and a backgammon three times. For the distinction see the [backgammon rules on scoring and the doubling cube](https://boardgammon.com/backgammon/rules/).

The 21 slots accommodate the longest 11-point match with one point per completed game. The allowed cube values run from 1 to 64 by powers of two. This workbook records each game's final cube. It cannot infer an illegal offer, cube ownership or which player bore off a checker. A win beyond the target keeps the points actually awarded.

## Check the chess table

The roster is in Results C14–C21. Give each player a short distinct name and keep IDs fixed after play begins. The example uses five players and two rounds. Round 1 has a White win, a draw and one full-point bye. Round 2 adds two Black wins and another bye. Each round awards three points. The resulting scores in ID order are 2, 0, 1½, ½ and 2. Played games total eight player appearances, plus two byes.

Try changing the White ID in Chess C9 from 3 to 1. The two affected rows should both say **Fix**. The first is no more trustworthy than the second. Restore 3 and watch the results recover. A self-pair, missing opponent, unknown roster ID or bye with an opponent also prevents that row scoring.

- W awards one point to White, B one to Black and D half to each. In a stalemate the side to move is out of check and has no legal move. Enter D. If the king is in check with no legal escape, record the winner instead. The [Chess Moment lesson on checkmate and stalemate](https://boardgammon.com/chess/learn/check-mate-stalemate/) includes examples.
- BYE requires only the White ID. A bye adds one point without increasing games played. The sheet accepts multiple byes for different people. Check your event's rules before using that convention.
- Eight players, eight rounds and 32 entries are supported. Standings stay in roster order. This sheet does not schedule pairings, assign tie-breaks or decide forfeits. Unentered games are unknown. Reconcile the entries with signed slips in addition to clearing every warning.

## Printing and reuse

Check both State cells and the three Fix counts. A missing match name can flag the setup even before any games are entered. Select Results and use **File → Print → Selected sheets**. Check the preview and keep the Changes sheet private. Each correction is a manual note, not a tamper-proof record. Store a dated copy after each round. The sample names are fictional. No live game or player data are included.

**Deutsch.** Ein Doppelklick auf die OTS-Datei erstellt ein neues Dokument aus der Vorlage. Geben Sie unter Results die Namen ein. Für ein Freilos tragen Sie bei Chess die Spielernummer unter White und BYE unter Result ein. Black bleibt leer. Im Crawford-Spiel ist der Doppler gesperrt. Tragen Sie für den Würfel 1 ein. Drucken Sie nur Results, sobald alle Fehler behoben sind.

**Français.** Ouvrez le modèle OTS, puis enregistrez une copie au format ODS. Pour une exemption, inscrivez le numéro du joueur sous White et BYE sous Result. Laissez Black vide. Pendant la partie de Crawford, le videau reste à 1. Corrigez les lignes marquées Fix avant d’imprimer la feuille Results.

## Reproduce the checks

Python 3.10 or later builds the files with its standard library. Run `python build.py` in a working copy to rebuild both. Run `python verify.py` with LibreOffice’s `soffice` command available to recalculate the original files and a set of temporary variants. The checks include invalid cubes, overshooting the target, restoring a corrected row, an empty roster entry, a repeat player, a bye and the last results row. The verification reads recalculated OpenDocument output. No macro execution or third-party Python package is required.

Poyesh Software develops Boardgammon and Chess Moment. This AI-assisted workbook, the fictional examples and their generator are available under the [MIT license](../LICENSE). The linked websites and trademarks are outside the workbook license.
