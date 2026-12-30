"""Run with python -m unittest -v in this folder. Standard library only."""
import asyncio
import itertools
import unittest

from last_checker import _plays, audit, Tools


def reference(at, left, closed):
    # Independently search all playable next dice. A leaf has no legal next move.
    leaves = set()
    for die in set(left):
        if not at or at - die in closed:
            continue
        rest = left.copy()
        rest.remove(die)
        dest = at - die if die < at else 0
        for tail in reference(dest, rest, closed):
            leaves.add(((die, dest),) + tail)
    if not leaves:
        return {()}
    def rank(line):
        return (len(line), sum(d for d, _ in line))
    best = max(map(rank, leaves))
    return {line for line in leaves if rank(line) == best}


class Check(unittest.TestCase):
    def test_examples(self):
        for walls, count in [([4], 15), ([4, 5], 13)]:
            text = asyncio.run(Tools().last_checker_hit_audit(7, 2, walls))
            self.assertIn(f"Possible hits {count}/36", text)
            self.assertEqual(len(text.splitlines()), 43)
        self.assertIn("2,3  forced  7 -2-> 5 -3-> 2*", audit(7, 2, [4]))
        self.assertIn("2,3  miss  pass", audit(7, 2, [4, 5]))
        self.assertIn("2,5  optional", audit(7, 2, [4]))
        self.assertIn("2,5  forced", audit(7, 2, [4, 5]))
        self.assertNotIn("pass | pass", audit(7, 2, [4, 5]))
        self.assertIn("Possible hits 0/36", audit(24, 1, []))

    def test_use_both_before_higher(self):
        self.assertEqual(_plays(3, [], 2, 5), [[(2, 1), (5, 0)]])
        self.assertEqual(_plays(3, [], 6, 3), [[(6, 0)]])
        self.assertEqual(_plays(5, [3], 1, 1), [[(1, 4)]])

    def test_bad_positions(self):
        for row in [(1, 2, []), (7, 2, None), (7, 2, [0]), (7, 2, [2]),
                    (7, 2, [7]), (7, 2, [4, 4]), (25, 2, []), (7, 0, []),
                    (7, True, []), (7, 2, [4.0]), (7, 2, [False]),
                    (7, 2, list(range(8, 16))), ("7", 2, []), (7, 2, [25])]:
            self.assertTrue(audit(*row).startswith("Insufficient information"))

    def test_legal_traces(self):
        for start in range(2, 25):
            for mask in range(1 << min(6, start - 2)):
                walls = {start - j - 1 for j in range(6) if mask & (1 << j)}
                for a, b in itertools.product(range(1, 7), repeat=2):
                    dice = [a, b] if a != b else [a] * 4
                    expected = reference(start, dice, walls)
                    actual = _plays(start, walls, a, b)
                    self.assertEqual(len(actual), len(set(map(tuple, actual))))
                    self.assertEqual(expected, set(map(tuple, actual)), (start, walls, a, b))


if __name__ == "__main__":
    unittest.main()
