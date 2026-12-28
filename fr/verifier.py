"""Independent check of the short-route exercise with pure Python."""

from fractions import Fraction


def routes(n, a, b):
    if a == b:
        return [set(range(a, n, a))] if n % a == 0 and 1 <= n // a <= 4 else []
    if n in (a, b):
        return [set()]
    if n == a + b:
        return [{a}, {b}]
    return []


def grille(n, fermes):
    result = []
    for a in range(1, 7):
        row = []
        for b in range(1, 7):
            via = routes(n, a, b)
            row.append(int(any(path.isdisjoint(fermes) for path in via)))
        result.append(row)
    return result


if __name__ == "__main__":
    for n, pts in [(5, {2}), (6, set()), (6, {3}), (12, {6})]:
        rows = grille(n, pts)
        count = sum(map(sum, rows))
        print(n, sorted(pts), count, Fraction(count, 36))
        for row in rows:
            print(*row)
    assert sum(map(sum, grille(6, {3}))) == 16
    assert sum(map(sum, grille(6, {2, 4}))) == 14
