# Deux façons de faire douze avec deux dés

Matériel pour un travail en binôme sur les événements et les probabilités. Niveau conseillé en France, fin de collège ou début de lycée selon les notions déjà étudiées. La dernière partie sur l’espérance est facultative. Ce scénario n’a pas été expérimenté en classe.

## En vingt-cinq minutes

1. **Prédire, trois minutes.** Un élève prend le dé rouge, l’autre le blanc. Quel lancer donne une somme de 12 ? Le même lancer offre-t-il 12 pas lorsque les doubles se jouent quatre fois ?
2. **Dessiner, cinq minutes.** Sur papier, tracez deux tableaux de six lignes et six colonnes. Numérotez les lignes avec le dé rouge et les colonnes avec le blanc. Complétez la diagonale puis la première ligne. Pourquoi les autres cases hors diagonale sont-elles les mêmes dans les deux tableaux ?
3. **Vérifier, huit minutes.** Ouvrez douze.xlsx. Ne modifiez que C5. Relevez les coordonnées des cases marquées pour 12, 4, puis 7. Les effectifs apparaissent en K9 et K10, le nombre de cas communs en K11 et celui de l’union en K14. Masquez le bloc J à K si vous souhaitez chercher d’abord sur papier. Les formules se recalculent sans macro ni service externe.
4. **Programmer, six minutes.** Dans un dossier contenant verifier.py, exécutez « python3 verifier.py 4 ». Les deux listes sont triées. La première indique les couples dont la somme vaut 4, la seconde ceux qui offrent 4 pas. Les deux lignes suivantes donnent leur intersection et leur union. Chaque programme se suffit à lui-même. Une installation standard de Python 3 suffit pour cette étape.
5. **Expliquer, trois minutes.** Donnez un exemple de deux événements de même probabilité qui ne peuvent pas se produire ensemble. Donnez ensuite un exemple où les événements coïncident et un autre où ils ont seulement une partie en commun.

## Corrigé et discussion

Pour 12, le double 6 donne la somme demandée et le double 3 donne les pas demandés. Il y a un cas sur 36 pour chaque événement. Aucun couple n’appartient aux deux. Pour 4, les couples (1,3) et (3,1) satisfont aux deux règles. Le double 2 ne convient que pour la somme, le double 1 que pour les pas. Au total, quatre couples sur 36 réussissent avec au moins une des règles. Pour 7, les six couples sont les mêmes. Pour 2, seul le double 1 donne la somme voulue. Aucun lancer n’offre deux pas. Pour 24, seul le double 6 offre les 24 pas.

Le calcul suppose deux dés équilibrés et indépendants à un tour ordinaire. Le premier jet d’une partie de backgammon est particulier. Les doubles y sont exclus. Un pion bloqué pourrait empêcher de jouer tout ou partie du jet. On additionne les valeurs des déplacements proposés par les dés, sans reconstituer une partie. Un pas correspond à une unité de cette somme.

## Prolongement facultatif sur l’espérance

Dans le classeur, comparez les moyennes en K17 et K18, puis expliquez leur écart en K19. La somme habituelle a pour moyenne 7, car la moyenne de chaque dé vaut 3,5. Les 30 lancers sans double ne changent rien à cette somme. Pour les doubles, le supplément vaut successivement 2, 4, 6, 8, 10 et 12. Leur total vaut 42. Réparti sur les 36 couples de même probabilité, ce supplément ajoute en moyenne 42/36, soit 7/6. L’espérance du nombre de pas offerts vaut donc 7 + 7/6 = 49/6, soit environ 8,167. La cellule K19 affiche une valeur arrondie, mais le calcul conserve les décimales.

## Adapter la séance

Sur un ordinateur sans tableur, conservez index.html dans un dossier et ouvrez-le localement. Les liens de téléchargement fonctionnent si les deux fichiers restent dans le même dossier. Le tableau interactif énumère les couples, donne leurs coordonnées en texte et offre une impression sans les commandes. Une version papier sans matériel numérique est possible avec deux grilles vierges et le corrigé ci-dessus.

Pour vérifier l’algorithme, remplacez provisoirement la règle des doubles dans une copie du script par trois déplacements. Une assertion doit échouer. Demandez quelles cases changent et écrivez des tests adaptés à cette variante avant de recalculer la moyenne. N’utilisez pas le mode Python optimisé pour cet exercice, car il désactive les assertions.

Règle de référence en français chez la Fédération française de backgammon dans les sections sur les doubles et le début de partie. Le classeur contient ce lien. Poyesh Software propose le code sous [licence MIT](../LICENSE). Le texte pédagogique et les tableaux originaux sont sous [licence CC BY 4.0](../CREDITS.md). L’IA a participé à la conception, à la rédaction et aux vérifications.
