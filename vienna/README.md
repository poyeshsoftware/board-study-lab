# Zeit für die Bücherei

## Nutzung

Speichern Sie index.html lokal. Für die Suche ist kein Netz nötig. Links zur Stadt öffnen externe Seiten. Mit „Alle Filter löschen“ erscheint wieder die Sortierung nach Bezirk und Name. Die Startauswahl ist nur ein Bezugspunkt. Es werden weder GPS noch ein Routingdienst verwendet. Für eine kurze Liste zum Mitnehmen filtern Sie nach Bezirk, Name und Wochentag, dann wählen Sie „Auswahl drucken“.

## Daten auf dem Prüfstand

Datenquelle: Stadt Wien – data.wien.gv.at. [Datensatz](https://www.data.gv.at/datasets/2adc5a86-faa3-4b63-acff-a66128b811b7?locale=de), [Originalabfrage](https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&typeName=ogdwien%3ABUECHEREIOGD&version=1.1.0&srsName=EPSG%3A4326&outputformat=json), [Lizenz CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Abfrage vom 30. Dezember 2026 lieferte 37 Punkte in 21 Bezirken nach Korrektur. Die CSV enthält eine Teilmenge der Felder mit normalisierten Öffnungszeiten und einen Herkunftsnachweis je Zeile. Sortierung und Zeitaufbereitung durch Poyesh Software. Das Programm ist MIT-lizenziert. Die Stadt Wien ist weder Auftraggeberin noch Betreiberin der Anwendung.

Neues Landgut und Per-Albin-Hansson-Siedlung liegen im 10. Bezirk, Leystraße und Pappenheimgasse im 20. Bezirk. Wir haben die vier Bezirksnummern und Adressangaben nach dem [Zweigstellenverzeichnis](https://buechereien.wien.gv.at/B%C3%BCchereien-Wien/Standorte-%C3%96ffnungszeiten/Zweigstellen) berichtigt. Beim Bibliothekspädagogischen Zentrum sind [Abholzeiten](https://buechereien.wien.gv.at/B%C3%BCchereien-Wien/Standorte-%C3%96ffnungszeiten/Zweigstellen/B%C3%BCcherei-der-Rarit%C3%A4ten) angegeben. Dieser Datensatz ist nur im Verzeichnis ohne Zeitfilter enthalten.

1. Filtern Sie im WFS-Datensatz BUECHEREIOGD auf die 37 verschiedenen Kennungen. Die Koordinaten sind in der JSON-Antwort als Längengrad und Breitengrad angeordnet.
2. Lesen Sie OEFFNUNGSZEITEN1 bis OEFFNUNGSZEITEN6. Der Textanfang gibt den Wochentag an. Die Nummer des Feldes reicht dafür nicht aus. Trennen Sie Zeitintervalle am Wort „und“ und interpretieren Sie sowohl Punkte als auch Doppelpunkte als Zeittrenner. Fehlende Angaben sind unbekannt.
3. Ein Besuch von 11:30 bis 12:30 Uhr passt nicht in 10:00–12:00 und 13:00–18:00 Uhr. Ein Besuch von 11:00 bis 12:00 Uhr passt. Das Programm verlangt das vollständige Intervall innerhalb eines einzelnen Abschnitts.
4. Zum Vergleich der Luftlinien dient die Haversine-Formel mit einem Kugelradius von 6371 km. Zwei aufeinanderfolgende Standorte in der Ergebnisliste müssen nicht entlang derselben Bahnlinie liegen. Gerundet wird erst für die Anzeige.
5. Die Beispielsuche für Samstag ab 16 Uhr für 60 Minuten liefert die Hauptbücherei. Ändern Sie die Dauer auf 90 Minuten. Die Liste sollte dann leer sein. Wiederholen Sie die Suche mit „Guertel“ und „Gürtel“.

Regulärer Wochenplan ohne Live-Verfügbarkeiten. Stadtseiten ließen sich automatisiert nicht bestätigen. Bitte prüfen Sie kurzfristige Änderungen direkt beim Anbieter. Entstanden mit KI-Unterstützung.
