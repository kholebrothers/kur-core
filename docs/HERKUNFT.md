# Herkunft und offene Generalisierungen

Woher jedes Stück stammt, und was daran noch nach der einen App riecht, aus der
es kommt. Ein Punkt verschwindet hier erst, wenn er wirklich generalisiert ist —
nicht, wenn er umgezogen ist.

Quelle für alles: `~/projects/lifetracker`, Stand 09.09.2026.

## Offen

**Die zweite App fehlt.** `@fraktal/core` hatte `fraktal-demo` als
Abnahmeinstanz. Hier gibt es bisher genau eine Belegung. Die Schnittkante wird
an mindestens einer Stelle falsch liegen — am wahrscheinlichsten bei den Texten
und beim Begleiter. Bis App zwei benannt ist, ist jede Grenze eine Behauptung.

**Die Texte sind noch nicht herausgezogen.** Rund 82 verschiedene deutsche
Zeichenketten liegen verstreut in der Renderschicht. Sie sind der unfertigste
Teil der Naht. Offen: eine Textdatei je App, oder Textbausteine mit
Platzhaltern, oder beides.

**`ab:` heißt Kurtag.** Jeder Satz und jeder Effekt hängt an
Tag-seit-Start eines 28-tägigen Programms; ein guter Teil der Sätze bezieht
sich ausdrücklich auf diesen Bogen („Zweite Woche", „Offiziell vorbei"). Ein
Klon ohne Ende hat keinen solchen Bogen. Der Kern behält `dayNumber` als
Schwelle — was Tag 29 bedeutet, ist Sache der App.

**Der Ort steckt im Sonnenstand.** `LAT`/`LON` sind Berlin. Wird Konfiguration;
die NOAA-Näherung selbst ist Mechanik.

**Kein Login ist eine Entscheidung, keine Lücke.** Wer den Link hat, kann als
jede Person schreiben — der Server prüft nur, ob es die Person gibt. Das steht
so im README der App und muss im Kern genauso deutlich stehen, sonst erbt eine
Klon-App es aus Versehen.

**Der Begleiter hängt am Renderer.** Siehe README. Solange `anzeige/` und
`begleiter/` beide im Kern liegen, ist das tragbar. Es ist der Punkt, an dem
der Kern zerbricht, wenn jemand ihn falsch aufteilt.

## Erledigt

**Erster Hero-Renderer (10.09.2026).** `anzeige/hero.js` führt die bislang
getrennten Bereiche Hero, Vorsatz und Gemeinsam zusammen. Vorlage waren
die entsprechenden Renderabschnitte und Styles in `lifetracker`, ausschließlich
lesend geöffnet. Texte, Daten und interaktive Inhalte werden von der App
übergeben. `beispiele/hero.html` demonstriert die Komposition mit Beispieldaten;
die Vorsatz- und Serienmechanik sowie der vollständige Renderer sind noch nicht
extrahiert. Auch die Integration mit dem Begleiter ist noch nicht geprüft.

**Mondzyklus (10.09.2026).** Mittlere Periode und Referenz-Neumond aus
`lifetracker/public/app.js` nach `domaene/mond.js` übernommen. Lokale
Kalendertage folgen der dortigen Datumskonvention; der laufende Zyklus wird
anhand des aktuellen Zeitpunkts bestimmt. Tagesauswahl, Heute-Markierung und
inaktive Zukunftsfelder orientieren sich an `heatmap()`. Die Beispielansicht
nutzt weiterhin synthetische Teilnahmedaten, keine Daten der laufenden App.

**Kopf und Vorsatz (10.09.2026).** `anzeige/kopf.js` übernimmt die Anordnung
von Kopfmarke/Programmtag links und Personen-Kreis rechts. Zum visuellen
Vergleich wurde der Originalrenderer über seinen vorhandenen Testlader mit
synthetischen Daten gerendert; `beispiele/referenz.html` ist dessen statische
Leseansicht, `beispiele/vergleich.html` stellt beide Ansichten nebeneinander.
Keine Dateien oder Daten in lifetracker wurden verändert.

`beispiele/programm.js` enthält die ursprünglichen Aufgaben-IDs und Rückfragen.
`domaene/vorsatz.js` adaptiert die Zustandsauswertung: heute/morgen, laufend,
erfüllt, offen geblieben; Aufschreiben trägt den Tag, erhöht aber nicht die
Zahl erfüllter Aufgaben. Die Beispieloberfläche verwendet lokale Speicherung,
startet leer und schaltet Mehrtagesvorsätze erst nach einem erfüllten
Tagesvorsatz frei. Personenwechsel, Backend-Anbindung, Favoriten und die
vollständige Wenn-dann-Plan-Bedienung sind noch nicht extrahiert.
