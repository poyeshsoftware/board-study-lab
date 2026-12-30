# One row, five chess clubs

[Open the lab](https://poyeshsoftware.github.io/board-study-lab/club-counts/). This companion to [Working with Tabular Data](https://thecodingtrain.com/tracks/data-and-apis-in-javascript/data/1-client-side/2-tabular-data) follows the exercise of parsing fields from a CSV. It adds a question about frequency weights. The code and the examples were made for this exercise, with AI assistance.

Start with a prediction. If you drop a single line from a frequency table, do you lose one club? Try the group 5,4,1, then the group 1,0,9. The original totals are 822 rows, 898 clubs and 887 with at least one annual licence. For the first omission expect 821, 893 and 883. For the second expect 813, 889 and 887. Those are different definitions, even if a small example happens to give the same total for two of them.

## Reproduce the file

Keep this directory next to [clubs-2023](../clubs-2023). From a working copy of this folder, run the following using Python 3.10+ and Node 20+.

    python3 histogram.py
    node test.js
    python3 -m http.server 8080 --bind 127.0.0.1

Open http://127.0.0.1:8080/. The histogram builder uses the neighbouring source loader, which checks the published digest before parsing the original semicolon-delimited UTF-8 data with the standard library. To reproduce offline use “python3 histogram.py PATH_TO_ORIGINAL_CSV” instead. The eight public frequency groups contain no addresses or names. They retain the number of source records for each pair of counts.

The page uses a local copy of that small table and fetches the CSV for comparison over HTTP. Opening index.html directly also works with counts.js in the same folder. No third-party libraries are loaded. The deliberately narrow browser parser accepts only unsigned fields of at most five digits and up to 200 groups. It rejects impossible counts, zero frequencies and a header mismatch. It never interprets user text as HTML. To use a general file with quotes, escaped delimiters or missing values, first parse it with a CSV library and decide what the missing values mean.

## Try changing a denominator

Paste the header and the two example rows into the lab. Expect ten source rows, fourteen clubs and four active clubs. The fraction of *rows* with an active club is 1/10. The fraction of *clubs* active is 4/14. Ask which one a club volunteer needs before summarizing the difference. Filtering just geocoded records changes the scope and loses nine clubs in this edition.

    clubs_per_row,active_per_row,source_rows
    5,4,1
    1,0,9

[INJEP–MEDES, ministry responsible for sport, with Insee geocoding](https://www.data.gouv.fr/datasets/donnees-geocodees-issues-du-recensement-des-licences-et-clubs-aupres-des-federations-sportives-agreees-par-le-ministere-charge-des-sports), clubs 2023, published 29 December 2025, Licence Ouverte. The frequency table is a derivative for federation 220. The publisher has not endorsed this lesson. Poyesh Software · MIT code.
