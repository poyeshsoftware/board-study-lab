"""A reproducible, original enumeration of two-checker hit decisions."""

import csv, random
from itertools import product
from collections import Counter
from pathlib import Path


def landings(state, closed, die):
    for point in sorted(set(state)):
        target = point - die
        if target in closed:
            continue
        if target <= 0 and (max(state) > 6 or (target < 0 and point < max(state))):
            continue
        rest = list(state)
        rest.remove(point)
        if target > 0:
            rest.append(target)
        yield tuple(sorted(rest)), (point, die, max(0, target))


def turns(state, closed, dice):
    # A branch stops only when no remaining die can be used.
    found = False
    for d in sorted(set(dice)):
        remaining = list(dice)
        remaining.remove(d)
        for after, step in landings(state, closed, d):
            found = True
            for suffix in turns(after, closed, remaining):
                yield (step,) + suffix
    if not found:
        yield ()


def possible(state, closed, t, a, b):
    # Is there any clear prefix along ONE checker path?
    for p in state:
        if a == b:
            for j in range(1, 5):
                if p - j * a in closed:
                    break
                if p - j * a == t:
                    return True
        elif p - t in (a, b) or (
            p - t == a + b and (p - a not in closed or p - b not in closed)
        ):
            return True
    return False


def solve(state, closed, t, a, b):
    seq = list(turns(state, closed, [a] * 4 if a == b else [a, b]))
    hits = lambda s: any(last == t for src, d, last in s)
    length = max(map(len, seq))
    longest = [s for s in seq if len(s) == length]
    strict = longest
    if length == 1 and a != b and any(s[0][1] == max(a, b) for s in longest):
        strict = [s for s in longest if s[0][1] == max(a, b)]
    relaxed = possible(state, closed, t, a, b)
    legal = any(map(hits, strict))
    assert not legal or relaxed
    assert relaxed == any(map(hits, seq))
    reason = (
        "allowed"
        if legal
        else "unreachable"
        if not relaxed
        else "higher"
        if any(map(hits, longest))
        else "maximum"
    )
    show = lambda s: " ".join(f"{p}-{d}>{q}" for p, d, q in s) or "pass"
    witness = next((show(s) for s in strict if hits(s)), show(strict[0]))
    excluded = (
        next((show(s) for s in seq if hits(s)), "") if relaxed and not legal else ""
    )
    return int(relaxed), int(legal), length, len(strict), reason, witness, excluded


def verify(state, closed, t, a, b):
    # Independent labeled-checker traversal. Play each fixed die order, skipping
    # a die only when forced. This repeats some paths and is used only for existence.
    orders = [(a, b), (b, a)] if a != b else [(a,) * 4]
    candidates = []
    for dice in orders:
        playing = {(state[0], state[1], 0, 0, False)}
        for die in dice:
            later = set()
            for left, right, n, total, hit in playing:
                moved = False
                for i, (p, other) in enumerate([(left, right), (right, left)]):
                    if not p:
                        continue
                    q = max(0, p - die)
                    if q in closed or (
                        q == 0 and (p > 6 or other > 6 or (die > p and other > p))
                    ):
                        continue
                    moved = True
                    f = (q, other) if i == 0 else (other, q)
                    later.add((*f, n + 1, total + die, hit or q == t))
                if not moved:
                    later.add((left, right, n, total, hit))
            playing = later
        candidates.extend((n, tot, h) for l, r, n, tot, h in playing)
    n, _, hit = max(candidates)
    return int(hit), n


def positions():
    # Draw without replacement at the position level. Sorting fixes all iteration.
    rng = random.Random(74192)
    seen = set()
    while len(seen) < 1200:
        t = rng.randint(1, 16)
        p = rng.randint(t + 1, min(t + 12, 24))
        q = rng.choice([z for z in range(1, 25) if z not in (p, t)])
        closed = tuple(
            sorted(rng.sample([z for z in range(1, 25) if z not in (p, q, t)], 7))
        )
        item = (tuple(sorted((p, q))), closed, t)
        if item not in seen:
            seen.add(item)
            yield item


def main():
    stats = Counter()
    first = {}
    with (
        Path("turns.csv").open("w", newline="") as f,
        Path("summary.csv").open("w", newline="") as g,
    ):
        w = csv.writer(f)
        summary = csv.writer(g)
        base = ["layout", "white_low", "white_high", "closed", "blot"]
        w.writerow(
            base
            + [
                "die_a",
                "die_b",
                "relaxed",
                "legal",
                "dice_used",
                "maximal_sequences",
                "reason",
                "witness",
                "excluded",
            ]
        )
        summary.writerow(
            base + ["relaxed_rolls", "legal_rolls", "higher_losses", "maximum_losses"]
        )
        for i, (state, closed, t) in enumerate(positions(), 1):
            layout = [i, *state, " ".join(map(str, closed)), t]
            counts = Counter()
            for a, b in product(range(1, 7), repeat=2):
                info = solve(state, closed, t, a, b)
                assert info[1:3] == verify(state, closed, t, a, b)
                row = layout + [a, b, *info]
                w.writerow(row)
                counts[info[4]] += 1
                first.setdefault(info[4], row)
            stats.update(counts)
            summary.writerow(
                layout
                + [
                    36 - counts["unreachable"],
                    counts["allowed"],
                    counts["higher"],
                    counts["maximum"],
                ]
            )
    print(stats)
    print(first.get("higher"), first.get("maximum"))


if __name__ == "__main__":
    main()
