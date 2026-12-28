"""Audit the bundled BehaviorSpace table and compare within-seed changes."""

import argparse
import csv
from itertools import product
from pathlib import Path
from statistics import mean

KEYS = ["club-size", "cooldown", "trial-seed"]
METRICS = ["matches", "repeats", "total-idle", "longest-spell"]
SIZES = (4, 20)
DELAYS = (0, 5)
SEEDS = range(1, 31)
EXPECTED = set(product(SIZES, DELAYS, SEEDS))


def read_table(stream):
    """Read NetLogo's Table output. Reject partial runs and ambiguous weights."""
    rows = csv.reader(stream, strict=True)
    header = next((r for r in rows if r and r[0] == "[run number]"), None)
    if not header:
        raise ValueError("Choose the Table output from BehaviorSpace")
    needed = set(
        KEYS
        + METRICS
        + [
            "[step]",
            "reconciled?",
            "median-start",
            "open-minutes",
            "still-waiting",
            "never-seated",
        ]
    )
    if len(set(header)) != len(header) or not needed.issubset(header):
        raise ValueError("Unexpected columns. Use the club-night experiment")
    result = {}
    for fields in rows:
        if not fields:
            continue
        try:
            row = dict(zip(header, fields, strict=True))
            key = tuple(int(row[c]) for c in KEYS)
            if key not in EXPECTED or key in result:
                raise ValueError(f"Unexpected or repeated scenario {key}")
            if row["reconciled?"] != "true" or int(row["[step]"]) != 90:
                raise ValueError("Unreconciled or unfinished run")
            n = key[0]
            m, rep, idle, longest = (int(row[c]) for c in METRICS)
            median = float(row["median-start"])
            unseated, queue, unfinished = (
                int(row[c]) for c in ("never-seated", "still-waiting", "open-minutes")
            )
            if not (
                0 <= rep < m <= n * 23 // 2
                and 0 <= unseated <= queue <= n
                and 0 <= unfinished <= idle <= 90 * n
                and unfinished <= queue * longest
                and 0 <= median <= longest <= min(idle, 90)
            ):
                raise ValueError("Inconsistent seat or time counts")
            result[key] = dict(zip(METRICS, (m, rep, idle, longest)))
        except ValueError as exc:
            raise ValueError(f"Row {rows.line_num} - {exc}") from exc
    if missing := EXPECTED - result.keys():
        raise ValueError(f"Missing {len(missing)} runs, including {min(missing)}")
    return result


def compare(runs):
    yield "size,metric,mean_0,mean_5,mean_change,lower,same,higher"
    for n, metric in product(SIZES, METRICS):
        before, after = ([runs[n, d, s][metric] for s in SEEDS] for d in DELAYS)
        delta = [y - x for x, y in zip(before, after)]
        yield (
            f"{n},{metric},{mean(before):.2f},{mean(after):.2f},{mean(delta):.2f},"
            f"{sum(x < 0 for x in delta)},{delta.count(0)},{sum(x > 0 for x in delta)}"
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("table", type=Path, help="club-night BehaviorSpace Table CSV")
    args = parser.parse_args()
    try:
        with args.table.open(encoding="utf-8-sig", newline="") as stream:
            print(*compare(read_table(stream)), sep="\n")
    except (OSError, ValueError, csv.Error) as err:
        parser.error(str(err))
