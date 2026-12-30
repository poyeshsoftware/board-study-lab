# Mesurer le nombre de clubs d’échecs

Cette édition historique du recensement sportif est destinée aux associations, aux journalistes et aux cours de statistique. [Explorer le graphique](https://poyeshsoftware.github.io/board-study-lab/clubs-2023/).

## Reproduire sur une copie de travail

Récupérez ce dossier entier. Python 3.9 ou une version ultérieure suffit. Le script régénère le CSV et le bloc de données de la page, en conservant la mise en page. Gardez une copie avant d’expérimenter.

    python3 build_clubs.py

Pour travailler hors ligne, conservez aussi le [CSV original de l’INJEP](https://www.data.gouv.fr/datasets/donnees-geocodees-issues-du-recensement-des-licences-et-clubs-aupres-des-federations-sportives-agreees-par-le-ministere-charge-des-sports), clubs 2023, publication du 29 décembre 2025. N’ouvrez pas le fichier dans un tableur avant de vérifier son empreinte.

    python3 build_clubs.py /chemin/vers/clubs-data-2023.csv

Vérifiez que la sortie indique 822, 898 et 887. Le programme contrôle l’empreinte puis agrège les lignes de la fédération 220 par statut géographique, région et département. Les libellés absents restent absents. Aucune personne ni adresse individuelle ne figure dans la sortie.

## Lire les dénominateurs

| Périmètre | Lignes | Clubs | Avec licence annuelle |
|---|---:|---:|---:|
| Dans le champ du géocodage | 816 | 889 | 879 |
| En dehors | 5 | 8 | 7 |
| Sans répartition | 1 | 1 | 1 |
| Total | 822 | 898 | 887 |

Pour vérifier l’écart de 76 entre lignes et clubs, posez la question suivante en classe. Que perdrait-on en remplaçant chaque ligne par un unique club ? Une ligne de Bordeaux représente cinq clubs, donc quatre disparaîtraient dans ce seul exemple. Calculer la différence globale ne renseigne ni sur l’effectif des clubs ni sur leur distance les uns des autres.

La page s’ouvre localement. Le résumé, le tableau et les téléchargements restent lisibles sans JavaScript. Le choix de la région et les exports de vues demandent JavaScript.

## Attribution et révision

Source des données sous Licence Ouverte, INJEP-MEDES, ministère chargé des Sports, géocodage Insee, millésime 2023. Respectez la licence du fichier d’origine et indiquez sa date. Le code est sous la licence MIT du dépôt. Travail de Poyesh Software, équipe de Chess Moment, avec assistance d’IA pour le développement et la rédaction. Les tests de cohérence ne constituent pas une validation par la fédération. Pour un autre millésime, contrôlez d’abord la définition des clubs actifs, le schéma, la géographie et le code fédéral, puis recalculez aussi les totaux éditoriaux avant publication.
