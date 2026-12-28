# The hit that disappears

A self-contained Dash exercise on legal turns. The task is to decide whether White can hit a single exposed checker. It is an existence question. No evaluation engine, simulation budget or user data is required.

## Run locally

Use a virtual environment with Python 3.10 or later. Run the following in this folder.

    python -m pip install -r requirements.txt
    python app.py

Visit the local address printed by Dash. You can also copy app.py into the Dash template at PyCafe. Pick a position, select one of the 36 rolls and use the download button to save the complete calculation for that position. The callbacks calculate the answer from scratch. No server API or image files are required.

## Predict, inspect, explain

Put White on 8 and 12 with the rest off and an opposing blot on 6. With points 5 and 11 closed, 8/6 hits. The remaining 1 would have to land on 5 or 11. Both are blocked. Yet 8/7 and 12/10 use both dice. The apparent hit must be thrown out. Open 11 to permit the hit. Open 5 instead to make the hit legal by a different path. The exact order of the steps can matter.

| State | Legal hit rolls | No route | Fails maximum use | Legal hitting paths with 1 and 2 |
|---|---:|---:|---:|---:|
| Both closed | 22 | 12 | 2 | 0 |
| Open 5 | 24 | 12 | 0 | 1 |
| Open 11 | 24 | 12 | 0 | 2 |
| Both open | 24 | 12 | 0 | 3 |

Opening both points does not add the two improvements. The *same* two ordered rolls, 1–2 and 2–1, change in both experiments. Compare the number of hitting paths to the number of successful rolls. More ways to play a roll do not make that roll more probable.

## Reuse the solver and verify a row

    from app import audit, export
    row = audit("both", 1, 2)
    assert row["verdict"] == "use more dice"
    assert row["hit_paths"] == 0
    assert row["steps"] == 2
    assert len(export("open11").splitlines()) == 37

The scene key is both, open5, open11 or open. Each die is an integer from 1 through 6. The CSV records those inputs, maximum step count, legal sequence count, hitting sequence count, verdict and one legal example. An excluded path is supplied when an apparent hit fails the filters. An overshoot may bear off only the highest remaining checker and only with all remaining checkers home. Identical checkers at a point have no separate identity. Distinct legal sequences can finish in the same position.

The [rules of backgammon](https://boardgammon.com/backgammon/rules/) explain the requirement to play a complete turn. The exercise only examines White's turn, with no checker on the bar. A first hit is sufficient. There is no need to calculate Black's reply. The examples demonstrate legal availability and give no measure of whether a hit is strategically best.

Open exercise by Poyesh Software, developer of Boardgammon. AI-assisted. MIT license.
