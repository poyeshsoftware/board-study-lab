# Un pion, deux chemins

Imprimez la première page ou ouvrez le fichier HTML dans un navigateur. Les deux jeux de données sont embarqués. Aucune donnée de joueur, aucun compte, aucun service en ligne.

## Convention

Les numéros sont ceux de Blanc. La première position a quatorze blancs sortis et douze noirs sortis. Dans la seconde, dix noirs sont sortis. Chaque NN désigne exactement deux noirs. Le point 2 a un seul noir, donc Blanc le frappe en y arrivant. On cherche la possibilité de cette frappe au cours du tour.

## Vérification indépendante

Dans le CSV, un indique au moins un jeu avec frappe, zéro indique qu’il n’en existe aucun. Les parcours vont jusqu’au dernier déplacement permis, y compris la sortie du pion. Additionnez les colonnes C et D pour retrouver 15 et 13. Seuls les lancers (2,3) et (3,2) changent.

1. Essayez les deux ordres d’un lancer ordinaire ou quatre pas de même valeur pour un double.
2. Arrêtez la séquence si le point est fermé ou si le pion est sorti. Comme Blanc n’a qu’un pion, une sortie avec excédent est permise dès qu’il entre dans son jan.
3. Ne gardez que les séquences jouant le maximum de dés. Si un seul peut être joué, gardez la valeur la plus forte parmi celles jouables.
4. Si la case 2 apparaît sur un trajet conservé, marquez le lancer une fois. Vérifiez la symétrie autour de la diagonale. Le contrôle 5 et 5 doit réussir même si le second 5 fait sortir le pion.

Cette méthode est spécialisée à un dernier pion, sans blanc sur la barre. Elle ne permet pas de choisir le meilleur coup. Activité originale de Poyesh Software avec assistance d’IA, sous la licence MIT du dépôt.
