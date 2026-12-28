"""Build the Excalidraw v2 library with only native, editable elements."""

import json
from pathlib import Path
from itertools import count

base = Path(__file__).parent
ink = "#172c38"
light = "#ffffff"
mint = "#d6ece6"
warm = "#fff1cf"
red = "#942d18"
serial = count(1)
items = []


def item(name):
    items.append(
        dict(
            id=f"board-marks-{len(items) + 1:02}",
            name=name,
            status="published",
            created=1798416000000,
            elements=[],
        )
    )


def shape(kind, x, y, w, h, stroke=ink, fill="transparent", weight=2, **options):
    i = next(serial)
    d = dict(
        type=kind,
        id=f"mark-{i:04}",
        x=x,
        y=y,
        width=w,
        height=h,
        angle=0,
        strokeColor=stroke,
        backgroundColor=fill,
        fillStyle="solid",
        strokeWidth=weight,
        strokeStyle="solid",
        roughness=0,
        opacity=100,
        groupIds=["group-" + items[-1]["id"]],
        frameId=None,
        roundness=None,
        seed=1013 * i,
        version=1,
        versionNonce=2101 * i,
        isDeleted=False,
        boundElements=None,
        updated=1798416000000,
        link=None,
        locked=False,
    )
    d.update(options)
    items[-1]["elements"].append(d)


def square(x, y, size=60, fill=light):
    shape("rectangle", x, y, size, size, fill=fill)


def disk(x, y, r, fill=light, stroke=ink, w=2):
    shape("ellipse", x - r, y - r, 2 * r, 2 * r, stroke, fill, w)


def line(a, b, arrow=False, dashed=False, col=ink, w=3):
    x, y = a
    dx, dy = b[0] - x, b[1] - y
    shape(
        "arrow" if arrow else "line",
        x,
        y,
        abs(dx),
        abs(dy),
        col,
        weight=w,
        points=[[0, 0], [dx, dy]],
        startBinding=None,
        endBinding=None,
        startArrowhead=None,
        endArrowhead="arrow" if arrow else None,
        lastCommittedPoint=None,
        strokeStyle="dashed" if dashed else "solid",
    )


def label(x, y, text, size=18, col=ink):
    shape(
        "text",
        x,
        y,
        round(len(text) * size * 0.62, 1),
        round(size * 1.25, 1),
        col,
        weight=1,
        text=text,
        originalText=text,
        fontSize=size,
        fontFamily=3,
        textAlign="left",
        verticalAlign="top",
        lineHeight=1.25,
        autoResize=True,
        containerId=None,
    )


def cross(x, y, d=11):
    for sign in (-1, 1):
        line((x - d, y - d * sign), (x + d, y + d * sign), col=red, w=4)


def ring(x, y, r=17):
    disk(x, y, r)
    line((x - r * 0.55, y), (x - r * 0.15, y + r * 0.35))
    line((x - r * 0.15, y + r * 0.35), (x + r * 0.5, y - r * 0.42))


def tile(x, y, t):
    square(x, y, 54, warm if (int(x / 54) + int(y / 54)) % 2 else mint)
    if t:
        label(x + 20, y + 14, t, 21)


def point(x, y, dark=False):
    disk(x, y, 18, ink if dark else light)
    if dark:
        line((x - 9, y), (x + 9, y), col=light)
    else:
        disk(x, y, 5, ink)


def build():
    global serial
    items.clear()
    serial = count(1)
    for value in (1, 2, 3, 4, 5, 6):
        item(f"Die showing {value}")
        square(0, 0, 66)
        if value % 2:
            disk(33, 33, 5, ink)
        if value >= 2:
            for x, y in [(15, 15), (51, 51)]:
                disk(x, y, 5, ink)
        if value >= 4:
            for x, y in [(15, 51), (51, 15)]:
                disk(x, y, 5, ink)
        if value == 6:
            for x in (15, 51):
                disk(x, 33, 5, ink)
    item("Candidate route")
    disk(10, 22, 6, ink)
    line((21, 22), (147, 22), True, True)
    item("Played route")
    disk(10, 22, 6, ink)
    line((21, 22), (147, 22), True)
    item("Rejected landing")
    square(0, 0)
    cross(30, 30, 16)
    item("Safe destination")
    ring(30, 30, 21)
    for dark in [False, True]:
        prefix = "Bar" if dark else "Dot"
        item(prefix + " checker")
        point(20, 20, dark)
        item(prefix + " pair")
        for y in [20, 58]:
            point(20, y, dark)
        item(prefix + " stack of five")
        for y in range(20, 174, 38):
            point(20, y, dark)
    item("Queen on b7 • all exits covered")
    for y, row in enumerate(["k..", ".Q.", "..K"]):
        for x, t in enumerate(row):
            tile(54 * x, 54 * y, "" if t == "." else t)
    for x, y in [(81, 27), (27, 81)]:
        cross(x, y)
    line((123, 122), (98, 99))
    label(0, 174, "Qb7   mate", 17)
    item("Queen on a7 • capture is legal")
    for y, row in enumerate(["k..", "Q..", "..K"]):
        for x, t in enumerate(row):
            tile(54 * x, 54 * y, "" if t == "." else t)
    for x, y in [(81, 27), (81, 81)]:
        cross(x, y)
    line((27, 44), (27, 65), True)
    label(0, 174, "Qa7   Kxa7", 17)
    item("One runner • order matters")
    for i, pt in enumerate([8, 7, 6, 5]):
        shape("rectangle", i * 68, 0, 68, 145, fill=mint if i % 2 else warm)
        label(i * 68 + 28, 7, str(pt))
    point(34, 50)
    point(102, 50, True)
    point(102, 88, True)
    line((34, 123), (162, 123), True)
    line((170, 123), (233, 123), True)
    label(0, 157, "2 then 1    8/6 6/5", 18)
    item("Teaching legend")
    shape("rectangle", 0, 0, 264, 172, fill=light)
    for n, title in enumerate(["Candidate", "Played", "Unsafe", "Safe"]):
        y = 25 + n * 40
        label(105, y - 11, title)
        if n < 2:
            line((17, y), (77, y), True, n == 0)
        elif n == 2:
            cross(47, y)
        else:
            ring(47, y, 14)
    return dict(
        type="excalidrawlib",
        version=2,
        source="https://excalidraw.com",
        libraryItems=list(items),
    )


if __name__ == "__main__":
    data = build()
    assert len(items) == 20
    ids = [e["id"] for row in items for e in row["elements"]]
    assert len(ids) == len(set(ids))
    (base / "board-study.excalidrawlib").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    )
    print(len(items), "items,", len(ids), "elements")
