# So funktioniert das Dashboard

## In 30 Sekunden

Die Startseite ist ein Globus. Jedes Land leuchtet je nachdem, wie viel Strom dort ohne Kohle, Öl und Gas entsteht. Von dort fliegt man in 194 Hauptstädte, neben denen passende Kraftwerke stehen. Von Deutschland aus kommt man außerdem zu einer zweiten Seite, die Stunde für Stunde zeigt, woher der Strom kommt und wie das Wetter ihn verändert. Viermal am Tag holt ein Skript bei GitHub neue Daten, prüft sie und speichert sie als Dateien. Die Webseite liest nur diese Dateien. Deshalb braucht sie keinen eigenen Server, kostet nichts und läuft weiter, wenn eine Quelle ausfällt.

Im Hintergrund der Deutschlandseite liegt eine 3D-Landschaft. Scrollen bewegt die Kamera, und die Daten steuern Wind, Sonne, Wolken, Regen, Schnee und Dampf.

## Der Weg der Daten

1. **Holen:** `skripte/daten-holen.ts` fragt SMARD nach Strom und Open-Meteo nach Wetter.
2. **Prüfen:** Unmögliche Werte fliegen raus, zum Beispiel negative Erzeugung.
3. **Zusammenlegen:** Strom und Wetter kommen auf dieselben Stunden.
4. **Speichern:** Je Monat entsteht eine Datei mit Stundenwerten, dazu `tage.json` mit allen Tageswerten.
5. **Testen:** Die Tests prüfen auch die neuen Dateien. Schlagen sie fehl, bleibt die Seite beim alten Stand.
6. **Veröffentlichen:** GitHub speichert die Dateien im Repository und baut die Seite neu.

Den Ablauf beschreibt `.github/workflows/pruefen-und-veroeffentlichen.yml`.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `skripte/daten-holen.ts` | Holt und speichert die Daten |
| `src/daten/quellen.ts` | Welche Zeitreihen und Orte, und welche Stromquellen eine Gruppe bilden |
| `src/daten/aufbereiten.ts` | Prüft Werte, legt Strom und Wetter zusammen, berechnet Tageswerte |
| `src/daten/tabelle.ts` | Form der Daten, ausschneiden und verbinden |
| `src/daten/zeit.ts` | Tage und Monate, auch bei der Zeitumstellung |
| `src/daten/auswertung.ts` | Anteile, Zusammenhang und die drei Erkenntnisse |
| `src/daten/laden.ts` | Lädt die Dateien im Browser |
| `src/verlauf.ts` | Zeichnet den Verlauf mit Strommix und Wetter |
| `src/punktwolke.ts` | Zeichnet Wind gegen Windstrom und Sonne gegen Solarstrom |
| `src/erkenntnisse.ts` | Schreibt die Sätze zu den Erkenntnissen |
| `src/main.ts` | Verbindet Daten, Diagramme und Knöpfe |
| `src/kapitel.ts` | Verbindet das Scrollen mit Landschaft und Diagrammen |
| `src/szene/fahrt.ts` | Kamerafahrt, Sonnenstand und Drehzahl, reine Rechnung |
| `src/szene/landschaft.ts` | Setzt die Szene zusammen und zeichnet jedes Bild |
| `src/szene/bild.ts`, `glsl.ts`, `rauschen.ts` | Himmel, Wolken und Dunst |
| `src/szene/windrad.ts`, `solarfeld.ts`, `stadt.ts`, `gelaende.ts` | Die Dinge in der Landschaft |
| `src/szene/material.ts` | Licht und Farben für alle Dinge |
| `src/szene/wetterlage.ts` | Macht aus dem Wetter der Daten Wolken, Regen und Schnee |
| `src/szene/niederschlag.ts` | Regen und Schnee |

Der Ordner `src/daten` zeichnet nichts. Das Skript bei GitHub und die Webseite benutzen denselben Code daraus.

### Der Globus

| Datei | Aufgabe |
|---|---|
| `skripte/welt-holen.ts` | Holt die Dateien von Ember, wenn sie sich geändert haben |
| `src/welt/strom.ts` | Liest die Dateien und zählt zwölf Monate zusammen |
| `src/welt/karte.ts` | Ländergrenzen: Welches Land liegt hier, und wo kommen Lichtpunkte hin? |
| `src/welt/globus.ts` | Zeichnet die Kugel und bewegt die Kamera |
| `src/welt/farbe.ts` | Farbskala von Orange nach Türkis |
| `src/welt/steuerung.ts` | Schwung, und ob gerade ein Mausrad oder ein Touchpad benutzt wird |
| `src/welt/tafel.ts`, `suche.ts` | Tafel zu einem Land und Suche |
| `src/welt/sprache.ts`, `englisch.ts` | Deutsch oder Englisch, Namen der Länder und Städte |
| `src/welt/main.ts` | Verbindet alles mit Maus, Fingern und Tasten |
| `src/welt/stadt.ts` | Flug in eine Hauptstadt und zurück, Tafel und Schilder |

### Die Hauptstädte

| Datei in `src/stadt` | Aufgabe |
|---|---|
| `daten/hauptstaedte.ts` | Welche Hauptstadt zu welchem Land gehört |
| `kraftwerke.ts` | Macht aus dem Strommix Kraftwerke und baut sie |
| `standorte.ts` | Sucht freie Plätze, die man von vorn sieht |
| `rotoren.ts`, `dampf.ts` | Windräder drehen sich, Kühltürme dampfen |
| `bodenszene.ts`, `stadtwelt.ts` | Setzen die Stadt zusammen, bewegen die Kamera und zeichnen |
| `wahrzeichen`, `leben` | Die Städte selbst, dazu Boote, Menschen und Fahrzeuge |

## Der Globus

### Die Daten von Ember

Ember ist eine Organisation, die Stromdaten aus vielen Ländern sammelt und vereinheitlicht. Sie erneuert ihre Dateien ungefähr zweimal im Monat. Mein Skript fragt viermal am Tag nur nach dem Datum der Dateien und lädt sie erst, wenn es neu ist. Aus rund 46 MB werden 23 KB.

### Warum zwölf Monate?

Ein einzelner Monat wäre unfair: Im Juli scheint in Deutschland viel Sonne, in Australien ist dann Winter. Zwölf Monate enthalten überall jede Jahreszeit einmal. 85 Länder haben vollständige Monatswerte. Fehlt ein Monat oder eine wichtige Quelle, nehme ich das letzte Jahr. Der Stand steht bei jedem Land dabei.

Ganz genau vergleichbar sind die Länder trotzdem nicht. In der EU zählen Monatswerte ohne den Strom, den Kraftwerke selbst verbrauchen, Jahreswerte mit. Für die grobe Farbe auf dem Globus macht das wenig aus.

### Was heißt „ohne Kohle, Öl und Gas“?

Sonne, Wind, Wasser, Biomasse und Atomkraft. Beim Betrieb verbrennen sie keine fossilen Rohstoffe. Das heißt nicht, dass sie keine Nachteile haben. Deshalb steht auf der Seite nicht „sauber“, sondern genau, was gezählt wird.

### Wie die Lichtpunkte entstehen

`rasterIn()` geht jedes Land in Zeilen von Süden nach Norden durch. In jeder Zeile sucht es die Stellen, an denen die Grenze gekreuzt wird. Zwischen der ersten und zweiten Kreuzung liegt Land, danach nicht mehr, und so weiter. Zu den Polen hin rücken die Längengrade zusammen, deshalb wird der Abstand dort größer. So liegen die Punkte überall gleich dicht. Die Grafikkarte zeichnet alle Punkte in einem Schritt.

### Die Kraftwerke an den Hauptstädten

Die Städte stammen aus meinem anderen Projekt GLBES. Hier habe ich nur die Hauptstädte übernommen, acht neu gebaut und das Wetter weggelassen. Es ist immer schönes Wetter, damit man die Kraftwerke gut sieht.

1. `planeAnlagen()` macht aus Prozenten eine Bauliste. Ein Windrad und ein Solarfeld stehen für je 2 Prozent. Andere Kraftwerke stehen für höchstens 25 Prozent: Bei 60 Prozent Kohle sind es drei. Unter 1 Prozent wird nichts gebaut.
2. `findePlaetze()` sucht für jedes Kraftwerk einen Platz. Er darf kein Haus treffen und das Wahrzeichen nicht verdecken, und man muss ihn von vorn sehen. Gibt es keinen guten Platz, wird es kleiner gebaut.
3. Bei Städten im Meer bekommt jedes Kraftwerk eine kleine Insel.

Die Tests bauen alle 194 Städte einmal für den Rechner und einmal für das Handy. Sie schlagen an, wenn irgendwo eine Quelle keinen Platz findet.

Das Bild steht für das ganze Land. Neben Paris gibt es kein Kernkraftwerk mitten in der Stadt. Deshalb steht der Hinweis direkt in der Tafel. Dampf heißt auch nicht Schmutz: Aus Kühltürmen kommt Wasserdampf, bei Atomkraft genauso wie bei Kohle.

Elf kleine Gebiete wie Aruba oder Guam haben Stromdaten, aber keine eigene Stadt. Dort fehlt der Knopf. Bei Israel, Palästina und Bolivien zeige ich die Stadt, in der die Regierung sitzt. Das ist keine Aussage dazu, wem eine Stadt gehört.

Der Code der Städte wird erst beim ersten Flug geladen. Unter den Wolken wechselt das Bild vom Globus zur Stadt, danach ruht der Globus. So zeichnet die Grafikkarte immer nur eines von beiden.

### Zwei Sprachen

Im Code stehen beide Sprachen direkt nebeneinander: `t("Anteil", "Share")`. Was fest in `index.html` steht, hat seine Übersetzung als `data-en` gleich dabei. So sieht man beim Ändern sofort, dass es zwei Texte sind, und ein Test meldet, wenn eine Übersetzung fehlt.

Steht Deutsch im Browser an erster Stelle, erscheint die Seite deutsch, sonst englisch. Wer selbst wechselt, bekommt `?lang=en` oder `?lang=de` in die Adresse. Ich speichere die Wahl absichtlich nicht im Browser, denn so bleibt die Seite ganz ohne gespeicherte Daten. Die Suche findet Länder immer in beiden Sprachen.

### Umstrittene Grenzen

Die Vorlage zeigt, wer ein Gebiet tatsächlich kontrolliert, und zählt die Krim zu Russland. Ich habe sie der Ukraine zugeordnet, wie es das Völkerrecht und die UN-Vollversammlung sehen. Auf der Seite steht, dass manche Grenzen umstritten sind.

## Die Daten der Deutschlandseite

### Strom von SMARD

SMARD ist die Strommarkt-Seite der Bundesnetzagentur. Jede Stromquelle hat dort eine Nummer, Solarstrom zum Beispiel 4068. Je Nummer und Woche gibt es eine Datei.

SMARD liefert Megawattstunden je Stunde. Wer eine Stunde lang mit 1 Megawatt Strom erzeugt, erzeugt 1 Megawattstunde. Deshalb ist die Zahl auch die mittlere Leistung in Megawatt. Angezeigt wird Gigawatt, also tausend Megawatt.

Diese Adressen benutzt die SMARD-Seite selbst für ihre Diagramme. Eine zugesicherte Schnittstelle sind sie nicht. Ändert sich das Format, bricht das Skript mit einer Meldung ab, und die alten Daten bleiben online.

### Wetter von Open-Meteo

Ein einzelner Ort sagt wenig über Deutschland. Für den Wind nehme ich zwölf Orte in Gegenden mit vielen Windrädern, zwei davon auf See. Für die Sonne sind es zehn Orte, mehr im Süden. Die Auswahl habe ich selbst getroffen, und alle Orte zählen gleich viel.

Der Wind gilt für 100 Meter Höhe, weil moderne Windräder ungefähr dort arbeiten. Am Boden weht er deutlich schwächer.

### Darf ich die Daten benutzen?

Ja. Beide Quellen stehen unter CC BY 4.0: Ich darf die Daten kopieren und verändern, muss aber die Quelle nennen, die Lizenz verlinken und sagen, was ich geändert habe. Das steht unten auf der Seite.

Der kostenlose Zugang von Open-Meteo gilt nur für nicht kommerzielle Nutzung. Die Bedingungen nennen als Beispiel private Webseiten ohne Werbung und Abos. Außerdem sind höchstens 10.000 Abfragen am Tag erlaubt. Hier fragt nur das Skript ab, nicht jeder Besucher.

Strompreise fehlen absichtlich. Die Bundesnetzagentur prüft deren Lizenz gerade noch.

## Die Landschaft

Sie wird mit three.js in jedem Moment neu gezeichnet. Es gibt keine Fotos, Videos oder fertigen Modelle: Windrad, Hügel und Stadt entstehen im Code. Viele Teile rechnet die Grafikkarte mit kleinen Programmen, den Shadern.

### Vom Scrollen zur Kamera

1. `kapitel.ts` rechnet aus, wie weit jedes Kapitel gescrollt ist. Daraus wird eine Zahl von 0 bis 4, die Stelle.
2. In `fahrt.ts` stehen zwölf Haltepunkte. Jeder sagt, wo die Kamera steht, wohin sie schaut und wie Sonne und Wolken aussehen.
3. Zwischen den Haltepunkten rechnet `poseAn()` weiche Kurven, sonst würde die Kamera an jedem Punkt rucken.
4. Die Fahrt läuft dem Scrollen mit Schwung hinterher und rollt knapp zwei Sekunden weich aus. `gleite()` rechnet das wie eine Feder, die nicht nachwippt. Kamera, Texte und Kurven nehmen denselben Wert, deshalb bleiben sie zusammen. Wer im System weniger Bewegung eingestellt hat, bekommt keinen Schwung.

Die Seite scrollt dabei ganz normal. Ich fange das Scrollen nicht ab.

### Von den Daten zum Bild

| Daten | Im Bild |
|---|---|
| Windtempo | Drehzahl der Windräder und Tempo der Wolken |
| Sonnenstrahlung | Sonnenhöhe im Solarkapitel |
| Bewölkung, Regen, Schneefall und Schneehöhe | Das Wetter beim Strommix |
| Uhrzeit und Datum | Sonnenstand über der Mitte Deutschlands, nachts leuchtet die Stadt |
| Anteil der Kohle | Dampf aus den Kühltürmen |

Beim Strommix laufen die Tage beim Scrollen durch: bei 7 Tagen jede Stunde, bei 30 Tagen jeder Mittag, bei 12 Monaten jeder Tag. Mit der Maus wählt man selbst. Das Wetter ist der Mittelwert der zehn Orte für die Sonne, es kann also leicht regnen, obwohl es an vielen Orten trocken war. Im Solarkapitel ist die Sonnenhöhe nur ein Bild für die Strahlung, kein echter Sonnenstand.

### Die Wolken

Eine Wolke hat keine Oberfläche. Für jeden Bildpunkt geht der Shader deshalb in kleinen Schritten durch die Wolkenschicht und fragt überall: Wie dicht ist es hier, und wie viel Sonnenlicht kommt an? Das heißt Raymarching. Wo Wolken sind, bestimmt ein Würfel aus Zufallswerten, die weich ineinander übergehen.

Das ist der teuerste Teil. Darum werden die Wolken nur in halber Breite und Höhe gerechnet, also mit einem Viertel der Bildpunkte. Weil sie weich sind, fällt das kaum auf.

### Die Spiegelung

Jedes Solarmodul weiß, in welche Richtung es zeigt. Der Shader spiegelt den Blick der Kamera daran wie eine Kugel an einer Bande. Trifft der gespiegelte Blick die Sonne, wird der Punkt sehr hell, sonst zeigt er den Himmel aus dieser Richtung. Ein Filter lässt sehr helle Stellen überstrahlen.

## Drei knifflige Stellen

### 14 Uhr ist nicht überall 14 Uhr

- Bei SMARD meint 14 Uhr die Stunde von 14 bis 15 Uhr.
- Bei Open-Meteo ist die Strahlung um 14 Uhr das Mittel der Stunde davor, also 13 bis 14 Uhr.
- Der Wind um 14 Uhr gilt genau für diesen Zeitpunkt.

Würde man die Zeilen einfach nebeneinanderlegen, wäre die Sonne eine Stunde verschoben. `fuehreZusammen()` nimmt deshalb für 14 Uhr die Strahlung von 15 Uhr und beim Wind das Mittel aus 14 und 15 Uhr.

### Tage mit 23 und 25 Stunden

Gespeichert wird in Weltzeit (UTC), denn dort gibt es keine Zeitumstellung. Tage werden nach deutscher Zeit gebildet. Im März hat deshalb ein Tag 23 Stunden, im Oktober einer 25. Feste 24-Stunden-Blöcke würden sonst um eine Stunde verrutschen.

### Lücken

Solarstrom kommt bei SMARD manchmal später als der Rest. Ein fehlender Wert wird als `null` gespeichert, nie als 0. Null Gigawatt Solarstrom wäre eine Aussage, ein fehlender Wert ist keine.

- Fehlt eine Quelle, zählt die ganze Stunde nicht. Sonst wären die Anteile der anderen zu hoch.
- Fehlt eine Stunde, bleibt der Tageswert leer. Ein Tagesmittel ohne Mittag wäre bei der Sonne falsch.
- Im Verlauf bleibt eine Lücke sichtbar. Ich schätze nichts dazu.
- Die Anzeige endet am letzten vollständigen Tag.

## Was die Daten zeigen

Die Zahlen gelten für die 12 Monate bis 24. Dezember 2026. Auf der Seite ändern sie sich mit neuen Daten.

1. **Bei viel Wind liefern Kohle und Gas weniger.** An den 36 windstillsten Tagen kamen 47 % des erzeugten Stroms aus Kohle und Gas, an den 36 windigsten nur 22 %.
2. **Wind und Sonne ergänzen sich übers Jahr.** Die Sonne schwankt im Monatsmittel zwischen 2,2 und 16,2 GW. Beide zusammen bleiben zwischen 21,8 und 29,7 GW.
3. **Im Winter kann beides fehlen.** Am 4. Dezember 2026 lieferten Wind und Sonne nur 7 %. Kohle und Gas deckten 73 % der Erzeugung, trotzdem fehlten im Schnitt 14,4 GW. Sie kamen vor allem aus dem Ausland.

### Was bedeutet „Zusammenhang 0,94“?

Das ist die Korrelation nach Pearson. Sie misst, wie gut die Punkte auf einer geraden Linie liegen: 1 heißt perfekt, 0 heißt kein gerader Zusammenhang. Über die 12 Monate sind es bei den Tageswerten 0,94 für Wind und 0,99 für Sonne.

Beim Wind ist die Linie keine Gerade. Bei schwachem Wind passiert fast nichts, dann steigt der Strom schnell, und bei sehr viel Wind flacht die Kurve ab. Die Energie im Wind wächst mit der dritten Potenz: doppelter Wind, achtfache Energie. Ab einer bestimmten Stärke liefert ein Windrad aber seine volle Leistung und nicht mehr.

Nachts sind Strahlung und Solarstrom beide 0. Diese Stunden lasse ich beim Vergleich weg, sonst sähe der Zusammenhang besser aus, als er ist.

## Entscheidungen

- **Dateien statt Datenbank:** Die Daten ändern sich viermal am Tag und sind für alle gleich. Dateien reichen dafür.
- **Eine Datei pro Monat:** Der Browser lädt nur, was er zeigt. Für 12 Monate genügen Tageswerte.
- **Skript statt Abfrage im Browser:** Fällt eine Quelle aus, läuft die Seite weiter. Außerdem erfahren die Quellen nichts über die Besucher.
- **Zwei Punktwolken statt einer zweiten Achse:** Zwei verschiedene Skalen in einem Diagramm lassen sich so wählen, dass jeder Zusammenhang gut aussieht. Punktwolken zeigen ihn ehrlich.
- **Sechs Gruppen statt elf Stromquellen:** Mehr Farben könnte man nicht mehr unterscheiden. Benachbarte Farben sind rechnerisch darauf geprüft, dass sie auch bei Farbenblindheit unterscheidbar bleiben.
- **Echte 3D-Szene statt Video:** Ein Video könnte nicht auf die Daten reagieren und wäre viel größer.
- **Zahlen zuerst:** Die Landschaft wird erst nachgeladen. Ohne WebGL fehlt nur sie, alles andere läuft.
- **Bild passt sich an:** Wird es ruckelig, rechnet die Seite mit weniger Bildpunkten. Ist die Landschaft verdeckt, zeichnet sie gar nicht.
- **Diagramme selbst gezeichnet:** Der Verlauf, der Balken und die Punktwolken zeigen immer dieselbe Stunde. Das ist mit eigenem Code einfacher, als eine Bibliothek dafür umzubauen.

## Sicherheit und Recht

- **Wenig Angriffsfläche:** Es gibt keinen Server, keine Anmeldung und kein Formular. Die Seite besteht nur aus Dateien.
- **Feste Prüfsummen:** Die Bausteine in den GitHub-Abläufen sind auf einen genauen Stand festgelegt. Eine Versionsnummer allein könnte jemand auf anderen Code umbiegen.
- **Wenig Rechte:** Nur der Teil, der neue Daten speichert, darf ins Repository schreiben. Dort dürfen Pakete beim Installieren keinen eigenen Code ausführen.
- **Updates:** Dependabot schlägt einmal im Monat neue Versionen vor, Sicherheitsupdates sofort.
- **Datenschutz:** Der Browser lädt nur Dateien dieser Seite. SMARD, Open-Meteo und Ember erfahren nichts über die Besucher. Cookies gibt es nicht, deshalb auch kein Banner.
- **Impressum:** Der Link führt zum Portfolio. So steht die Anschrift nur an einer Stelle und nicht im öffentlichen Code.

## Mögliche Fragen im Gespräch

**Warum ist der Wert für Deutschland auf dem Globus ein anderer als auf der Deutschlandseite?**
Es sind zwei Quellen. SMARD zählt nur Strom im öffentlichen Netz. Ember rechnet für Deutschland bei Gas und Sonne auch Strom mit, der direkt vor Ort verbraucht wird, zum Beispiel in Fabriken. Das steht in der [Methodik von Ember](https://storage.googleapis.com/emb-prod-bkt-publicdata/public-downloads/ember_electricity_data_methodology.pdf).

**Beweist das, dass Wind die Kohle verdrängt?**
Nicht allein. Ein Zusammenhang ist noch keine Ursache. Hier gibt es aber eine bekannte Erklärung: An der Strombörse kommt zuerst der billigste Strom zum Zug, und Wind kostet im Betrieb fast nichts.

**Warum sind Erzeugung und Verbrauch verschieden?**
Deutschland handelt mit seinen Nachbarn Strom. Fehlt etwas, wird importiert, ist etwas übrig, wird exportiert. Ein kleinerer Teil geht in Pumpspeicher.

**Ist die Landschaft nur Dekoration?**
Zum Teil. Sie soll Lust auf die Daten machen, zeigt aber auch etwas: Windtempo, Tageszeit und Kohleanteil sieht man, bevor man die Zahlen liest. Genau ablesen kann man nur in den Diagrammen.

**Was hast du an der 3D-Szene selbst gemacht und was macht three.js?**
three.js spricht mit der Grafikkarte, verwaltet die Kamera und liefert das Überstrahlen. Die Formen, der Himmel, die Wolken, das Licht und die Kamerafahrt stehen in diesem Projekt.

**Was passiert, wenn SMARD ausfällt?**
Das Skript versucht es viermal und bricht dann ab. Geschrieben wird erst, wenn alles da ist. Die Seite zeigt weiter die alten Daten. Sind sie älter als sechs Tage, erscheint ein Hinweis.

**Warum fehlt Kernenergie?**
Die letzten Kernkraftwerke gingen im April 2023 vom Netz. Die Daten beginnen im Januar 2025.

**Was würdest du als Nächstes verbessern?**
Die Wetterorte nach der Leistung gewichten, die dort wirklich steht. Danach käme eine Vorhersage: Aus dem Wetterbericht den Windstrom von morgen schätzen und später mit dem echten Wert vergleichen.

## Zum Üben

1. Ändere in `fahrt.ts` einen Haltepunkt, zum Beispiel die Höhe der Kamera am Windrad. Welcher Test schlägt an, wenn sie zu tief fliegt?
2. Ändere in `quellen.ts` eine Gruppe, zum Beispiel Braunkohle und Steinkohle getrennt. Welche Stellen musst du anpassen?
3. Füge in `index.html` einen Knopf für 90 Tage hinzu. Wann nimmt `main.ts` Stunden, wann Tage?
4. Ergänze in `auswertung.ts` den Tag mit dem höchsten Anteil von Wind und Sonne und schreibe einen Test dafür.
