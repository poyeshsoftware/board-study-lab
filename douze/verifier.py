"""Comparer ensembles et effectifs. Utilisation : python3 verifier.py 12"""
from fractions import Fraction
from itertools import product
import sys

univers = set(product(range(1, 7), repeat=2))


def pas(a, b):
    return sum([a, b]) if a != b else sum([a] * 4)


def comparer(cible):
    somme = {(a,b) for a,b in univers if a + b == cible}
    offerts = {(a,b) for a,b in univers if pas(a,b) == cible}
    return somme, offerts


def bilan():
    assert len(univers) == 36
    for n in range(2, 25):
        a,b = comparer(n)
        assert len(a) == max(0, 6 - abs(7 - n))
        assert len(b) == len(a) - int(n % 2 == 0 and n <= 12) + int(n % 4 == 0)
        assert len(a | b) == len(a) + len(b) - len(a & b)
    assert comparer(12) == ({(6,6)}, {(3,3)})
    assert len(comparer(4)[0] & comparer(4)[1]) == 2
    assert Fraction(sum(pas(*p) for p in univers),36) == Fraction(49,6)


if __name__ == "__main__":
    bilan()
    try:
        n = int(sys.argv[1]) if len(sys.argv) > 1 else 12
        if n not in range(2, 25):
            raise ValueError()
    except ValueError:
        sys.exit("Indiquez un entier de 2 à 24.")
    s, p = comparer(n)
    for nom, cas in [("Somme",s),("Pas",p),("En commun",s&p),("Au moins une règle",s|p)]:
        print(nom, sorted(cas), "probabilité", Fraction(len(cas), len(univers)))
