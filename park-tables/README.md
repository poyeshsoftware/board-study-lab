# Five parks, five kinds of evidence

Use this free English and French activity with a chess club, a history group or a class learning to read public records. The five questions, two original chess positions and all answers fit in [one offline page](https://poyeshsoftware.github.io/board-study-lab/park-tables/). You can save the HTML by itself. Reading the original documents and viewing map tiles requires a connection. No sign-in or GPS is required for the activity.

## Twelve minutes with a partner

- **0–2 minutes.** Print the page with answers closed. Give pairs different stops. One partner writes a headline. The other challenges one assumption in it.
- **2–6 minutes.** Read the linked source. Find what the date modifies. Try replacing “there were tables” with “workers installed tables”. What more would the writer have to prove? A dated photo can establish presence at one moment without establishing an installation date. If a municipal page asks for browser verification, use the short account on the sheet and mark the original as unchecked.
- **6–9 minutes.** Read the five headings in order. Separate evidence of a building, a renovation, a park opening, a playground reopening and a description in a later report. At Underwood, look for the additions tied to the work. At MacDonald, resist treating a planning report as a construction receipt.
- **9–12 minutes.** Set up just the kings and a queen. Moving one piece by one square leaves the list of legal black moves empty in both cases. Decide whether the result changed. Ask for the attacked square that settles the question. Open all answers and print the teacher copy.

## Animation en français

Distribuez une étape par binôme. Un élève propose une légende, l’autre lui demande quel passage permet de l’affirmer. Relevez le verbe qui porte la date. La table a-t-elle été installée cette année-là ou est-elle simplement mentionnée dans un document daté ? Si la page municipale exige une vérification, indiquez que la source originale reste à consulter. Comparez les cinq réponses puis déplacez la dame de g7 en g6. Demandez quelle case cesse d’être attaquée et ce que cela change au résultat. Le bouton « Corrigé » ouvre toutes les réponses avant impression.

## Reproduce the position check

Both positions have Black to move. Paste these FEN strings into an analysis board, in order.

    7k/6Q1/5K2/8/8/8/8/8 b - - 0 1
    7k/8/5KQ1/8/8/8/8/8 b - - 0 1

Position A is checkmate. Position B is stalemate. Both are legal positions as checked with python-chess. The drawings are original teaching diagrams. We make no claim that either position was played at a mapped site.

## Location and reuse notes

[stops.csv](stops.csv) has one UTF-8 row per stop with questions, answers and the primary source. The date at each stop refers to the event or document specified in its text. The facility coordinate for Chess & Checkers House comes from the Central Park Conservancy. Four illustrative points were checked inside the [NYC Parks property polygons](https://data.cityofnewyork.us/d/enfh-gkve) using the GIS property numbers B259, M145, M056 and Q207. They do not locate individual tables or accessible entrances. Rounding in the coordinate labels does not imply survey accuracy.

[map.json](map.json) follows the [Knight Lab StoryMapJS format](https://storymap.knightlab.com/advanced/#json-syntax) and uses the OpenStreetMap option. Retain the [map attribution](https://www.openstreetmap.org/copyright) in a hosted viewer. The overview links to the linear reading copy. The map contains no external photography or audio. The code is [MIT](../LICENSE). The original text and diagrams are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Poyesh Software and indicate edits. Third-party source documents and maps keep their own terms. Poyesh Software publishes Chess Moment. AI assisted research, drafting, translation and implementation.
