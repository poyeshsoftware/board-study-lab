"""Deux pions blancs, aucun obstacle. Pas de doubles dans cet exercice."""
from itertools import permutations

def suites(depart):
    def avance(pions,des,parcours):
        if not des:
            yield parcours,tuple(sorted(pions,reverse=True))
            return
        de=des[0]
        for origine in sorted(set(pions),reverse=True):
            arrivee=origine-de
            if arrivee<0 and origine!=max(pions):
                continue
            reste=list(pions)
            reste.remove(origine)
            if arrivee>0:
                reste.append(arrivee)
            yield from avance(reste,des[1:],parcours+((de,origine,max(arrivee,0)),))
    return {tour for ordre in permutations([5,2]) for tour in avance(depart,ordre,())}

if __name__=='__main__':
    attendu={
        (((5,6,1),(2,4,2)),(2,1)),
        (((2,6,4),(5,4,0)),(4,)),
        (((2,4,2),(5,6,1)),(2,1)),
    }
    assert suites((6,4))==attendu
    assert (((5,5,0),(2,6,4)),(4,)) in suites((6,5))
    for debut in [(6,4),(6,5)]:
        for etapes,fin in sorted(suites(debut)):
            print(debut,etapes,fin)
