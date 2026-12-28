"""Recalculate the scorebook with LibreOffice. Original files are read only."""

from pathlib import Path
import tempfile
import subprocess
from zipfile import ZipFile, ZIP_STORED
from xml.dom import minidom
from shutil import which
import re

HERE = Path(__file__).parent
sample = HERE / "example.ods"
template = HERE / "club-scorebook.ots"


def slots(doc):
    for sheet in doc.getElementsByTagName("table:table"):
        name = sheet.getAttribute("table:name")
        row = 1
        for line in sheet.getElementsByTagName("table:table-row"):
            col = 0
            for el in line.getElementsByTagName("table:table-cell"):
                if col < 10:
                    yield name + "!" + chr(65 + col) + str(row), el
                col += int(el.getAttribute("table:number-columns-repeated") or 1)
            row += int(line.getAttribute("table:number-rows-repeated") or 1)


def variant(path, changes):
    with ZipFile(sample) as src, ZipFile(path, "w") as dst:
        xml = minidom.parseString(src.read("content.xml"))
        cells = dict(slots(xml))
        for key, v in changes.items():
            el = cells[key]
            assert not el.hasAttribute("table:formula"), key
            t = xml.createElement("table:table-cell")
            if v is not None:
                numeric = isinstance(v, (float, int))
                t.setAttribute("office:value-type", "float" if numeric else "string")
                if numeric:
                    t.setAttribute("office:value", str(v))
                para = xml.createElement("text:p")
                para.appendChild(xml.createTextNode(str(v)))
                t.appendChild(para)
            el.parentNode.replaceChild(t, el)
        for f in src.namelist():
            dst.writestr(
                f,
                xml.toxml(encoding="UTF-8") if f == "content.xml" else src.read(f),
                compress_type=ZIP_STORED,
            )


def inspect(path):
    doc = minidom.parse(str(path))
    found = {}
    for addr, cell in slots(doc):
        text = " ".join(
            n.data
            for p in cell.getElementsByTagName("text:p")
            for n in p.childNodes
            if n.nodeType == n.TEXT_NODE
        )
        assert not re.search(
            "Err:|#(?:NAME|DIV|NUM|N/A|REF|VALUE|NULL|SPILL|CALC)", text
        ), (addr, text)
        if cell.hasAttribute("office:value"):
            found[addr] = float(cell.getAttribute("office:value"))
        else:
            found[addr] = text
    return found


cases = {
    "example": (
        {},
        {
            "Results!D8": 5,
            "Results!D9": 4,
            "Results!I14": 2,
            "Results!I15": 0,
            "Results!I16": 1.5,
            "Results!I17": 0.5,
            "Results!I18": 2,
            "Results!D18": 1,
            "Results!H18": 1,
            "Match!E10": "Crawford",
            "Match!E11": "After",
            "Match!E13": "Closed",
            "Results!G8": "Won",
            "Results!G9": "Lost",
        },
    ),
    "club-scorebook": (
        {},
        {"Results!D8": "", "Results!G8": "", "Results!I14": "", "Match!E9": "Setup"},
    ),
    "double": (
        {"Match!D10": 2},
        {
            "Match!J10": "Fix",
            "Match!J12": "Fix",
            "Results!D8": 4,
            "Results!D9": 0,
            "Results!G8": "Fix",
        },
    ),
    "restore": (
        {"Match!D10": 1, "Chess!C9": 3},
        {"Results!D8": 5, "Results!D9": 4, "Results!G8": "Won", "Results!I16": 1.5},
    ),
    "illegal": ({"Match!D9": 3}, {"Match!J9": "Fix", "Results!D8": ""}),
    "empty": (
        {"Match!B9": None, "Match!C9": None, "Match!D9": None},
        {"Match!J10": "Fix", "Results!D8": ""},
    ),
    "zero": ({"Match!G5": 0}, {"Match!E9": "Setup", "Results!G8": "Fix"}),
    "target": ({"Match!G5": None}, {"Match!E9": "Setup", "Results!G9": "Fix"}),
    "long": ({"Match!G5": 11}, {"Match!E10": "Normal", "Results!G8": "Open"}),
    "win": (
        {"Match!C9": "Backgammon"},
        {"Match!F9": 6, "Match!J10": "Fix", "Results!D8": 6, "Results!G8": "Fix"},
    ),
    "late": (
        {"Match!D11": 2},
        {"Match!E11": "After", "Match!F11": 6, "Match!J12": "Fix"},
    ),
    "twice": (
        {"Chess!C9": 1},
        {"Chess!H8": "Fix", "Chess!H9": "Fix", "Results!I14": 1, "Results!I16": 1},
    ),
    "same": ({"Chess!D8": 1}, {"Chess!H8": "Fix"}),
    "bye": (
        {"Chess!D10": 2},
        {"Chess!H10": "Fix", "Chess!H8": "Fix", "Results!H18": 0},
    ),
    "orphan": (
        {"Results!C15": None},
        {"Chess!H8": "Fix", "Chess!H11": "Fix", "Results!I15": ""},
    ),
    "names": (
        {"Results!C15": "mira"},
        {"Chess!J8": "Fix", "Chess!J9": "Fix", "Results!H23": 2},
    ),
    "same_match_name": (
        {"Match!C5": "jon"},
        {"Match!E9": "Setup", "Results!G8": "Fix", "Match!J9": "Fix"},
    ),
    "text_cube": ({"Match!D9": "2"}, {"Match!J9": "Fix", "Results!D8": ""}),
    "max_capacity": (
        {
            "Match!G5": 11,
            **{
                f"Match!{col}{r}": val
                for r in range(9, 30)
                for col, val in zip("BCD", ("A" if r % 2 == 1 else "B", "Single", 1))
            },
        },
        {
            "Match!E28": "Crawford",
            "Match!E29": "After",
            "Results!D8": 11,
            "Results!D9": 10,
            "Results!G8": "Won",
        },
    ),
    "unknown": (
        {"Chess!B8": 8.5, "Chess!E9": "X", "Chess!C10": 8},
        {"Chess!H8": "Fix", "Chess!H9": "Fix", "Chess!H10": "Fix"},
    ),
    "last": (
        {"Chess!B39": 8, "Chess!C39": 1, "Chess!D39": 5, "Chess!E39": "D"},
        {"Chess!H39": "OK", "Results!I14": 2.5, "Results!I18": 2.5},
    ),
}


def main():
    calc = which("soffice") or "/Applications/LibreOffice.app/Contents/MacOS/soffice"
    with tempfile.TemporaryDirectory() as d:
        temp = Path(d)
        books = [sample, template]
        for name, (edits, _) in cases.items():
            if edits:
                path = temp / (name + ".ods")
                variant(path, edits)
                books.append(path)
        subprocess.run(
            [
                calc,
                "-env:UserInstallation=" + (temp / "profile").as_uri(),
                "--headless",
                "--convert-to",
                "fods",
                "--outdir",
                str(temp),
                *[str(p) for p in books],
            ],
            check=True,
            stdout=subprocess.PIPE,
        )
        errors = []
        for name, (_, expected) in cases.items():
            actual = inspect(temp / (name + ".fods"))
            for loc, value in expected.items():
                default = None if value else ""
                if actual.get(loc, default) != value:
                    errors.append((name, loc, value, actual.get(loc)))
        assert not errors, errors
        print(
            f"Verified {len(books)} Calc files with {sum(len(e) for _, e in cases.values())} expectations"
        )


if __name__ == "__main__":
    main()
