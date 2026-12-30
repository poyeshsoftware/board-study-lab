# Sortie exacte ou dé trop grand ?

Pour deux personnes, sans compte et sans matériel de jeu. Le [fichier HTML](https://poyeshsoftware.github.io/board-study-lab/dernier-de/) s’ouvre hors ligne une fois enregistré. Imprimez la première page pour les joueurs et gardez le corrigé. Les nombres restent lisibles en noir et blanc. Pour suivre l’exercice sans image, lisez la liste des cases occupées sous chaque position.

## Préparation

Sur une bande de papier, dessinez six cases, de 6 à 1. Ajoutez une marge à droite pour les pions sortis. Posez deux jetons en 6 et en 4. Le joueur annonce la valeur du dé, le point de départ et la destination. Le partenaire note les trois nombres et refuse un déplacement qui va trop loin si un autre pion blanc occupe une case supérieure. Remettez les pions en place après chaque essai.

Ici, tous les pions blancs encore en jeu se trouvent dans le jan intérieur. Les Noirs sont absents de ces six cases et de la barre. On peut imaginer leurs quinze pions en 19. Il n’y a donc aucune frappe dans les positions de l’exercice. La position de départ est une situation pédagogique de course. On ne compare pas les probabilités de gain.

## Deux questions à poser

- Si un pion reste en 6, pourquoi le 5 peut-il sortir un pion de 5, mais pas de 4 ? La première sortie utilise exactement la valeur du dé. Dans le second cas, la case 5 est vide et il reste un pion plus éloigné.
- Un seul ordre des dés permet de sortir un pion dans la première position. Tous les coups qui commencent par le 2 y parviennent-ils ? Non. Le 2 doit déplacer le pion de 6 à 4. Le jouer de 4 à 2 laisse celui de 6 sur place.

Le [rappel de Boardgammon](https://boardgammon.com/fr/backgammon/rules/#overview) décrit la condition préalable à la sortie. Pour le détail du dé supérieur, voir « La sortie des pions » dans les [règles de la Fédération française de backgammon](https://www.ffbg.fr/backgammon/regles-du-jeu).

## Vérification

Téléchargez [verifier.py](verifier.py) et lancez **python3 verifier.py**. Aucun paquet supplémentaire. Le script énumère les suites complètes pour 5 et 2 dans les deux exercices. Chaque triplet indique le dé, la case de départ et la case d’arrivée. La valeur 0 désigne une sortie. Deux pions sur la même case sont interchangeables. Le premier exercice donne trois suites pour deux positions finales. Le second permet notamment la sortie exacte du 5 suivie du déplacement de 6 à 4. Le script ne traite ni les doubles, ni les points fermés, ni les tours qui obligent à perdre un dé.

Poyesh Software édite Boardgammon. Une IA a aidé à préparer et à relire l’activité. Texte original sous [CC BY 4.0](../CREDITS.md). Code sous [licence MIT](../LICENSE). Vous pouvez adapter le matériel en indiquant la source et les changements.
