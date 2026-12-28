"""Replot the recorded simulation using Python 3 and the standard library."""

from csv import DictReader
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent
with (root / "reference.csv").open() as f:
    events = list(DictReader(f))
with (root / "traces.csv").open() as f:
    raw = list(DictReader(f))
ink = "#102631"
paper = "#f6f3e8"
green = "#036455"
red = "#b23e19"
soft = "#5c6e71"
svg = [
    '<svg width="1440" height="1080" viewBox="0 0 1440 1080" xmlns="http://www.w3.org/2000/svg"><title>Arduino Uno simulation of a two-player timer</title>'
]


def box(x, y, w, h, fill, r=0):
    svg.append(
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"/>'
    )


def text(x, y, value, size=26, color=ink, weight=500, anchor="start"):
    svg.append(
        f'<text font-family="Helvetica Neue,Arial,sans-serif" x="{x}" y="{y}" font-weight="{weight}" font-size="{size}" fill="{color}" text-anchor="{anchor}">{escape(value)}</text>'
    )


def line(points, color, width=3):
    coordinates = " ".join(f"{x},{y}" for x, y in points)
    svg.append(
        f'<polyline points="{coordinates}" stroke="{color}" stroke-width="{width}" fill="none" stroke-linejoin="round"/>'
    )


box(0, 0, 1440, 1080, paper)
box(0, 0, 1440, 258, ink)
text(
    77,
    68,
    "TURN BENCH      /      ARDUINO UNO R3      /      SIMULATION",
    25,
    "#79e5c8",
    700,
)
text(72, 166, "Five edges. One turn.", 86, paper, 750)
text(
    77,
    222,
    "Switch bounce, a 16 ms filter and a clock that rolls over mid-press",
    34,
    paper,
)
text(78, 321, "01    Left button during the first handoff", 34, ink, 700)
text(1355, 323, "Time since reset (ms)", 23, soft, 500, "end")


def x(ms):
    return 289 + (float(ms) - 70) * 20


for ms in range(70, 121, 10):
    line([(x(ms), 360), (x(ms), 601)], "#d3d5cc", 2)
    text(x(ms), 635, str(ms), 24, soft, 500, "middle")
box(x(93), 362, 320, 239, "#d3eae1")
text(x(101), 397, "16 ms nominal", 25, green, 700, "middle")
text(78, 435, "Pressed", 26, ink, 600)
text(78, 501, "Released", 26, ink, 600)
text(78, 588, "Reported side", 26, ink, 600)
level = 493
points = [(x(70), level)]
for row in raw:
    if 70 < int(row["ms"]) < 120:
        u = x(row["ms"])
        points.append((u, level))
        level = 426 if row["left"] == "1" else 493
        points.append((u, level))
line(points + [(x(120), level)], red, 7)
run = next(r for r in events if r["event"] == "turn")
split = x(run["serial_ms"])
box(x(70), 543, split - x(70), 58, green, 4)
box(split, 543, x(120) - split, 58, ink, 4)
text(x(70) + 18, 582, "Left", 27, paper, 600)
text(split + 18, 582, "Right", 27, paper, 600)
text(
    78,
    692,
    "The UART callback fires at "
    + run["serial_ms"]
    + " ms. The timer measures the stable interval in whole ticks.",
    27,
    soft,
)
line([(78, 735), (1360, 735)], "#bec8be", 2)
text(78, 805, "02    Remaining time at the pause and restart", 34, ink, 700)
for start, record in zip([77, 735], [events[4], events[5]]):
    box(start, 843, 624, 164, ink, 16)
    text(
        start + 29,
        898,
        record["event"].upper() + "    /    CLOCK " + record["clock_ms"] + " ms",
        25,
        "#79e5c8",
        700,
    )
    text(
        start + 28,
        966,
        "L   " + record["left_ms"] + " ms    /    R   " + record["right_ms"] + " ms",
        41,
        paper,
        650,
    )
svg.append("</svg>")
(root / "trace.svg").write_text("\n".join(svg) + "\n")
