# Turn Atlas

[Inspect a roll](https://poyeshsoftware.github.io/board-study-lab/api/) · [OpenAPI 3.0.3 definition](https://poyeshsoftware.github.io/board-study-lab/api/openapi.json) · [Bulk CSV](../turns/turns.csv)

A move generator passes every test on an empty board. Then it accepts a hit that a real player has to give up. How do you find a small example that reproduces the bug?

Turn Atlas is a free, read-only API of **1,200 two-checker positions and 43,200 ordered rolls**. One request returns a complete board and every roll for it. Each record contains a legal turn. When the obligation to use more dice or a higher die rules out a possible hit, it also contains a rejected play. You can compare the two paths step by step.

## A failing test in three moves

1. [Open layout 2 with dice 1 and 2](https://poyeshsoftware.github.io/board-study-lab/api/?id=2&a=1&b=2). White has pieces on 8 and 12. Black has a lone checker on 6.
2. Try the hit from 8 to 6. The 1 is stranded because 5 and 11 are closed. Now try 8 to 7 followed by 12 to 10. Both dice play. Your generator should report three legal paths, none containing the hit.
3. [Switch to layout 37 with dice 2 and 5](https://poyeshsoftware.github.io/board-study-lab/api/?id=37&a=2&b=5). Both dice could be played separately, but never together. A 2 would hit on 5. The 5 is playable and takes priority, so the sole legal play moves from 7 to 2. Compare [layout 3](https://poyeshsoftware.github.io/board-study-lab/api/?id=3&a=2&b=6), where the 6 is blocked and the 2 can hit.

These examples illustrate the same compulsory moves described in the [backgammon rules](https://boardgammon.com/backgammon/rules/). Restricting the board to two moving pieces keeps it small enough to reason about without an engine.

## Request a resource

The base URL is `https://poyeshsoftware.github.io/board-study-lab/api/v1/`. The service uses precomputed static JSON served over HTTPS. No sign-in, API key, personal data or write operations. Use unpadded decimal IDs. Extra query parameters do not filter a JSON file.

| GET resource | What you get |
|---|---|
| [catalog.json](v1/catalog.json) | A compact directory with a row for each board and counts for all four outcomes across the corpus |
| [layouts/2.json](v1/layouts/2.json) | Board 2 and its 36 ordered rolls. Replace 2 with any integer from 1 through 1200 |
| [examples/higher.json](v1/examples/higher.json) | Twelve worked examples from distinct layouts. Also try [maximum](v1/examples/maximum.json), [unreachable](v1/examples/unreachable.json) or [allowed](v1/examples/allowed.json) |

Check the HTTP response before decoding JSON. A missing resource returns a 404 and the host may use HTML for its error body. Cache each board once. For a full benchmark, download the CSV or clone this repository. Please avoid a loop of 1,200 web requests. The v1 identifiers refer to fixed boards. Report a suspected error with the layout ID, dice, expected play and a short explanation in [Issues](https://github.com/poyeshsoftware/board-study-lab/issues).

## Use Python to test both obligations

This example uses only the standard library. The dice determine the row, not the order of the moves.

```python
import json
from urllib.request import urlopen

BASE = "https://poyeshsoftware.github.io/board-study-lab/api/v1/"

def get(path):
    with urlopen(BASE + path, timeout=15) as result:
        return json.load(result)

def turn(board, a, b):
    if not (1 <= a <= 6 and 1 <= b <= 6):
        raise ValueError("Both dice must be in 1 through 6")
    row = board["rolls"][6 * (a - 1) + b - 1]
    assert row["dice"] == [a, b]
    return row

x = turn(get("layouts/2.json"), 1, 2)
assert (x["reachable"], x["canHit"], x["usable"]) == (True, False, 2)
assert x["reason"] == "maximum" and x["legalPaths"] == 3
assert x["rejectedHit"] == [{"start": 8, "die": 2, "end": 6}]
y = turn(get("layouts/37.json"), 2, 5)
assert y["reason"] == "higher" and y["play"][0]["die"] == 5
```

## Find exceptions in a browser or Node 18+

Run this in the browser developer console or save it as an ES module such as `losses.mjs` and use `node losses.mjs`.

```js
const url = "https://poyeshsoftware.github.io/board-study-lab/api/v1/catalog.json";
const response = await fetch(url);
if (!response.ok) throw new Error(String(response.status));
const { layouts } = await response.json();
const losses = layouts.filter(x => x.maximum + x.higher > 0);
console.log(losses.length); // 301
console.log(Math.max(...losses.map(x => x.maximum + x.higher))); // 6
```

## Interpret the fields

White moves from 24 toward 1 and starts with thirteen checkers off. The two remaining checkers occupy different points. Each of seven closed points holds two black checkers. Another black checker stands alone on the blot. Neither side starts on the bar. A hit removes the blot, so it cannot obstruct the moving side. The [construction notes](../turns/README.md) specify the sampling procedure and bearing-off rules.

- `reachable` asks whether a playable path can touch the blot before filtering competing turns. `canHit` asks whether a legal turn does so. Neither says that a hit is strategically best.
- `usable` is the maximum playable length. Doubles supply four moves. `legalPaths` counts step sequences, treating checkers on the same point as indistinguishable. A forced pass has one empty sequence.
- Each step has a starting point, die and landing point. An end of zero means off. `play` prefers a legal hit when one exists. More than one sequence can be correct. Compare membership in your engine’s legal set rather than requiring identical search order.
- `rejectedHit` is an example of a disallowed hit. It is empty if the hit is legal or no path hits. An empty `play` means a forced pass.
- A catalog row gives `hits`, `maximum` and `higher` out of 36. Subtract their sum from 36 to recover the number of unreachable rolls. Each example set takes the first matching roll from the first twelve qualifying boards. Use the board ID to look up all its other rolls.

| Reason | Ordered rolls | What happened |
|---|---:|---|
| allowed | 13,598 | At least one legal play hits |
| maximum | 636 | A hit uses fewer dice than a competing turn |
| higher | 124 | Only a lower playable die hits in a one-step turn |
| unreachable | 28,842 | No path hits even if early stopping were allowed |

Every ordered pair is equally likely on a single board with fair, independent dice. Both orders of unequal faces count, and each double counts once. The sample favors short distances by construction. These proportions do not estimate match frequencies. This fixture set covers one turn per synthetic position. It omits cube decisions, barred White checkers and historical reachability.

## Check a local copy

With Python 3.10+ and Node 18+, run these commands from this directory. The builder reads the neighboring CSV files. The JavaScript check recomputes legal sequences independently and replays each rejected line.

```sh
python3 build.py
node test.cjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local inspector](http://127.0.0.1:8000/). The page needs HTTP to fetch local JSON. The inspector makes no calls to a private service. The [underlying enumeration](../turns/enumerate_turns.py) also uses a second traversal with labeled checkers. The implementation and checks use the same stated rules, so an error in the assumptions could survive both.

## Reuse

Created by Poyesh Software with AI assistance. The [definition](openapi.json) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Code is [MIT](../LICENSE). Original data and teaching material are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Suggested credit for a worksheet is “Turn Atlas, Poyesh Software, https://poyeshsoftware.github.io/board-study-lab/api/ · CC BY 4.0.” Indicate changes when adapting it. No player histories or production systems are involved.
