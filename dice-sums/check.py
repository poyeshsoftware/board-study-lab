"""Validate the supplied CSV with Python 3, using only the standard library."""
import csv
from fractions import Fraction
from itertools import product
from pathlib import Path


def check():
    with Path(__file__).with_name("rolls.csv").open(newline="", encoding="utf-8") as f:
        reader = csv.reader(f)
        header = next(reader)
        data = [list(map(int, row)) for row in reader]
    if len(data) != 36 or {(a, b) for a, b, *_ in data} != set(product(range(1, 7), repeat=2)):
        raise ValueError("Expected one of each ordered pair")
    for a, b, *scores in data:
        offered = a + b if a != b else 4*a
        if scores != [a+b, offered, max(a, b) == 6, b == 6-a, offered >= 12, a == b]:
            raise ValueError(f"Incorrect scores on {a}, {b}")
    for label, series in zip(header[2:], list(zip(*data))[2:]):
        print(label, sum(series), Fraction(sum(series), 36))


if __name__ == "__main__":
    check()
