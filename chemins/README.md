# Quatre positions pour huit chemins

Deux pions se trouvent en 8 et en 12. On lance un 1 et un 2. Combien de coups différents peut-on jouer ? Quatre ou huit, selon ce que l’on décide de garder.

Le modèle ci-dessous est volontairement réduit. Les pions, indiscernables, vont des grandes cases vers les petites. Ils peuvent se superposer. Les cases fermées sont fixes. On ignore les prises, la barre et la sortie. Un déplacement doit donc finir entre 1 et 24. Ces choix permettent d’isoler le problème de dénombrement. Le programme ne peut pas arbitrer une partie.

## Avant le code, une prédiction

Avec les deux dés sur le premier pion, on atteint (5, 12). Deux suites y mènent. Le pion part de 8 et passe par 7 ou par 6. Les deux suites restent différentes même après tri des déplacements. La première contient le déplacement de 7 à 5. La seconde ne le contient pas. Trier la liste des déplacements ne suffit donc pas pour reconnaître l’arrivée commune.

En déplaçant une fois chacun des pions, on atteint (7, 10) ou (6, 11). Avec les deux dés sur le second pion, on atteint (8, 9). Les quatre arrivées ont deux témoins chacune.

## Le choix de la clé

On code une position par un tuple trié. Ainsi, (12, 5) et (5, 12) donnent la même clé. Un ensemble ferait disparaître un pion de (8, 8). Le tuple préserve les répétitions. La valeur du dictionnaire est une liste de chemins, chaque chemin étant un tuple de déplacements.

Pour produire les coups, essayer un dé distinct et une case de départ distincte à chaque étape. Deux pions sur la même case offrent exactement le même déplacement. Retirer un seul exemplaire du dé et du pion, puis donner la main à l’appel récursif. Comme la longueur de la liste de dés décroît, le calcul se termine en quatre étapes au plus.

## Pourquoi attendre la fin pour décider ?

On doit jouer le plus de dés possible. Quand un seul dé peut être joué et que l’on a le choix entre les deux, il faut garder le plus fort. Si seul le petit est jouable, il reste obligatoire. Un double fournit quatre déplacements. Le programme explore donc les suites jusqu’au blocage, compare leurs longueurs, puis applique la règle du dé fort. C’est seulement après ce tri que les arrivées sont regroupées.

Si aucun déplacement n’est possible, il y a une position, identique au départ, avec un chemin vide. Ce cas distingue une passe d’une erreur de calcul.

## Expérience à refaire

Téléchargez [le programme complet](https://github.com/poyeshsoftware/board-study-lab/blob/main/chemins/chemins.py). Depuis son dossier, lancez `python3 chemins.py` avec Python 3.10 ou plus récent. La première ligne associe (1, 2), 8 suites et 4 positions. Chaque ligne suivante donne la position, le nombre de suites et un témoin. Aucune bibliothèque externe n’est nécessaire.

Le double 1 produit 16 suites et 5 positions. Les effectifs successifs sont 1, 4, 6, 4 et 1. Pour atteindre (6, 10), on choisit deux des quatre instants où déplacer le pion parti de 8. Les deux autres déplacements concernent le pion parti de 12. Il y a six choix.

Fermez maintenant la case 5 et ne gardez qu’un pion en 8. Avec 1 et 2, le déplacement de 8 à 7 est localement possible, mais condamne le 2. Après 8 vers 6, le 1 est aussi bloqué. Comme les deux chemins ont longueur un, seul le déplacement de 8 vers 6 reste. Fermez plutôt 6 et 7. Le résultat doit contenir exactement une passe.

## À vous de jouer

Que renvoie `tours((8,), 1, 2, (6,))` ? On serait tenté d’écarter le 2, puisque la case 6 est fermée. Pourtant, en allant d’abord de 8 à 7, le 2 devient jouable jusqu’à 5. Le résultat est `{(5,): [((8, 7), (7, 5))]}`. Une destination interdite pour le premier déplacement ne condamne pas ce dé pour tout le tour.

Pour aller plus loin, comparez deux appels. On part de 8 avec un seul pion et l’on joue le 1 en premier. Avec le jet 1 et 2, il reste un 2. Avec le jet 1 et 3, il reste un 3. Le pion est en 7 dans les deux cas, mais les suites possibles diffèrent. Si vous réutilisez des calculs d’un appel à l’autre, prenez comme clé la position, les dés restants et les cases fermées, sous forme de tuples triés. Mémorisez seulement les suites possibles à partir de cette étape. Il faudra encore raccorder chaque suite à chacun des chemins ayant conduit à cette étape.

Poyesh Software développe Boardgammon. Les [règles du backgammon](https://boardgammon.com/fr/backgammon/rules/) situent l’exemple dans le jeu complet. Texte CC BY 4.0 et code MIT, préparés avec l’aide d’une IA.
