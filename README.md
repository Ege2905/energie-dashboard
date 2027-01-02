# Energie-Dashboard

Woraus macht die Welt ihren Strom? Auf einem Globus aus Lichtpunkten leuchtet jedes Land je nachdem, wie viel Strom dort ohne Kohle, Öl und Gas entsteht. Ein Klick zeigt den Strommix.

![Ein dunkler Globus aus Lichtpunkten, Länder leuchten von Orange bis Türkis](docs/globus.webp)

Von Deutschland aus geht es tiefer: Wie viel Strom kommt aus Wind und Sonne, und was passiert, wenn beides fehlt? Beim Scrollen fliegst du aus den Wolken zu einem Windrad, weiter über ein Solarfeld und bis in die Dämmerung. Die echten Daten steuern, was du siehst.

![Die Kamera fliegt aus den Wolken zum Windrad, dann über ein Solarfeld und in die Dämmerung mit dem Strommix](docs/vorschau.webp)

Es gibt keinen eigenen Server. Ein Skript holt die Daten viermal am Tag bei GitHub und legt sie als Dateien zur Seite. Die Landschaft entsteht live auf der Grafikkarte mit [three.js](https://threejs.org), ohne Fotos, Videos oder fertige 3D-Modelle. Die Diagramme sind selbst geschrieben, ohne Diagrammbibliothek.

## Das kann der Globus

- 205 Länder und Gebiete mit Strommix, dazu eine Liste mit Suche
- Die letzten zwölf Monate, wo es Monatswerte gibt, sonst das letzte verfügbare Jahr
- Drehen mit Schwung, zoomen mit Mausrad, Touchpad oder zwei Fingern, auch mit der Tastatur
- Von 194 Ländern aus in die Hauptstadt fliegen. Dort stehen die Kraftwerke, die zum Strommix des Landes passen
- Auf Deutsch und Englisch, je nach Browser oder mit `?lang=de` und `?lang=en`. Die Deutschlandseite gibt es nur auf Deutsch
- Links auf ein Land oder seine Hauptstadt, zum Beispiel `#NOR` und `#NOR/stadt` für Norwegen

## Das kann die Deutschlandseite

- Beim Scrollen wächst die Kurve, und das Windrad dreht sich passend zum Windtempo
- Je mehr Strahlung, desto höher steht die Sonne, und ihr Licht spiegelt sich in den Solarmodulen
- Beim Strommix laufen die Tage beim Scrollen durch, und die Landschaft zeigt ihr echtes Wetter: Wolken, Regen, Schnee, Wind, Tag oder Nacht
- Strommix, Verbrauch, Wind und Sonnenstrahlung für 7 Tage, 30 Tage oder 12 Monate, zurück bis Januar 2025
- Den Mix für jede Stunde anzeigen, indem du über den Verlauf fährst
- Zeigen, wie eng Windtempo und Windstrom sowie Strahlung und Solarstrom zusammenhängen
- Drei Erkenntnisse aus den letzten 12 Monaten, die sich mit den Daten aktualisieren
- Fehlende Werte als Lücke zeigen, statt sie zu schätzen
- Alle Tageswerte als Tabelle

## Bedienung

| Eingabe | Wirkung |
|---|---|
| Scrollen | Durch die Landschaft fliegen |
| Maus oder Finger auf dem Verlauf | Diese Stunde in allen Diagrammen zeigen |
| Maus oder Finger auf einem Punkt | Die passende Stunde zeigen |
| Pfeil links und rechts im Verlauf | Eine Stunde zurück oder vor, bei 12 Monaten einen Tag |
| Bild ab und Bild auf im Verlauf | 24 Schritte zurück oder vor |
| Escape im Verlauf | Zurück zum Durchschnitt |

## Lokal starten

Du brauchst Node.js 22.6 oder neuer.

```sh
npm install
npm run dev
```

| Befehl | Zweck |
|---|---|
| `npm run daten` | Neue Daten holen |
| `npm run welt` | Neue Daten für den Globus holen |
| `npm test` | Tests ausführen, auch für die gespeicherten Daten |
| `npm run lint` | Code auf typische Fehler prüfen |
| `npm run typecheck` | Typen prüfen |
| `npm run build` | Fertige Seite in `dist` bauen |

Wie das Programm funktioniert, steht in [`docs/ERKLAERUNG.md`](docs/ERKLAERUNG.md).

## Grenzen

- Auf dem Globus zählt, was ein Land selbst erzeugt, nicht, was es einführt. Monatswerte sind oft vorläufig, und kleine Anlagen können darin fehlen. Monats- und Jahreswerte zählt Ember etwas unterschiedlich.
- Nicht alle Länder haben denselben Stand. Er steht bei jedem Land dabei, bei der Ukraine ist es das Jahr 2022.
- Die Kraftwerke an den Hauptstädten zeigen den Strommix des ganzen Landes. An dieser Stelle stehen sie in Wirklichkeit nicht. Quellen unter 1 Prozent fehlen im Bild.
- Die Landschaft ist ein Bild zu den Daten, keine Simulation und kein echter Ort.
- Sie braucht WebGL 2. Fehlt es, bleibt ein ruhiger Farbverlauf, und alle Diagramme funktionieren weiter. Auf langsamen Geräten wird das Bild automatisch unschärfer.
- Wer im System weniger Bewegung eingestellt hat, sieht feste Bilder statt des Flugs.
- Die Daten sind nicht live. Angezeigt wird bis zum letzten Tag, für den alle Werte da sind. Das kann ein bis zwei Tage zurückliegen.
- Gezählt wird nur Strom, der ins öffentliche Netz fließt. Was Fabriken oder Haushalte selbst erzeugen und verbrauchen, fehlt.
- Das Wetter ist ein einfacher Mittelwert aus wenigen Orten und stammt aus Wettermodellen, nicht aus Messungen am Windrad.
- Die Quellen korrigieren Werte nachträglich. Neu geholt werden nur die letzten drei Monate.

## Datenquellen

| Daten | Quelle | Lizenz |
|---|---|---|
| Stromerzeugung und Verbrauch | [Bundesnetzagentur \| SMARD.de](https://www.smard.de/home/datennutzung) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Wind, Sonnenstrahlung und Himmel | [Weather data by Open-Meteo.com](https://open-meteo.com/en/licence) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Strommix aller Länder | [Ember](https://ember-energy.org/data/electricity-data-explorer/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Ländergrenzen | [Natural Earth](https://www.naturalearthdata.com/) über [world-atlas](https://github.com/topojson/world-atlas) | gemeinfrei, Aufbereitung unter [ISC](public/karte/LICENSE.txt) |

Die Daten von Ember sind zu acht Gruppen und zwölf Monaten zusammengezählt. In der Karte stehen deutsche Namen, und die Krim gehört wie im Völkerrecht zur Ukraine.

Die übrigen Daten in `public/daten` sind bearbeitet: Werte gerundet, unmögliche Werte entfernt, Wetter über mehrere Orte gemittelt und Tageswerte berechnet. Der kostenlose Zugang von Open-Meteo gilt nur für [nicht kommerzielle Nutzung](https://open-meteo.com/en/terms).

## Lizenz

Der Code steht unter MIT. Für die Daten in `public` gelten die Lizenzen der Quellen oben.
