"""One exposed checker. Run with Python 3.10+ and Dash 3 or later.
MIT, Poyesh Software. No network calls, player data or external assets.
"""

from itertools import product
from csv import DictWriter
from io import StringIO

from dash import Dash, dcc, html, Input, Output

START = (8, 12)
BLOT = 6
# Each closure corresponds to two opposing checkers. Opening a point
# moves both out of play. A scenario is a new position, never a turn.
WALL = (5, 11, 14, 15, 16, 20, 22)
SCENES = {"both": WALL, "open5": WALL[1:], "open11": (5,) + WALL[2:], "open": WALL[2:]}


def turns(board, dice, closed, line=()):
    """Yield every terminal path, including a pass. Don't stop at the hit."""
    moved = False
    for die in sorted(set(dice)):
        unused = list(dice)
        unused.remove(die)
        for start in sorted(set(board)):
            end = start - die
            if end in closed:
                continue
            if end <= 0 and (max(board) > 6 or (end < 0 and start < max(board))):
                continue
            after = list(board)
            after.remove(start)
            if end > 0:
                after.append(end)
            moved = True
            step = (start, max(0, end), die)
            yield from turns(after, unused, closed, line + (step,))
    if not moved:
        yield line


def text(line):
    return " ".join(f"{p}/{q or 'off'}({d})" for p, q, d in line) or "pass"


def audit(scene, a, b):
    dice = [a] * 4 if a == b else [a, b]
    lines = list(turns(START, dice, SCENES[scene]))
    steps = max(map(len, lines))
    longest = [p for p in lines if len(p) == steps]
    legal = longest
    if a != b and steps == 1:
        highest = max(p[0][2] for p in longest)
        legal = [p for p in longest if p[0][2] == highest]

    def hits(path):
        return any(q == BLOT for _, q, _ in path)

    hit = next(filter(hits, legal), None)
    tempting = next(filter(hits, longest), None) or next(filter(hits, lines), None)
    verdict = "hit" if hit else "unreachable"
    if not hit and tempting:
        verdict = "use more dice" if len(tempting) < steps else "higher die"
    return dict(
        scene=scene,
        die1=a,
        die2=b,
        steps=steps,
        legal_paths=len(legal),
        hit_paths=sum(map(hits, legal)),
        verdict=verdict,
        example=text(hit or legal[0]),
        excluded=text(tempting) if tempting and not hit else "",
    )


def table(scene):
    return [audit(scene, a, b) for a, b in product(range(1, 7), repeat=2)]


def export(scene):
    rows = table(scene)
    out = StringIO()
    file = DictWriter(out, fieldnames=rows[0].keys())
    file.writeheader()
    file.writerows(rows)
    return out.getvalue()


app = Dash(__name__, title="The hit that disappears")
rule = "https://boardgammon.com/backgammon/rules/"
ink, teal, amber = "#172943", "#0c6157", "#843606"
box = dict(padding="1rem", background="#f2f6f7", borderRadius="12px", margin="1rem 0")
app.layout = html.Main(
    [
        html.Small("TURN LAB     /     BACKGAMMON", style={"letterSpacing": "2px"}),
        html.H1("The hit that disappears", style={"font": "bold 2.5rem Georgia"}),
        html.P(
            "White has two checkers left, on 8 and 12. Black has one exposed checker "
            "on 6. Can White land on 6 during a legal turn? Try 1 and 2, then open 11."
        ),
        html.Fieldset(
            [
                html.Legend("Which of points 5 and 11 are closed?"),
                dcc.RadioItems(
                    id="wall",
                    options=[
                        {"label": label, "value": key}
                        for key, label in [
                            ("both", "5 and 11 closed"),
                            ("open5", "Only 11 closed"),
                            ("open11", "Only 5 closed"),
                            ("open", "Both open"),
                        ]
                    ],
                    value="both",
                    labelStyle={"display": "inline-block", "padding": "8px"},
                ),
            ],
            style={"border": "1px solid #9aabb1", "borderRadius": "12px"},
        ),
        html.P(
            "In all four positions Black also holds 14, 15, 16, 20 and 22. "
            "Opening a point removes its two checkers from this exercise."
        ),
        html.Label("Inspect an ordered roll"),
        dcc.Dropdown(
            id="roll",
            options=[
                {"label": f"{a} and {b}", "value": 6 * (a - 1) + b - 1}
                for a, b in product(range(1, 7), repeat=2)
            ],
            value=1,
            clearable=False,
        ),
        html.Div(id="proof", role="status", style=box),
        html.Div(id="compare"),
        html.Button(
            "Download these 36 rows",
            id="save",
            style=dict(
                background=ink,
                color="white",
                padding="0.9rem",
                borderRadius="9px",
                cursor="pointer",
            ),
        ),
        dcc.Download(id="data"),
        html.H2("Try to disprove a hit"),
        html.P(
            "With 5 and 11 closed, 8/6 hits using the 2. Neither checker can then play the 1. "
            "Yet 8/7 and 12/10 use both dice. A hit exists on paper and still fails the "
            "complete-turn rule. Open 11 to rescue it with 12/11."
        ),
        html.P(
            [
                "Maximize the number of dice used. If only one of two unequal dice can be "
                "played and either would work, use the larger one. A double supplies four moves. "
                "Compare the ",
                html.A("backgammon rules", href=rule),
                " for bearing off.",
            ]
        ),
        html.Details(
            [
                html.Summary("Read the proof and CSV"),
                html.P(
                    "8/6(2) means moving from 8 to 6 using the 2. Every roll has one row. "
                    "Steps counts the maximum dice used. Legal paths counts different ordered "
                    "step sequences after both filters. Hit paths counts sequences that visit 6. "
                    "Example shows a legal hit when one exists, otherwise a legal alternative. "
                    "Excluded explains a tempting hit when every hitting path was disallowed."
                ),
                html.P(
                    "A path is not a probability unit. For independent fair dice, count squares "
                    "with a legal hit and divide by 36. A double has one square. The same turn "
                    "can appear under two rolls, such as 1–2 and 2–1."
                ),
                html.P(
                    "White moves down. Thirteen white checkers are off. No white checker is on "
                    "the bar. After the first hit the exposed point stays available. As only the "
                    "first hit matters, there is no need to simulate the opposing reply. "
                    "This measures availability, not whether hitting is good strategy."
                ),
            ],
            style=box,
        ),
        html.Small(
            "Poyesh Software develops Boardgammon. AI-assisted open exercise · MIT."
        ),
    ],
    style={
        "margin": "auto",
        "maxWidth": "760px",
        "padding": "4%",
        "font": "17px/1.5 system-ui",
        "color": ink,
    },
)


@app.callback(
    Output("proof", "children"),
    Output("compare", "children"),
    Input("wall", "value"),
    Input("roll", "value"),
)
def view(scene, roll):
    rows = table(scene)
    row = rows[roll]
    proof = [
        html.Strong(f"{row['die1']} and {row['die2']} · {row['verdict'].capitalize()}"),
        html.P(
            f"{row['hit_paths']} of {row['legal_paths']} legal paths hit. "
            f"Legal example — {row['example']}."
        ),
    ]
    if row["excluded"]:
        proof.append(
            html.P("Rejected hit — " + row["excluded"], style={"color": amber})
        )
    count = sum(r["verdict"] == "hit" for r in rows)
    changes = [
        f"{r['die1']}–{r['die2']}"
        for r, base in zip(rows, table("both"))
        if bool(r["hit_paths"]) != bool(base["hit_paths"])
    ]

    def cell(r):
        label = {
            "hit": "Hit",
            "unreachable": "—",
            "use more dice": "Max",
            "higher die": "High",
        }
        return html.Td(
            label[r["verdict"]],
            style={
                "textAlign": "center",
                "padding": "6px 0",
                "width": "15%",
                "fontSize": "0.86rem",
                "color": "white",
                "background": teal
                if r["hit_paths"]
                else (amber if r["excluded"] else "#536375"),
            },
        )

    grid = html.Table(
        [
            html.Caption("First die down, second across"),
            html.Thead(html.Tr([html.Th("↓")] + [html.Th(i) for i in range(1, 7)])),
            html.Tbody(
                [
                    html.Tr(
                        [html.Th(i + 1)] + [cell(r) for r in rows[6 * i : 6 * i + 6]]
                    )
                    for i in range(6)
                ]
            ),
        ],
        style={"width": "100%"},
    )
    return proof, [
        html.H2(f"Hit available on {count} of 36 rolls ({count / 36:.1%})"),
        grid,
        html.P("Max means a hit strands a die. A dash means no path reaches the blot."),
        html.P(
            "Both points closed is the reference position."
            if scene == "both"
            else "Hit availability changed from the reference on "
            + ", ".join(changes)
            + "."
        ),
    ]


@app.callback(
    Output("data", "data"),
    Input("save", "n_clicks"),
    Input("wall", "value"),
    prevent_initial_call=True,
)
def download(_, scene):
    from dash import ctx, no_update

    if ctx.triggered_id == "save":
        return dcc.send_string(export(scene), "hit-" + scene + ".csv")
    return no_update


if __name__ == "__main__":
    app.run(debug=False)
