import unittest
from io import StringIO
from pathlib import Path

from summarize import compare, read_table


class TestBatch(unittest.TestCase):
    def setUp(self):
        self.lines = Path(__file__).with_name("reference.csv").read_text().splitlines()

    def parse(self):
        return read_table(StringIO("\n".join(self.lines)))

    def test_examples(self):
        d = self.parse()
        self.assertEqual(len(d), 120)
        self.assertEqual(
            d[4, 5, 17],
            dict(matches=21, repeats=1, **{"total-idle": 65, "longest-spell": 5}),
        )
        self.assertEqual(d[20, 5, 11]["matches"], 89)
        self.assertIn("20,matches,92.03,87.93,-4.10,24,2,4", list(compare(d)))

    def test_order(self):
        original = list(compare(self.parse()))
        self.lines[7:] = self.lines[:6:-1]
        self.assertEqual(original, list(compare(self.parse())))

    def test_missing(self):
        self.lines.pop()
        with self.assertRaisesRegex(ValueError, "Missing"):
            self.parse()

    def test_duplicate(self):
        self.lines.append(self.lines[7])
        with self.assertRaisesRegex(ValueError, "repeated"):
            self.parse()

    def test_unreconciled(self):
        self.lines[8] = self.lines[8].replace("true", "false")
        with self.assertRaisesRegex(ValueError, "Unreconciled"):
            self.parse()

    def test_clock(self):
        self.lines[7] = self.lines[7].replace('"90"', '"89"')
        with self.assertRaisesRegex(ValueError, "unfinished"):
            self.parse()

    def test_invalid_times(self):
        header = self.lines[6].split(",")
        values = self.lines[7].split(",")
        values[header.index('"total-idle"')] = '"-1"'
        self.lines[7] = ",".join(values)
        with self.assertRaisesRegex(ValueError, "Inconsistent"):
            self.parse()

    def test_wrong_format(self):
        self.lines = self.lines[7:]
        with self.assertRaisesRegex(ValueError, "Table"):
            self.parse()
