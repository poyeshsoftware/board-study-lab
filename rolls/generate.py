"""Enumerate single-checker routes and verify every roll. Python 3.9+ standard library."""
from csv import writer
from itertools import product, combinations, accumulate
from pathlib import Path
from math import comb

OUT = Path(__file__).resolve().parent
ROLLS = tuple(product(range(1, 7), repeat=2))


def routes(d, a, b):
    """Stop moving this checker when it reaches the target."""
    orders = [(a,) * 4] if a == b else [(a, b), (b, a)]
    paths = []
    for order in orders:
        stops = tuple(accumulate(order, initial=0))
        if d in stops:
            paths.append(stops[:stops.index(d) + 1])
    return paths


def independent(d, blocked, a, b):
    """Check reachability without constructing paths."""
    if a == b:
        return (d % a == 0 and d <= 4*a and
                all(x not in blocked for x in range(a, d, a)))
    return a == d or b == d or (a+b == d and not (a in blocked and b in blocked))


def encode(paths):
    return " | ".join(">".join(map(str, path)) for path in paths)


def generate():
    checked = {}
    row_count = 0
    with (OUT / "layouts.csv").open("w", newline="", encoding="utf-8") as file1, \
         (OUT / "rolls.csv").open("w", newline="", encoding="utf-8") as file2:
        groups, detail = writer(file1), writer(file2)
        groups.writerow(["layout_id", "distance", "closed_points", "closed_count",
                         "direct_rolls", "multistep_rolls", "blocked_rolls",
                         "out_of_reach_rolls", "successful_rolls", "all_rolls"])
        detail.writerow(["layout_id", "die_a", "die_b", "result", "candidate_routes", "open_routes"])
        for d in range(1, 13):
            options = {(a, b): routes(d, a, b) for a, b in ROLLS}
            for size in range(min(7, d-1)+1):
                for closed in combinations(range(1, d), size):
                    label = f"d{d:02d}-m{sum(1 << (x-1) for x in closed):04d}"
                    counts = dict.fromkeys(["direct", "multistep", "blocked", "out_of_reach"], 0)
                    passed = {}
                    for a, b in ROLLS:
                        possible = options[a, b]
                        active = [p for p in possible if set(closed).isdisjoint(p)]
                        if bool(active) != independent(d, closed, a, b):
                            raise ValueError((label, a, b))
                        if active:
                            status = "direct" if min(map(len, active)) == 2 else "multistep"
                        else:
                            status = "blocked" if possible else "out_of_reach"
                        counts[status] += 1
                        passed[a, b] = status
                        detail.writerow([label, a, b, status, encode(possible), encode(active)])
                        row_count += 1
                    assert all(passed[a, b] == passed[b, a] for a, b in ROLLS)
                    assert sum(counts.values()) == 36
                    total = counts["direct"] + counts["multistep"]
                    assert counts["direct"] == (11 if d <= 6 else 0)
                    assert all(total <= checked[d, closed[:i] + closed[i+1:]] for i in range(size))
                    checked[d, closed] = total
                    groups.writerow([label, d, " ".join(map(str, closed)), size,
                                     *counts.values(), total, 36])
    assert len(checked) == sum(comb(d-1, n) for d in range(1, 13) for n in range(min(7, d-1)+1)) == 3796
    assert row_count == 36 * len(checked)
    assert [checked[d, ()] for d in range(1, 13)] == [11,12,14,15,15,17,6,6,5,3,2,3]
    assert [checked[6, c] for c in [(), (2,), (2,4)]] == [17,16,14]
    print(f"{len(checked):,} layouts and {row_count:,} ordered rolls verified.")


if __name__ == "__main__":
    generate()
