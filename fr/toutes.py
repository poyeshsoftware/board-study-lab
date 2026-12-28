"""Contrôle exhaustif des grilles. Bibliothèque standard de Python 3.9+."""

from itertools import product
from verifier import grille, routes


def marche(n, fermes, a, b):
    """Simuler les déplacements, même si le but peut être atteint en un pas."""
    ordres = [(a,) * 4] if a == b else [(a, b), (b, a)]
    for ordre in ordres:
        position = 0
        for de in ordre:
            position += de
            if position in fermes or position > n:
                break
            if position == n:
                return True
    return False


def bilan(n, fermes):
    """Retourner les lancers gagnants et le nombre total de chemins."""
    succes = set()
    chemins = 0
    tableau = grille(n, fermes)
    for a, b in product(range(1, 7), repeat=2):
        observe = tableau[a - 1][b - 1]
        simule = marche(n, fermes, a, b)
        if observe != simule or observe != tableau[b - 1][a - 1]:
            raise ValueError((n, fermes, a, b, observe, simule))
        if observe:
            succes.add((a, b))
        chemins += sum(p.isdisjoint(fermes) for p in routes(n, a, b))
    return succes, chemins


def verifier():
    for fermes, attendu in [(set(), (17, 21)), ({2}, (16, 18)),
                              ({3}, (16, 20)), ({2, 4}, (14, 16))]:
        succes, chemins = bilan(6, fermes)
        if (len(succes), chemins) != attendu:
            raise ValueError((fermes, succes, chemins))
        print("Cases interdites", sorted(fermes), len(succes), "lancers,", chemins, "chemins")
    deux, _ = bilan(6, {2})
    trois, _ = bilan(6, {3})
    if deux - trois != {(3, 3)} or trois - deux != {(2, 2)}:
        raise ValueError("Échec du contre-exemple")
    print("Différence symétrique", sorted(deux ^ trois))
    total = 0
    for n in range(1, 13):
        for masque in range(1 << (n - 1)):
            fermes = {x for x in range(1, n) if masque & (1 << (x - 1))}
            bilan(n, fermes)
            total += 1
    if total != 4095:
        raise ValueError(total)
    print(total, "configurations,", total * 36, "lancers contrôlés")


if __name__ == "__main__":
    verifier()
