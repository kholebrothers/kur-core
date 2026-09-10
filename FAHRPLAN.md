# Fahrplan

**Vorgezogen am 10.09.2026:** Der gemeinsame Hero ist als eigenständige
DOM-Komponente in `anzeige/hero.js` umgesetzt, mit einer Beispielansicht in
`beispiele/hero.html`. Er nimmt Inhalte und Daten entgegen; die nachfolgende
Extraktion der Mechanik und die Integration in eine vollständige App bleiben
offen. Dafür wurde `lifetracker` nicht verändert.

Der Kern wird aus `lifetracker` herausgelöst. Reihenfolge ist hier kein Stil,
sondern Notwendigkeit: solange `public/app.js` eine IIFE mit 3577 Zeilen und
null Exporten ist, gibt es nichts zu extrahieren.

## Voraussetzung — geschieht in `lifetracker`, nicht hier

`STRUKTUR.md` im App-Repo, Schritte 1 und 2:

1. **Module anschalten, sonst nichts.** `type="module"`, native `import`/
   `export`, kein Bundler. Die fünf Testlader werden zu Importen; `quelle.js`
   mit seinem selbstgebauten Klammerzähler fällt weg.
2. **Den Begleiter zusammenziehen.** `KATZE` und der `cat`-Controller aus
   `app.js` heraus (−915 Zeilen), zusammen mit `cat-pixel.js` und
   `cat-welt.js`. Dabei die sechs Kopplungen aus dem README auflösen: Gelände
   und Spielziele über `data-katze`, Wirtsfunktionen hineingereicht,
   Speicherpräfix und Silhouette aus der Konfiguration.

Nach jedem Schritt läuft `npm test` grün und die App tut, was sie vorher tat.

## Dann hierher

3. **`begleiter/`** — der erste Umzug. Bester Gewinn pro Risiko: fertig
   abgegrenzt, acht eigene Tests, keine Kenntnis von Habits oder Zustand.
4. **`domaene/`** — Datum, Zustand, Lauf, Einstellungen, Vorsatz, Sonne.
   Reine Funktionen, kein DOM, kein `fetch`.
5. **`netz/`** und **`server/`** — Warteschlange, ETag-Poll; Worker, Schema,
   Wertevertrag.
6. **`anzeige/`** und **`fest/`** — der größte Schritt, deshalb zuletzt.
   Hier entstehen die `data-katze`-Stempel als Pflicht des Renderers.
7. **`pwa/`** — Service Worker, Manifest, Icon-Bau.

## Zum Schluss

8. **`vier-wochen-kur`** wird auf `@kur/core` umgestellt und behält nur ihre
   Belegung. Erst wenn sie unverändert läuft, ist der Schnitt bewiesen.
9. **App Nummer zwei.** Ein Kern, der nur gegen eine App geprüft ist, ist eine
   Vermutung. Die zweite Belegung ist die eigentliche Abnahme — und steht noch
   aus, siehe [docs/HERKUNFT.md](docs/HERKUNFT.md).
