"""Reproducible, paired club seasons with no external data or dependencies."""

import argparse
import csv
import math
import random
from collections import Counter
from dataclasses import dataclass
from itertools import combinations
from pathlib import Path
from statistics import mean, stdev

N = 24
PROFILES = ("all", "uneven", "withdraw", "selective")
POLICIES = ("lottery", "neighbors")
METRICS = ("agreement", "eligible_agreement", "eligible", "opponents", "short_schedule")


@dataclass(frozen=True)
class Round:
    priority: tuple[int, ...]
    bye_order: tuple[int, ...]
    # One potential result per unordered pair, always viewed from the lower ID.
    draws: tuple[float, ...]


@dataclass(frozen=True)
class Design:
    skill: tuple[int, ...]
    casual: frozenset[int]
    exits: frozenset[int]
    weeks: tuple[Round, ...]


@dataclass(frozen=True)
class Game:
    week: int
    left: int
    right: int
    left_win: int
    left_before: float
    right_before: float
    left_expected: float


def make_season(seed, profile, weeks=24):
    """Shuffle skill independently of attendance group. Fix a common random tape."""
    if profile not in PROFILES or weeks < 2:
        raise ValueError("Unknown attendance profile or too few weeks")
    rng = random.Random(seed)
    strength = [1000 + 20 * i for i in range(N)]
    rng.shuffle(strength)
    order = list(range(N))
    rng.shuffle(order)
    casual = frozenset(order[: N // 2])
    rng.shuffle(order)
    exits = frozenset()
    if profile == "withdraw":
        exits = frozenset(order[: N // 4])
    if profile == "selective":
        exits = frozenset(sorted(order, key=strength.__getitem__)[: N // 4])
    calendar = []
    for week in range(weeks):
        # All profiles consume exactly the same random variables for a given seed.
        priority = list(range(N))
        rng.shuffle(priority)
        bye_order = list(range(N))
        rng.shuffle(bye_order)
        visits = [rng.random() for _ in range(N)]
        present = tuple(
            i
            for i in priority
            if (profile == "all" or visits[i] < (0.4 if i in casual else 0.95))
            and (week < weeks // 2 or i not in exits)
        )
        calendar.append(
            Round(
                present,
                tuple(bye_order),
                tuple(rng.random() for _ in range(N * (N - 1) // 2)),
            )
        )
    return Design(tuple(strength), casual, exits, tuple(calendar))


def chance(a, b):
    """Decisive game. A 400-point gap gives the favorite 10/11."""
    return 1 / (1 + 10 ** ((b - a) / 400))


def pairing(priority, bye_order, ratings, byes, policy):
    """Resolve fewest-bye ties using a separate permutation."""
    pool = list(priority)
    if policy not in POLICIES:
        raise ValueError("Unknown pairing method")
    if len(pool) % 2:
        bye = min(pool, key=lambda a: (byes[a], bye_order.index(a)))
        byes[bye] += 1
        pool.remove(bye)
    if policy == "neighbors":
        pool.sort(key=lambda i: ratings[i])
    return [tuple(sorted(pair)) for pair in zip(pool[::2], pool[1::2])]


def triangular(a, b):
    if not 0 <= a < b < N:
        raise ValueError("Expected distinct, ordered player IDs")
    return b * (b - 1) // 2 + a


def agreement(skill, ratings, ids):
    """Score one per correctly ordered pair, half per tie. None if no comparison."""
    if len(ids) < 2:
        return None

    def credit(i, j):
        sign = (ratings[i] - ratings[j]) * (skill[i] - skill[j])
        return 0.5 if sign == 0 else float(sign > 0)

    return mean(credit(i, j) for i, j in combinations(ids, 2))


def play(design, policy, k=24):
    if not math.isfinite(k) or not 1 <= k <= 100:
        raise ValueError("Use a K value from 1 to 100")
    byes = [0] * N
    rating = [1200.0] * N
    games = []
    counts = Counter()
    seen = [set() for _ in range(N)]
    for week, rnd in enumerate(design.weeks, 1):
        for a, b in pairing(rnd.priority, rnd.bye_order, rating, byes, policy):
            outcome = int(
                rnd.draws[triangular(a, b)] < chance(design.skill[a], design.skill[b])
            )
            expected = chance(rating[a], rating[b])
            games.append(Game(week, a, b, outcome, rating[a], rating[b], expected))
            step = k * (outcome - expected)
            rating[a] += step
            rating[b] -= step
            counts.update([a, b])
            seen[a].add(b)
            seen[b].add(a)
    eligible = [i for i in range(N) if counts[i] >= 6]
    metrics = {
        "agreement": agreement(design.skill, rating, range(N)),
        "eligible_agreement": agreement(design.skill, rating, eligible),
        "eligible": len(eligible),
        "opponents": mean(map(len, seen)),
        "short_schedule": sum(counts[i] < 3 for i in range(N)),
    }
    return metrics, games, rating, byes


def experiment(seeds, weeks, k, raw=None):
    for profile in PROFILES:
        changes = {metric: [] for metric in METRICS}
        for seed in range(1, seeds + 1):
            design = make_season(seed, profile, weeks)
            first, second = [play(design, method, k)[0] for method in POLICIES]
            if raw is not None:
                for method, values in zip(POLICIES, (first, second), strict=True):
                    raw.writerow([profile, seed, method, *[values[m] for m in METRICS]])
            for metric in METRICS:
                a, b = first[metric], second[metric]
                if a is not None and b is not None:
                    changes[metric].append((a, b))
        for metric, pairs in changes.items():
            n = len(pairs)
            if not n:
                yield [profile, metric, 0, "", "", "", ""]
                continue
            left, right = zip(*pairs, strict=True)
            diff = [b - a for a, b in pairs]
            yield [
                profile,
                metric,
                n,
                round(mean(left), 6),
                round(mean(right), 6),
                round(mean(diff), 6),
                round(stdev(diff) / math.sqrt(n), 6) if n > 1 else "",
            ]


def fixture(directory, weeks, k):
    design = make_season(1, "withdraw", weeks)
    with (directory / "roster.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(
            [
                "policy",
                "player",
                "skill",
                "casual",
                "withdraws",
                "visits",
                "byes",
                "games",
                "rating",
            ]
        )
        for method in POLICIES:
            _, _, ratings, byes = play(design, method, k)
            for i in range(N):
                visits = sum(i in rnd.priority for rnd in design.weeks)
                writer.writerow(
                    [
                        method,
                        i,
                        design.skill[i],
                        int(i in design.casual),
                        int(i in design.exits),
                        visits,
                        byes[i],
                        visits - byes[i],
                        ratings[i],
                    ]
                )
    with (directory / "attendance.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(
            [
                "week",
                "priority",
                "bye_priority",
                "player",
                "skill",
                "casual",
                "withdraws",
            ]
        )
        for week, rnd in enumerate(design.weeks, 1):
            for rank, i in enumerate(rnd.priority, 1):
                writer.writerow(
                    [
                        week,
                        rank,
                        rnd.bye_order.index(i) + 1,
                        i,
                        design.skill[i],
                        int(i in design.casual),
                        int(i in design.exits),
                    ]
                )
    with (directory / "games.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["policy", *Game.__annotations__])
        for method in POLICIES:
            for g in play(design, method, k)[1]:
                writer.writerow([method, *vars(g).values()])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="New output directory")
    parser.add_argument("--seeds", type=int, default=200)
    parser.add_argument("--weeks", type=int, default=24)
    parser.add_argument("--k", type=int, default=24)
    args = parser.parse_args()
    if (
        not 1 <= args.seeds <= 10000
        or not 2 <= args.weeks <= 100
        or not 1 <= args.k <= 100
    ):
        parser.error("Use 1–10000 seeds, 2–100 weeks and K between 1 and 100")
    if args.directory.exists():
        parser.error("Choose an unused directory")
    args.directory.mkdir(parents=True)
    (args.directory / "settings.txt").write_text(
        f"seeds=1..{args.seeds}\nweeks={args.weeks}\nk={args.k}\n", encoding="utf-8"
    )
    with (
        (args.directory / "results.csv").open("w", encoding="utf-8", newline="") as f,
        (args.directory / "seasons.csv").open(
            "w", encoding="utf-8", newline=""
        ) as detail,
    ):
        raw = csv.writer(detail, lineterminator="\n")
        raw.writerow(["profile", "seed", "policy", *METRICS])
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(
            ["profile", "metric", "paired_seasons", *POLICIES, "delta", "mcse"]
        )
        for row in experiment(args.seeds, args.weeks, args.k, raw):
            writer.writerow(row)
    fixture(args.directory, args.weeks, args.k)


if __name__ == "__main__":
    main()
