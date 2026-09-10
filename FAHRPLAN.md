# Fahrplan

**Vorgezogen am 10.09.2026:** Der gemeinsame Hero ist als eigenständige
DOM-Komponente in `anzeige/hero.js` umgesetzt, mit einer Beispielansicht in
`beispiele/hero.html`. Er nimmt Inhalte und Daten entgegen; die nachfolgende
Extraktion der Mechanik und die Integration in eine vollständige App bleiben
offen. Dafür wurde `lifetracker` nicht verändert.

Der Kern wird aus `lifetracker` herausgelöst. Reihenfolge ist hier kein Stil,
sondern Notwendigkeit — nur nicht mehr die, die hier ursprünglich stand.

## Die Richtung ist gedreht

Hier stand einmal, `lifetracker` müsse erst modularisiert werden und der Code
danach umziehen. Das gilt nicht mehr. Der Grund: die Voraussetzung war teuer
und riskant zugleich. Sie hätte die laufende, täglich benutzte App zweimal
umgebaut — einmal auf Module, einmal auf `@kur/core` — und dazwischen einen
Zustand hinterlassen, der weder das eine noch das andere ist.

Stattdessen:

> Der Kern wird **aus `lifetracker` als Quelltext geschrieben**. Die App bleibt
> dabei unangetastet und wird erst am Ende (Schritt 8) auf `@kur/core`
> umgestellt.

`lifetracker` ist damit **Steinbruch, kein Arbeitsplatz**: gelesen wird dort
alles, geschrieben nichts. Was hier entsteht, ist keine Kopie — die sechs
Kopplungen des Begleiters, die Wirtsfunktionen, die Speicherschlüssel und die
Silhouette werden **beim Schreiben** aufgelöst, nicht danach.

Der Preis ist offen: bis Schritt 8 laufen App und Kern nebeneinander, und die
App ist die einzige Instanz, die beweist, dass der Kern stimmt. Deshalb ziehen
die Tests mit um — sie sind der Beweis, den der Kern selbst führt.

## Hier

3. **`begleiter/`** — der erste Umzug. Bester Gewinn pro Risiko: fertig
   abgegrenzt, acht eigene Tests, keine Kenntnis von Habits oder Zustand.
   Dabei fallen die sechs Kopplungen: Gelände und Spielziele über
   `data-katze`, Wirtsfunktionen hineingereicht, Speicherpräfix und
   Silhouette aus der Konfiguration.
4. **`domaene/`** — Datum, Zustand, Lauf, Einstellungen, Vorsatz, Sonne.
   Reine Funktionen, kein DOM, kein `fetch`. *Angefangen:* `datum.js`
   (lokal, nicht UTC), `lauf.js` (Lauf, Kette auf der Fibonacci-Leiter, die
   Anmeldung zählt), `stand.js` (Personen, dabei, gemeinsam) und
   `einrichtung.js` (Name, dann das erste Commitment), `sonne.js` (Ort als
   Konfiguration) und `tageskontext.js`. Zustand und Einstellungen mit
   `ab`-Semantik stehen aus.
5. **`netz/`** und **`server/`** — Warteschlange, ETag-Poll; Worker, Schema,
   Wertevertrag. *Angefangen:* `server/` steht — Schema, `/api/state` mit
   ETag, Einträge, Einstellungen und `/api/einrichtung`, auf einer eigenen
   D1. `netz/` fehlt: das Schaufenster fragt vorerst selbst nach.
6. **`anzeige/`** und **`fest/`** — der größte Schritt, deshalb zuletzt.
   Hier entstehen die `data-katze`-Stempel als Pflicht des Renderers.
   *`fest/` steht:* Effekt-Auswahl, Feier, Konfetti, Meldung, das
   Repertoire der Kur als Voreinstellung und die Stylesheets zu Effekten und
   Begleiter. `anzeige/` fehlt.
7. **`pwa/`** — Service Worker, Manifest, Icon-Bau.

Nach jedem Schritt läuft `npm test` grün.

## Zum Schluss

8. **`vier-wochen-kur`** wird auf `@kur/core` umgestellt und behält nur ihre
   Belegung. Das ist der Moment, in dem die App zum ersten Mal angefasst wird —
   und erst wenn sie unverändert läuft, ist der Schnitt bewiesen.
9. **App Nummer zwei.** Ein Kern, der nur gegen eine App geprüft ist, ist eine
   Vermutung. Die zweite Belegung ist die eigentliche Abnahme — und steht noch
   aus, siehe [docs/HERKUNFT.md](docs/HERKUNFT.md).
