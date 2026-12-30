# Audit a chess club score sheet

A four-player sheet has six game rows. A five-player sheet has ten games and five byes. Those counts can be right even if someone copied a game twice. This checker keeps the line number of each first meeting so the person with the paper slips can find the suspect entry.

[Try it locally in your browser](https://poyeshsoftware.github.io/board-study-lab/score-sheet/) or import [the n8n workflow](round-robin-audit.json). Both run the same checks. The browser page is self-contained and works when saved offline. The workflow needs only the built-in nodes in n8n. The optional command line uses Node.js with no package installation.

## The first run

1. Download the JSON as a file, open a fresh workflow and select **Import from File**. Leave the manual trigger in place. All the examples here use synthetic results.
2. Execute it once. Open **Download correction list**, then the binary output named **data**. Save the CSV and open it as text. It contains one finding for line 6, round 3, seats 3 and 4.
3. In **Enter roster size and results**, the **players** field is numeric. The **csv** field is fixed text. Keep the header and the newlines. Change the line starting with `3,4,3,` to `3,4,3,0-1`. Leave every other row alone.
4. Execute again. Open **Download completion record**. The report now shows six games over three rounds. Each execution creates one new report. It sends no email and writes nothing to an external service.

A line number includes the header. For line zero, look at the whole draw. Round zero means the record has no valid round or the finding applies to the whole event. The report can contain a seat number or a pair in the seats field. For a clean event that field gives the roster size.

## Compare the sample sheets

| Roster | Input | Expected report |
| --- | --- | --- |
| 4 | [One blank score](sample.csv) | One missing result on line 6 |
| 4 | [Corrected](complete.csv) | Six games, no byes |
| 5 | [Three data errors](five-errors.csv) | Six findings, four of which follow from one row |
| 5 | [Corrected](five-clean.csv) | Ten games, five byes |

On the five-player sheet, erase the bye score on line 4. Keep the last comma. The original clean data records a draw on line 6. Line 9 says seats 5 and 2 met. Check line 2. They played each other already, in the opposite order. Compare line 8 too. Seat 2 has two assignments in round 3 and seat 1 has none. Line 9 on the clean sheet reads `3,1,5,0-1`. The report points to the conflict. It never guesses a replacement score.

## Rules and limits

Use a **complete single round robin**, with the same numbered players throughout. Start at seat 1 and round 1. Each unordered pair meets once. For an even field use one fewer round than the number of seats. For an odd field the two counts match. An odd field gives every player exactly one bye. A bye belongs in the black column and leaves the score empty, as in `2,3,BYE,`.

Keep the exact header `round,white,black,result`. Use 1-0, 0-1 or 1/2-1/2. If a spreadsheet changes scores into dates, import those cells as text or paste from a plain text editor. The first numeric seat in a game always represents White. Byes receive no points here. The scheduling companion uses a different, unscored format with table numbers. Do not feed that file directly into this tool.

Use 2 to 32 seats and at most 1,002 physical lines and 32,768 JavaScript string units. A leading byte-order mark and blank lines below the header work. Simple quotes around a value and extra whitespace work. Keep each row on one physical line. Commas within values and escaped quotes are outside this small dialect. Numeric fields reject signs and leading zeros.

Malformed assignments produce errors and do not occupy seats. An unrecognised score still occupies its game, which avoids reporting a missing pair for a scoring error. Fix numbered rows first and run the check again. An odd number of games, repeat opponents or an occasional no-show may be legitimate under other tournament systems. Do not use this checker for Swiss, double round robin, late entries or withdrawals.

The checker measures structure. It cannot verify results, reproduce a tournament ruling, rank players, or decide whether a game ended in checkmate. A swap of two legal scores can escape every check. Compare the final record with signed slips.

## Tests and privacy

Use numbered seats instead of names. The workflow has no credentials, webhooks, file paths or HTTP steps. An n8n installation can save execution history. Check access and retention before using an event's actual data. The browser page makes no requests during a check and uses no persistent storage. The exported report contains numeric positions and generated messages. It omits arbitrary source text.

Run from this directory using Node.js. The first command deliberately exits with status 1. A clean sheet exits with 0. The optional command line writes JSON instead of CSV.

```sh
node audit.js 5 < five-errors.csv
node audit.js 5 < five-clean.csv
node --test test.js
```

The tests compare the workflow and local checks, then build independent schedules for every size from 2 through 32 and damage each in two different ways. They also cover invalid inputs and the two worked examples. We tested the workflow with the n8n 2.50.22 CLI using fresh isolated imports. The test read each generated CSV and compared every field with the intermediate data. We did not test hosted n8n Cloud.

## Reuse

Poyesh Software, Board Study Lab. MIT license under the parent repository. AI-assisted implementation and documentation. No external data or live player results.
