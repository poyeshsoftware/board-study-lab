# Deux dés, deux chemins et une seule case à cocher

Avec un dé rouge et un dé blanc, on obtient 2 et 4. Pour avancer de six cases, on peut passer par la case 2 puis atteindre la case 6. On peut aussi passer par la case 4. Combien de succès doit-on compter dans un calcul de probabilité ?

Un seul. On a observé un seul lancer. Inverser les déplacements ne change pas la couleur des dés. Si l’on confond les chemins et les lancers, on se trompe avant même d’écrire la première boucle.

## Un exercice assez petit pour se passer du hasard

On part de zéro. On choisit une cible et quelques cases interdites. On peut jouer les dés dans l’ordre qui nous arrange. Un double autorise jusqu’à quatre pas de même longueur. On s’arrête dès que l’on atteint exactement la cible. Une case interdite peut être survolée. Elle ne peut pas servir de point d’appui.

Cette règle simplifie volontairement le [déplacement au backgammon](https://boardgammon.com/backgammon/rules/). Les autres pions et l’obligation d’utiliser un maximum de dés disparaissent. On peut donc vérifier le résultat à la main.

Avec six faces par dé, il suffit d’une grille de 36 cases. Sur un système GNU/Linux disposant de Python 3, le petit programme suivant utilise uniquement la bibliothèque standard.

```python
from fractions import Fraction
from itertools import product

def chemins(n, a, b):
    if a == b:
        if n % a == 0 and 1 <= n // a <= 4:
            return [set(range(a, n, a))]
        return []
    if n in (a, b):
        return [set()]
    if n == a + b:
        return [{a}, {b}]
    return []

def compter(n, fermees):
    return sum(
        any(route.isdisjoint(fermees) for route in chemins(n, a, b))
        for a, b in product(range(1, 7), repeat=2)
    )

for cible, obstacles in [(5, {2}), (6, set()), (6, {3}), (12, {6})]:
    k = compter(cible, obstacles)
    print(cible, k, Fraction(k, 36))
```

Un détail mérite une pause. La liste vide signifie qu’aucun trajet n’existe. Une liste contenant un ensemble vide indique au contraire que la cible est accessible directement. Dans ce dernier cas, aucune case intermédiaire ne peut gêner le trajet. Cette différence est facile à perdre si l’on remplace le test par une simple conversion booléenne de chaque ensemble.

## Les quatre expériences

On obtient successivement 15, 17, 16 et 1. Pour la cible 5, interdire la case 2 ne supprime aucun lancer gagnant. Avec 2 et 3, il reste le passage par 3. Avec un double 1 il faudrait cinq déplacements, ce qui dépassait déjà le maximum autorisé.

Pour la cible 6, la fermeture de 3 élimine le double 3. Le double 2 reste valable grâce aux appuis 2 et 4. Fermez maintenant ces deux cases à la place de 3. Le double 2 tombe, ainsi que les deux lancers ordonnés 2–4 et 4–2. Il reste 14 succès sur 36.

La cible 12 fournit un bon test de régression. Fermer 6 interdit le double 6 et le double 3. Le double 4 survit car les appuis sont 4 et 8. Il n’existe aucune autre paire de dés distincts de somme 12.

## Vérifier par une autre méthode

Le [générateur de la fiche pédagogique](https://github.com/poyeshsoftware/board-study-lab/blob/main/rolls/generate.py) construit les sommes cumulées des déplacements dans les deux ordres, puis examine les cases traversées. Le programme ci-dessus raisonne directement sur les diviseurs de la cible et les sommes possibles. Les deux approches sont assez différentes pour fournir une comparaison intéressante.

Pour répéter le contrôle hors ligne, téléchargez le dépôt complet et ouvrez un terminal à la racine de celui-ci. Le premier script affiche les grilles, le second vérifie le fichier CSV situé dans le répertoire voisin.

```sh
cd fr
python3 verifier.py
python3 comparer.py ../rolls/layouts.csv
```

Le second script vérifie les totaux de 3 796 configurations. Un désaccord indique la distance et les obstacles en cause. L’échantillon publié ne contient pas toutes les configurations possibles. Un total exact ne prouve pas non plus que chaque case de la grille a été classée correctement. Deux erreurs en sens opposé pourraient s’annuler.

Le [cahier interactif](https://poyeshsoftware.github.io/board-study-lab/rolls/) permet de regarder le détail d’un lancer, puis d’imprimer une grille vierge. Pour aller plus loin, le [jeu d’essai sur les tours complets](https://github.com/poyeshsoftware/board-study-lab/tree/main/turns) réintroduit un deuxième pion et les contraintes de priorité. La différence entre un chemin dégagé et un coup légal devient alors mesurable.

*Atelier libre de Poyesh Software, qui développe Boardgammon. Le texte et les programmes ont été produits avec l’aide d’une IA. Les calculs sont déterministes et reproductibles. Code MIT, support pédagogique CC BY 4.0.*
