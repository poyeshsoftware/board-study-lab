"""Build the Club Scorebook template and fictional rehearsal. Python 3.10+."""

from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from xml.sax.saxutils import escape, quoteattr

BASE = Path(__file__).parent
ns = '''xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
xmlns:of="urn:oasis:names:tc:opendocument:xmlns:of:1.2"
xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
xmlns:xlink="http://www.w3.org/1999/xlink"
xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
xmlns:number="urn:oasis:names:tc:opendocument:xmlns:datastyle:1.0"
office:version="1.3"'''
faces = """<office:font-face-decls><style:font-face style:name="Helvetica Neue" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" svg:font-family="'Helvetica Neue'" style:font-family-generic="swiss"/></office:font-face-decls>"""
docstyles = f"""<office:document-styles {ns}>{faces}
<office:styles>
<style:default-style style:family="table-cell"><style:text-properties style:font-name="Helvetica Neue" fo:font-size="10pt"/></style:default-style>
<style:style style:name="Error" style:family="table-cell"><style:table-cell-properties fo:background-color="#FFE7D8" style:vertical-align="middle"/><style:text-properties fo:color="#892112" fo:font-size="10pt" fo:font-weight="bold" style:font-name="Helvetica Neue"/></style:style>
</office:styles>
<office:automatic-styles><style:page-layout style:name="page"><style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" style:print-orientation="portrait" fo:margin="1.4cm" style:scale-to-pages="1" style:table-centering="horizontal"/></style:page-layout></office:automatic-styles>
<office:master-styles><style:master-page style:name="club" style:page-layout-name="page"/></office:master-styles></office:document-styles>"""
styles = [
    '<style:style style:name="sheet" style:family="table" style:master-page-name="club"><style:table-properties table:display="true"/></style:style>'
]
for key, fg, bg, bold, align in [
    ("t", "#123849", "", True, "start"),
    ("x", "#B2CBC5", "", False, "start"),
    ("sub", "#33665D", "", False, "start"),
    ("h", "#FFFFFF", "#123849", True, "center"),
    ("a", "#143948", "#E4F0EC", True, "start"),
    ("label", "#233845", "", False, "start"),
    ("nr", "#123849", "", False, "end"),
    ("sym", "#144D42", "", True, "center"),
    ("tip", "#355761", "", False, "start"),
    ("status", "#21554B", "", True, "center"),
    ("url", "#166467", "", False, "start"),
    ("in", "#173652", "#FFF1C7", False, "start"),
    ("key", "#173652", "#FFF1C7", False, "center"),
    ("num", "#173652", "#FFF1C7", False, "end"),
]:
    frame = 'fo:background-color="' + bg + '"' if bg else ""
    edge = 'fo:border-bottom="0.03cm solid #86B2AA"' if key == "t" else ""
    deco = 'style:text-underline-style="solid"' if key == "url" else ""
    conditional = (
        '<style:map style:condition="cell-content()=&quot;Fix&quot;" style:apply-style-name="Error"/>'
        if key == "status"
        else ""
    )
    styles.append(f'''<style:style style:family="table-cell" style:name="{key}">
    <style:table-cell-properties {frame} {edge} style:vertical-align="middle" fo:padding="0.052cm"/>
    <style:paragraph-properties fo:text-align="{align}"/>
    <style:text-properties style:font-name="Helvetica Neue" fo:font-size="{14 if key == "t" else 10}pt" fo:font-weight="{"bold" if bold else "normal"}" fo:color="{fg}" {deco}/>{conditional}</style:style>''')
for key, h in [
    ("blank", 0.28),
    ("title", 1.06),
    ("usual", 0.68),
    ("band", 0.83),
    ("head", 0.84),
]:
    styles.append(
        f'<style:style style:family="table-row" style:name="{key}"><style:table-row-properties style:row-height="{h}cm"/></style:style>'
    )


def formula(s):
    # Wrap Calc references individually. Formula strings have no A1-style data.
    def convert(m):
        return "[" + ":".join(x if "." in x else "." + x for x in m[0].split(":")) + "]"

    return "of:=" + re.sub(
        r"(?:(?:Chess|Match|Results)\.)?\$?[A-J]\$?[0-9]+(?::\$?[A-J]\$?[0-9]+)?",
        convert,
        s,
    )


def cell(v=None, kind="label", rule=""):
    attrs = 'table:style-name="' + kind + '"'
    if rule:
        attrs += ' table:content-validation-name="' + rule + '"'
    if v is None:
        return "<table:table-cell " + attrs + "/>"
    if isinstance(v, str) and v.startswith("="):
        return (
            "<table:table-cell "
            + attrs
            + " table:formula="
            + quoteattr(formula(v[1:]))
            + "/>"
        )
    if isinstance(v, tuple):
        body = (
            '<text:a xlink:type="simple" xlink:href="'
            + v[1]
            + '">'
            + escape(v[0])
            + "</text:a>"
        )
    else:
        body = escape(str(v))
    attrs += (
        (' office:value-type="float" office:value="' + str(v) + '"')
        if isinstance(v, (int, float))
        else ' office:value-type="string"'
    )
    return f"<table:table-cell {attrs}><text:p>{body}</text:p></table:table-cell>"


class Sheet:
    def __init__(self, name, widths, title):
        self.name = name
        self.n = len(widths)
        self.rows = []
        self.cols = ""
        for i, width in enumerate([0.42] + widths):
            key = name + str(i)
            styles.append(
                f'<style:style style:family="table-column" style:name="{key}"><style:table-column-properties style:column-width="{width}cm"/></style:style>'
            )
            self.cols += f'<table:table-column table:style-name="{key}"/>'
        self.row(ht="blank")
        self.row(cell(title, "t"), *([cell(None, "t")] * (self.n - 1)), ht="title")
        self.row(cell(name, "sub"))
        self.row(ht="blank")

    def row(self, *a, ht="usual", band=False):
        assert len(a) <= self.n
        self.rows.append(
            f'<table:table-row table:style-name="{ht}">'
            + cell(None, "x")
            + "".join(a)
            + "</table:table-row>"
        )

    def line(self, text, kind="tip"):
        self.row(cell(text, kind))

    def section(self, text):
        self.row(
            cell(text, "a"), *([cell(None, "a")] * (self.n - 1)), ht="band", band=True
        )

    def hdr(self, *labels):
        self.row(*(cell(v, "h") for v in labels), ht="head", band=True)

    def finish(self):
        return (
            '<table:table table:name="'
            + self.name
            + '" table:style-name="sheet">'
            + self.cols
            + "".join(self.rows)
            + "</table:table>"
        )


def result(sample):
    s = Sheet("Results", [1.5, 4.0, 2.4, 1.8, 1.7, 1.8, 2.0, 2.2], "Club scorebook")
    s.line(
        "Fictional practice event. Rehearse a correction on the Changes sheet."
        if sample
        else "Record a match, a chess event or both. See Start for instructions."
    )
    s.section("Backgammon match")
    s.hdr("Side", "Name", "Score", "Target", "Wins", "State", None, None)
    for side, k, ref in [("A", "C", "H"), ("B", "E", "I")]:
        s.row(
            cell(side, "sym"),
            cell(f'=IF(Match.{k}5="";"";Match.{k}5)'),
            cell(f'=IF(COUNT(Match.F9:F29)=0;"";Match.{ref}29)', "nr"),
            cell('=IF(Match.G5="";"";Match.G5)', "nr"),
            cell(
                f'=COUNTIFS(Match.B9:B29;"{side}";Match.J9:J29;"OK")',
                "nr",
            ),
            cell(
                f'=IF(OR(COUNTIF(Match.J9:J29;"Fix")>0;AND(Match.E9="Setup";COUNTA(Match.C5;Match.E5)>0));"Fix";IF(C{len(s.rows) + 1}="";"";IF(D{len(s.rows) + 1}="";"Ready";IF(D{len(s.rows) + 1}>=E{len(s.rows) + 1};"Won";IF(MAX(Match.H29;Match.I29)>=E{len(s.rows) + 1};"Lost";"Open")))))',
                "status",
            ),
        )
    s.row()
    s.section("Chess event in roster order")
    s.line("Enter names in column C below before recording rounds on Chess.")
    s.hdr("ID", "Name", "Played", "Won", "Draw", "Lost", "Bye", "Points")
    names = ["Mira", "Jon", "Ada", "Kai", "Noor"]
    for id in range(1, 9):
        j = 13 + id
        c = f"B{j}"

        def count(col, code):
            return f'COUNTIFS(Chess.{col}8:{col}39;{c};Chess.E8:E39;"{code}";Chess.H8:H39;"OK")'

        def score(v):
            return cell(f'=IF(C{j}="";"";{v})', "nr")

        s.row(
            cell(id, "sym"),
            cell(names[id - 1] if sample and id <= len(names) else None, "in"),
            score(f"SUM(E{j}:G{j})"),
            score(count("C", "W") + "+" + count("D", "B")),
            score(count("C", "D") + "+" + count("D", "D")),
            score(count("C", "B") + "+" + count("D", "W")),
            score(count("C", "BYE")),
            score(
                f"SUMIF(Chess.C8:C39;{c};Chess.F8:F39)+SUMIF(Chess.D8:D39;{c};Chess.G8:G39)"
            ),
        )
    s.row()
    s.row(
        cell("Fix", "a"),
        cell("Match rows"),
        cell('=COUNTIF(Match.J9:J29;"Fix")', "nr"),
        cell("Chess"),
        cell('=COUNTIF(Chess.H8:H39;"Fix")', "nr"),
        cell("Names"),
        cell('=COUNTIF(Chess.J8:J15;"Fix")', "nr"),
    )
    s.line("Only valid rows count. Check State and all Fix counts before posting.")
    s.line("A bye adds one point and no game. Ties stand. No ranking adjustment.")
    s.row()
    s.line("Checked by _________________________       Date ___________________")
    return s.finish()


def match(sample):
    s = Sheet(
        "Match",
        [1.55, 3.15, 1.6, 3.2, 1.55, 2.25, 1.45, 1.45, 1.55],
        "Backgammon match record",
    )
    s.row(
        cell("Side A"),
        cell("Mira" if sample else None, "in"),
        cell("Side B"),
        cell("Jon" if sample else None, "in"),
        cell("Target"),
        cell(5, "num", "target"),
    )
    s.line(
        "Use the last accepted cube. In a Crawford game enter 1. Enter each game in order."
    )
    s.line("Choose Single for a dropped double. Stop when one side reaches the target.")
    s.hdr("Side", "Result", "Cube", "Phase", "Points", "Game", "A", "B", "Check")
    data = [
        ("A", "Gammon", 2),
        ("B", "Single", 1),
        ("B", "Backgammon", 1),
        ("A", "Single", 1),
    ]
    for i in range(9, 30):
        a, b, d = data[i - 9] if sample and i - 9 < len(data) else (None, None, None)
        j = i - 1
        phase = (
            '"Normal"'
            if i == 9
            else f'IF(MAX(H{j};I{j})>=$G$5;"Closed";IF(COUNTIF($E$9:E{j};"Crawford")>0;"After";IF(MAX(H{j};I{j})=$G$5-1;"Crawford";"Normal")))'
        )
        legal = (
            f'AND(OR(B{i}="A";B{i}="B");OR(C{i}="Single";C{i}="Gammon";C{i}="Backgammon");COUNT(D{i})=1;OR('
            + ";".join(f"D{i}={v}" for v in [1, 2, 4, 8, 16, 32, 64])
            + f');OR(E{i}<>"Crawford";D{i}=1);E{i}<>"Closed";E{i}<>"Setup")'
        )
        if i > 9:
            legal = f'AND(J{j}="OK";{legal})'
            phase = f'IF(J{j}="OK";{phase};"")'
        setup = "AND(LEN(TRIM($C$5))>0;LEN(TRIM($E$5))>0;LOWER(TRIM($C$5))<>LOWER(TRIM($E$5));COUNT($G$5)=1;$G$5>=2;$G$5<=11;$G$5=INT(N($G$5)))"
        s.row(
            cell(a, "key", "side"),
            cell(b, "key", "kind"),
            cell(d, "num", "cube"),
            cell(f'=IF({setup};{phase};"Setup")', "sym"),
            cell(
                f'=IF(J{i}="OK";D{i}*IF(C{i}="Gammon";2;IF(C{i}="Backgammon";3;1));"")',
                "nr",
            ),
            cell(i - 8, "nr"),
            *(cell(f'=SUMIF($B$9:B{i};"{k}";$F$9:F{i})', "nr") for k in "AB"),
            cell(f'=IF(COUNTA(B{i}:D{i})=0;"";IF({legal};"OK";"Fix"))', "status"),
        )
    s.line(
        "Setup needs distinct names and a whole target from 2 to 11. Closed means stop."
    )
    s.line(
        (
            "Backgammon rules for scoring, the cube and Crawford",
            "https://boardgammon.com/backgammon/rules/",
        ),
        "url",
    )
    return s.finish()


def chess(sample):
    s = Sheet(
        "Chess",
        [1.95, 1.75, 1.75, 2.25, 2.05, 2.05, 1.8, 2.5, 1.65],
        "Chess rounds and byes",
    )
    s.line("Use IDs from Results. A player can appear only once in each round.")
    s.line("W and B name the winner. D means draw. For BYE leave the Black ID empty.")
    s.hdr(
        "Round",
        "White",
        "Black",
        "Result",
        "White pts",
        "Black pts",
        "Check",
        "Roster ID",
        "Name",
    )
    data = [
        (1, 1, 2, "W"),
        (1, 3, 4, "D"),
        (1, 5, None, "BYE"),
        (2, 2, 5, "B"),
        (2, 4, 1, "B"),
        (2, 3, None, "BYE"),
    ]
    for i in range(8, 40):
        a, b, c, d = (
            data[i - 8] if sample and i - 8 < len(data) else (None, None, None, None)
        )

        def unique(x):
            return f"COUNTIFS($B$8:$B$39;B{i};$C$8:$C$39;{x})+COUNTIFS($B$8:$B$39;B{i};$D$8:$D$39;{x})=1"

        def ident(x):
            return f'AND(COUNT({x})=1;COUNTIF($I$8:$I$15;{x})=1;COUNTIFS($I$8:$I$15;{x};$J$8:$J$15;"OK")=1;{unique(x)})'

        valid = f'AND(COUNT(B{i})=1;B{i}=INT(N(B{i}));B{i}>=1;B{i}<=8;{ident("C" + str(i))};IF(E{i}="BYE";ISBLANK(D{i});AND(OR(E{i}="W";E{i}="B";E{i}="D");{ident("D" + str(i))})))'
        r = i + 6
        name_match = (
            "AND("
            + ";".join(
                f"LOWER(TRIM(Results.C{r}))<>LOWER(TRIM(Results.C{k}))"
                for k in range(14, 22)
                if k != r
            )
            + ")"
        )
        names = f'IF(LEN(TRIM(Results.C{r}))=0;IF(Results.C{r}="";"";"Fix");IF(AND(TRIM(Results.C{r})=Results.C{r};{name_match});"OK";"Fix"))'
        s.row(
            cell(a, "key", "round"),
            cell(b, "key", "round"),
            cell(c, "key", "round"),
            cell(d, "key", "result"),
            cell(f'=IF(H{i}="OK";IF(E{i}="D";0.5;IF(E{i}="B";0;1));"")', "nr"),
            cell(
                f'=IF(OR(H{i}<>"OK";E{i}="BYE");"";IF(E{i}="D";0.5;IF(E{i}="W";0;1)))',
                "nr",
            ),
            cell(f'=IF(COUNTA(B{i}:E{i})=0;"";IF({valid};"OK";"Fix"))', "status"),
            cell(i - 7 if i < 16 else None, "nr"),
            cell("=" + names if i < 16 else None, "status"),
        )
    s.line(
        (
            "Chess Moment lesson on the difference between checkmate and stalemate",
            "https://boardgammon.com/chess/learn/check-mate-stalemate/",
        ),
        "url",
    )
    return s.finish()


def notes(sample):
    t = Sheet("Changes", [2.3, 2.4, 2.8, 2.8, 5, 2.6], "Correction history")
    t.line(
        "Record the previous value here, then change the original input. Use initials."
    )
    t.hdr("Date", "Cell", "Old entry", "New entry", "Reason", "Initials")
    for i in range(20):
        row = (
            ["Day 2", "Chess E9", "W", "D", "Both players agreed", "AB"]
            if i == 0 and sample
            else [None] * 6
        )
        t.row(*(cell(v, "in") for v in row))
    t.line("Use a short date or session marker. This log is manual and can be edited.")
    a = Sheet("Start", [17.5], "Start here")
    for item in [
        "#Set up the match",
        "Enter names in Match C5 and E5. Select a target of 2 to 11 points in G5.",
        "Enter each winner, result and accepted cube in B9 through D29. Do not skip a game.",
        "Single, gammon and backgammon pay one, two and three times the cube.",
        "The first game after a player reaches one short of the target forbids doubling.",
        "After that game, doubling returns. Use the actual score, including excess points.",
        "#Record a chess event",
        "Use short, distinct names in Results C14 through C21. Keep each ID with its player.",
        "Enter up to 32 rows in Chess B8 through E39. Rounds and IDs run from 1 to 8.",
        "For a win, enter W or B. For a draw, enter D. Each player then receives half a point.",
        "Enter a bye under White with the Black cell empty. BYE awards one point.",
        "Use a separate row for each bye. Each player gets at most one result per round.",
        "#Rehearse a correction",
        "In the example, change Match D10 to 2. Crawford forbids a double in game two.",
        "All later games stop scoring. Enter 1 again. Results should return to 5 and 4.",
        "Change Chess C9 to 1. Both round-one appearances of player 1 should show Fix.",
        "Restore 3 in C9. Five players now share six points from four games and two byes.",
        "#Before printing",
        "Check State and the Fix counts on Results. Record corrections in Changes.",
        "Print only Results. Keep a separate copy for each event. Avoid full personal details.",
        "No tie-breaks, pairings, match equity, forfeits or official rating calculation.",
        "The sample players and results are fictional. Use the blank template for new events.",
    ]:
        if item.startswith("#"):
            a.section(item[1:])
        else:
            a.line(item)
    return t.finish() + a.finish()


def rules():
    rules = {
        "target": list(range(2, 12)),
        "side": ["A", "B"],
        "kind": ["Single", "Gammon", "Backgammon"],
        "cube": [1, 2, 4, 8, 16, 32, 64],
        "result": ["W", "B", "D", "BYE"],
        "round": list(range(1, 9)),
    }
    r = "<table:content-validations>"
    for name, options in rules.items():
        vals = ";".join('"' + str(x) + '"' for x in options)
        cond = "of:cell-content-is-in-list(" + vals + ")"
        r += f'<table:content-validation table:name="{name}" table:display-list="unsorted" table:allow-empty-cell="true" table:condition={quoteattr(cond)}><table:error-message table:display="true" table:message-type="stop"><text:p>Choose a listed value or clear the cell.</text:p></table:error-message></table:content-validation>'
    return r + "</table:content-validations>"


def settings():
    def item(name, typ, val):
        return f'<config:config-item config:name="{name}" config:type="{typ}">{val}</config:config-item>'

    tables = ""
    for title, height in [
        ("Results", 0),
        ("Match", 8),
        ("Chess", 7),
        ("Changes", 6),
        ("Start", 0),
    ]:
        tables += f'<config:config-item-map-entry config:name="{title}">' + item(
            "ShowGrid", "boolean", "false"
        )
        if height:
            tables += (
                item("VerticalSplitMode", "short", 2)
                + item("VerticalSplitPosition", "int", height)
                + item("PositionBottom", "int", height)
                + item("ActiveSplitRange", "short", 2)
            )
        tables += "</config:config-item-map-entry>"
    return f"""<office:document-settings {ns} xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"><office:settings>
    <config:config-item-set config:name="ooo:view-settings"><config:config-item-map-indexed config:name="Views"><config:config-item-map-entry>
    {item("ViewId", "string", "view1")}{item("ActiveTable", "string", "Results")}{item("ShowGrid", "boolean", "false")}
    <config:config-item-map-named config:name="Tables">{tables}</config:config-item-map-named>
    </config:config-item-map-entry></config:config-item-map-indexed></config:config-item-set></office:settings></office:document-settings>"""


def build(sample=False, target=None):
    typ = "application/vnd.oasis.opendocument.spreadsheet" + (
        "" if sample else "-template"
    )
    path = target or BASE / ("example.ods" if sample else "club-scorebook.ots")
    n = len(styles)
    sheets = result(sample) + match(sample) + chess(sample) + notes(sample)
    contents = f"<office:document-content {ns}>{faces}<office:automatic-styles>{''.join(styles)}</office:automatic-styles><office:body><office:spreadsheet>{rules()}{sheets}</office:spreadsheet></office:body></office:document-content>"
    del styles[n:]
    manifest = f'''<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:media-type="{typ}" manifest:version="1.3"/>'''
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as z:
        z.writestr("mimetype", typ, compress_type=ZIP_STORED)
        for name, body in [
            ("content.xml", contents),
            ("styles.xml", docstyles),
            ("settings.xml", settings()),
        ]:
            z.writestr(name, '<?xml version="1.0" encoding="UTF-8"?>' + body)
            manifest += f'<manifest:file-entry manifest:full-path="{name}" manifest:media-type="text/xml"/>'
        z.writestr("META-INF/manifest.xml", manifest + "</manifest:manifest>")
    return path


if __name__ == "__main__":
    build()
    build(True)
