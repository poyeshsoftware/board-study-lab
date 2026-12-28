import csv
import tempfile
import unittest
from collections import Counter
from itertools import combinations, permutations
from pathlib import Path

import league as l


class SeasonTests(unittest.TestCase):
    def test_pair_index(self):
        self.assertEqual(
            {l.triangular(*p) for p in combinations(range(l.N), 2)}, set(range(276))
        )
        for pair in ((3, 2), (0, 0), (-1, 3), (0, 24)):
            with self.assertRaises(ValueError):
                l.triangular(*pair)

    def test_probabilities(self):
        self.assertAlmostEqual(l.chance(1400, 1000), 10 / 11)
        self.assertEqual(l.chance(1000, 1000), 0.5)
        for k in range(1000, 1480, 20):
            self.assertAlmostEqual(l.chance(1100, k) + l.chance(k, 1100), 1)

    def test_ties_and_inversions(self):
        for scores, expected in (
            ([0, 1, 2], 1),
            ([0, 0, 0], 0.5),
            ([0, 1, 1], 2.5 / 3),
            ([2, 1, 0], 0),
        ):
            self.assertEqual(l.agreement([1, 2, 3], scores, [0, 1, 2]), expected)
        self.assertIsNone(l.agreement([1], [0], [0]))

    def test_bye_and_tiebreak(self):
        byes = [0, 0, 1, 1, 0]
        self.assertEqual(
            l.pairing(
                [2, 1, 4, 0, 3], [1, 3, 2, 4, 0], [0, 2, 2, 1, 0], byes, "neighbors"
            ),
            [(0, 4), (2, 3)],
        )
        self.assertEqual(byes, [0, 1, 1, 1, 0])
        self.assertEqual(l.pairing([1], [1, 0], [1200, 1200], byes, "lottery"), [])
        self.assertEqual(byes[1], 2)

    def test_conditional_pairings(self):
        # Fix the bye, enumerate independent pairing priorities. The four others
        # can form three distinct matchings with equal frequencies.
        draws = Counter()
        for order in permutations(range(5)):
            pairs = l.pairing(
                order, [0, 1, 2, 3, 4], [1200] * 5, [0, 0, 0, 1, 1], "lottery"
            )
            self.assertNotIn(0, {i for p in pairs for i in p})
            draws[tuple(sorted(pairs))] += 1
        self.assertEqual(list(draws.values()), [40, 40, 40])

    def test_profiles_share_randomness(self):
        base, uneven, random_exit, selective = [
            l.make_season(55, p, 5) for p in l.PROFILES
        ]
        self.assertEqual(
            {selective.skill[i] for i in selective.exits}, set(range(1000, 1120, 20))
        )
        for other in (uneven, random_exit, selective):
            self.assertEqual(base.skill, other.skill)
            self.assertEqual(base.casual, other.casual)
            for ref, w in zip(base.weeks, other.weeks):
                self.assertEqual(len(ref.priority), 24)
                self.assertEqual(ref.draws, w.draws)
        for other in (random_exit, selective):
            self.assertEqual(len(other.exits), 6)
            self.assertEqual(uneven.weeks[:2], other.weeks[:2])
            for w in other.weeks[2:]:
                self.assertFalse(other.exits.intersection(w.priority))

    def test_matching_exposure_and_balance(self):
        for seed in range(1, 9):
            for profile in l.PROFILES:
                season = l.make_season(seed, profile)
                visits = Counter(
                    (week, i)
                    for week, w in enumerate(season.weeks, 1)
                    for i in w.priority
                )
                compared = {}
                for method in l.POLICIES:
                    metrics, games, ratings, byes = l.play(season, method)
                    self.assertAlmostEqual(sum(ratings), 1200 * l.N)
                    self.assertEqual(len(visits), 2 * len(games) + sum(byes))
                    seats = Counter(
                        (g.week, i) for g in games for i in (g.left, g.right)
                    )
                    self.assertTrue(seats <= visits)
                    self.assertEqual(
                        metrics["eligible"],
                        sum(n >= 6 for n in Counter(i for week, i in seats).values()),
                    )
                    compared[method] = (
                        seats,
                        byes,
                        {(g.week, g.left, g.right): g.left_win for g in games},
                    )
                (sa, ba, ga), (sb, bb, gb) = compared.values()
                self.assertEqual((sa, ba), (sb, bb))
                for key in ga.keys() & gb.keys():
                    self.assertEqual(ga[key], gb[key])

    def test_empty_eligibility(self):
        for row in l.experiment(1, 2, 24):
            self.assertEqual(row[-1], "")
            if row[1] == "eligible_agreement":
                self.assertEqual(row[2:], [0, "", "", "", ""])

    def test_fixture(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            l.fixture(directory, 24, 24)
            for name in ("attendance", "games", "roster"):
                f = directory / (name + ".csv")
                with f.open() as stream:
                    rows = list(csv.DictReader(stream))
                with (Path(__file__).parent / "examples" / f.name).open() as stream:
                    prior = list(csv.DictReader(stream))
                self.assertEqual(len(prior), len(rows))
                for a, b in zip(prior, rows, strict=True):
                    for key in a:
                        if key in (
                            "rating",
                            "left_before",
                            "right_before",
                            "left_expected",
                        ):
                            self.assertAlmostEqual(
                                float(a[key]), float(b[key]), places=7
                            )
                        else:
                            self.assertEqual(a[key], b[key])

    def test_parameters(self):
        for k in (0, float("nan"), -1, 101):
            with self.assertRaises(ValueError):
                l.play(l.make_season(1, "all"), "neighbors", k)
        with self.assertRaises(ValueError):
            l.make_season(1, "oops")
        with self.assertRaises(ValueError):
            l.pairing([], [], [], [], "oops")
