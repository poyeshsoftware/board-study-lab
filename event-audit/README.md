# Wenn der letzte Zug fehlt

Eine Partie besteht laut Abschlussmeldung aus drei Ereignissen. Die Datenbank enthält die Nummern 1 und 2. Wer lediglich die Differenz zwischen aufeinanderfolgenden Nummern untersucht, findet keine Lücke. Genau dieser harmlose Testfall zeigt, warum sich die Vollständigkeit eines Protokolls nur mit einer unabhängigen Erwartung prüfen lässt.

Das Beispiel richtet sich an Entwickler, die aus einem Export eine verlässliche Reihenfolge rekonstruieren müssen. Zwei CSV-Dateien und eine SQL-Datei reichen aus. Sämtliche Zeilen sind erfunden. Es werden weder Produktionsdaten noch Zugangsdaten benötigt.

## Zwei Ordnungen auseinanderhalten

In [ereignisse.csv](ereignisse.csv) stehen die Spalten `game`, `arrived`, `seq` und `payload`. Die erste Zahl beschreibt innerhalb einer Partie die Reihenfolge des Eintreffens. Die zweite stammt aus der Anwendung und bezeichnet den logischen Schritt. Ein nachgeliefertes Ereignis darf daher eine kleinere Schrittnummer tragen als sein Vorgänger im Export.

Die zweite Datei [soll.csv](soll.csv) enthält den letzten erwarteten Schritt je Partie. In einer echten Anwendung könnte diese Angabe aus einer separat abgeschlossenen Sitzung stammen. Leitet man sie mit `max(seq)` aus denselben Daten ab, bleibt der fehlende Schluss unsichtbar. Ist die Sitzung noch offen, sollte man den Befund als vorläufig kennzeichnen.

## Das Experiment starten

Legen Sie [pruefung.sql](pruefung.sql), [pruefen.py](pruefen.py) und die beiden CSV-Dateien in ein Verzeichnis. Im lokalen Test lief DuckDB 2.0.1. Die Python-Variante kontrolliert zusätzlich die erwarteten Ergebnisse.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install duckdb==2.0.1
python pruefen.py
```

Mit einer vorhandenen DuckDB-Kommandozeile genügt alternativ `duckdb < pruefung.sql`. Beide Varianten verwenden temporäre Sichten. Am Ende des Prozesses bleibt keine Datenbankdatei zurück.

## Zuerst die Eingaben prüfen

Der Anfang der SQL-Datei gibt die Typen ausdrücklich vor. Die Partie braucht einen eindeutigen Eintrag im Sollbestand. Für ein Ereignis müssen Partie, Ankunftsnummer, Sequenz und Inhalt vorhanden sein. Ein unbekanntes Spiel oder eine Nummer oberhalb der vereinbarten Obergrenze beendet den Lauf. Andernfalls könnten diese Zeilen beim späteren Verbund mit der Sollmenge geräuschlos verschwinden.

Im Beispiel sind die Schrittnummern klein. Ein produktiver Import sollte zusätzlich die Obergrenzen vor dem Erzeugen von Bereichen prüfen. Mit einem fehlerhaften Wert von mehreren Milliarden würde die Anfrage unnötig viele Zeilen anlegen.

## Eine Zeile für jeden erwarteten Schritt

```sql
WITH wanted AS (
    SELECT game, unnest(range(1, last_seq + 1)) AS seq
    FROM expected
)
SELECT game, seq,
       count(e.arrived) AS copies,
       count(DISTINCT e.payload) AS variants,
       min(e.arrived) AS first_seen
FROM wanted LEFT JOIN events e USING (game, seq)
GROUP BY game, seq
ORDER BY game, seq
```

Die obere Grenze von `range` ist ausgeschlossen. Der Ausdruck `last_seq + 1` sorgt dafür, dass auch der letzte Schritt auftaucht. Nach dem linken Verbund existiert für einen fehlenden Schritt eine Ergebniszeile mit leeren Ereignisfeldern. Deshalb zählt die Abfrage `e.arrived`. Mit `count(*)` hätte sogar ein fehlender Schritt scheinbar eine Kopie.

Zwei identische Meldungen liefern zwei Kopien und eine Variante. Zwei verschiedene Meldungen für denselben Schlüssel liefern ebenfalls zwei Kopien, aber zwei Varianten. Im ersten Fall kann die Anwendung ein Ereignis wiederverwenden. Im zweiten muss sie entscheiden, welche Quelle maßgeblich ist. Der Beispielcode sperrt in diesem Fall die gesamte Partie für den Wiederaufbau.

## Was bedeutet „zu früh“?

Für jeden Schritt bestimmt die Sicht `diagnostics` die bislang späteste erste Ankunft aller kleineren Schrittnummern. Ist die eigene erste Ankunft kleiner, kam dieser Schritt zu früh. Ein einfaches `lag` würde bei der Folge 4, 1, 2, 3 nur einen Teil solcher Fälle entdecken. Die Fensterfunktion sieht dagegen den gesamten vorangehenden Bereich.

```sql
max(first_seen) OVER (
    PARTITION BY game ORDER BY seq
    ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
)
```

Diese Kennzahl zählt betroffene Schritte. Für die Anzahl aller vertauschten Paare wäre eine andere Abfrage nötig. Wiederholungen verändern die erste Ankunft nicht. Eine Partie kann trotz vertauschter Eingangsmeldungen vollständig sein.

## Sieben Partien zum Gegenprüfen

| Partie | Fehlend | Widersprüche | Wiederholungen | Zu früh |
| --- | ---: | ---: | ---: | ---: |
| alpha | 0 | 0 | 1 | 1 |
| beta | 1 | 0 | 0 | 0 |
| delta | 1 | 0 | 0 | 0 |
| epsilon | 0 | 0 | 0 | 0 |
| eta | 2 | 0 | 0 | 0 |
| gamma | 0 | 1 | 0 | 0 |
| zeta | 0 | 0 | 1 | 1 |

Bei *eta* fehlt die ganze Partie. Sie ist nur sichtbar, weil der Sollbestand den Ausgangspunkt der Abfrage bildet. Bei *gamma* melden zwei Ereignisse für denselben Schritt verschiedene Züge. Für die Rekonstruktion bleiben *alpha*, *epsilon* und *zeta*. Die letzte Abfrage sortiert ausdrücklich innerhalb von `string_agg`. Eine vorherige Sortierung der Eingabedatei wäre keine Zusicherung über die Reihenfolge innerhalb der Aggregation.

## Zwei kleine Änderungen zum Ausprobieren

Ergänzen Sie in einer Kopie der CSV die Zeile `delta,3,3,c4`. Die Anzahl fehlender Ereignisse sinkt von vier auf drei, und *delta* erscheint in der Ausgabe. Die fest eingebauten Tests schlagen jetzt absichtlich an. Ändern Sie danach die letzte Meldung von *gamma* von `e5` in `c5`. Der Widerspruch wird zu einer Wiederholung.

Eine rekonstruierbare Liste garantiert noch keine regelgerechte Partie. Beim [Schach](https://boardgammon.com/chess/) braucht man unter anderem die Ausgangsstellung, beim [Backgammon](https://boardgammon.com/backgammon/rules/) die tatsächlich verfügbaren Würfel. Die fachliche Prüfung beginnt erst mit dem Wiederabspielen der vollständig sortierten Ereignisse. Eine Korrektur im Originalprotokoll nimmt dieses Beispiel bewusst nicht vor.

*Poyesh Software entwickelt beide Spiele. Text und Beispielcode entstanden mit KI-Unterstützung. Die Messwerte stammen ausschließlich aus den mitgelieferten synthetischen Testdateien. Beispiele MIT, Text CC BY 4.0.*
