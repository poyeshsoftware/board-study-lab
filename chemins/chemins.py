from collections import defaultdict

def tours(depart, a, b, fermees=()):
    if any(type(d) is not int or d not in range(1, 7) for d in (a, b)):
        raise ValueError("Un dé doit être compris entre 1 et 6.")
    depart = tuple(sorted(depart))
    bloquees = set(fermees)
    if not depart or any(type(p) is not int or not 1 <= p <= 24
                         for p in (*depart, *bloquees)):
        raise ValueError("Il faut des cases numérotées de 1 à 24.")
    if bloquees.intersection(depart):
        raise ValueError("Un pion occupe une case fermée.")
    des = (a,) * 4 if a == b else (a, b)

    def suites(position, restants, chemin):
        suite = False
        for de in sorted(set(restants)):
            suite_des = list(restants)
            suite_des.remove(de)
            for x in sorted(set(position)):
                y = x - de
                if y < 1 or y in bloquees:
                    continue
                suite = True
                p = list(position)
                p.remove(x)
                p.append(y)
                yield from suites(tuple(sorted(p)), suite_des,
                                  chemin + ((x, y),))
        if not suite:
            yield position, chemin

    fins = list(suites(depart, des, ()))
    maximum = max(len(c) for _, c in fins)
    gardes = [(p, c) for p, c in fins if len(c) == maximum]
    if maximum == 1 and a != b:
        valeur = max(c[0][0] - c[0][1] for _, c in gardes)
        gardes = [(p, c) for p, c in gardes if c[0][0] - c[0][1] == valeur]
    groupes = defaultdict(list)
    for position, chemin in gardes:
        groupes[position].append(chemin)
    return dict(groupes)

if __name__ == "__main__":
    for des in ((1, 2), (1, 1)):
        g = tours((8, 12), *des)
        print(des, sum(map(len, g.values())), len(g))
        for p in sorted(g):
            print(p, len(g[p]), g[p][0])
    assert len(tours((8, 12), 1, 2)[(5, 12)]) == 2
    assert tours((8,), 1, 2, (5,)) == {(6,): [((8, 6),)]}
    assert tours((8,), 1, 2, (6, 7)) == {(8,): [()]}
    assert tours((8, 8), 1, 2) == tours((8, 8), 2, 1)
