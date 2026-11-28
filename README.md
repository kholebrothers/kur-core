# @kur/core

Der Kern für Tracker-Apps nach dem Muster der **Vier-Wochen-Kur**: geteilter
Tages-Tracker, ein Link statt Anmeldung, Cloudflare Worker + D1, PWA ohne
Build-Schritt.

Der Kern besitzt die **Mechanik**. Eine App besitzt ihre **Belegung**.

    kur-core/            Mechanik   — kennt keine Häkchen, keine Texte, kein Tier
    vier-wochen-kur/     Belegung   — Habits, Texte, Effekte, Begleiter-Sätze, eigene D1

> **Stand: `begleiter/` steht, `domaene/` und `server/` haben angefangen.**
> Fahrplan-Schritt 3 ist erledigt. Aus Schritt 4 stehen Datum, Lauf, Kette,
> Stand und die Einrichtung; aus Schritt 5 Schema und API auf einer eigenen D1.
> In `anzeige/` liegt ein erster gemeinsamer Hero (`anzeige/hero.js`, bedienbar
> in `beispiele/hero.html`); `netz/` und `pwa/` sind noch Gerüst. Was der Kern
> werden soll, steht in diesem Dokument; wann was herkommt, in
> [FAHRPLAN.md](FAHRPLAN.md); woher es stammt und was daran noch
> app-spezifisch ist, in
> [docs/HERKUNFT.md](docs/HERKUNFT.md).

## Gemeinsamer Hero

`hero()` aus `@kur/core/anzeige/hero.js` erzeugt einen DOM-Knoten. Dazu wird
`@kur/core/anzeige/hero.css` eingebunden. Der Aufbau folgt dem Prototyp:
eigene und kollektive Tage gegenübergestellt, Vorsatz mit direkter Aktion
und ein Verlauf auf einer durchgehenden Fläche. Die separate Überschrift
„Gemeinsam“ entfällt. Abschluss und Favoriten
stehen anschließend außerhalb des Heros. Die Teamzahl erscheint nur einmal.

Die App liefert `titel`, `stand` (Zahl, Einheit, Titel, Detail), `vorsatz`
(Titel, Stufe, optionaler Status, DOM-Inhalt) und `gemeinsam` (Zahl, Einheit,
DOM-Verlauf).
Das ausführbare Beispiel zeigt den vollständigen Aufruf. Interaktive Inhalte
werden als DOM-Knoten übernommen; vorhandene Listener bleiben erhalten.
Textwerte werden mit `textContent` gesetzt. Die App verantwortet Berechnung,
Datumsbezug, zugängliche Beschriftungen und Speicherung. Die Komponente
setzt keine eigenen Datenschlüssel und enthält keine App-Texte.

Lokale Vorschau ohne Build: `python3 -m http.server 8765`, dann
`http://localhost:8765/beispiele/hero.html` öffnen. Die Beispielaktionen ändern
nur die Darstellung und speichern keine Daten. Der Prototyp in `lifetracker`
wurde ausschließlich als Lesevorlage genutzt.

## Kern und Belegung

**Kern:** Datum und Tageswechsel · Zustand · Serien, Ketten, rollende
Fensterziele · Einstellungen mit `ab`-Semantik · Vorsatz-Mechanik · Sonnenstand
· Netz, ETag-Poll und Warteschlange · Renderer · Effekt-Auswahl, Feier und
Konfetti · Begleiter · die Stylesheets zu Begleiter und Effekten · Worker,
Schema und Wertevertrag · PWA-Gerüst.

**App:** Habits und Gruppen · alle Texte · welche Effekte sie zeigt · die
Sätze des Begleiters und seine Silhouette · Startdatum, Ort, Farben · eigene
D1, eigenes Deployment.

**Mitgeliefert, nicht vorgeschrieben:** das Effekt-Repertoire der
Vier-Wochen-Kur (`fest/repertoire.js`, elf Effekte über vier Wochen). Eine App
kann es übernehmen, filtern, ergänzen oder ein eigenes mitbringen — so wie die
Katze das Vorbild für den Begleiter ist.

Der Kern importiert **nie** eine App über einen relativen Pfad. Eine App bindet
ihn als normales Paket ein:

```js
// programm.config.js
import { defineProgramm } from "@kur/core/define";
export default defineProgramm({ /* app-spezifische Belegung */ });
```

## Zwei Regeln, die nicht verhandelbar sind

**Kein Bundler, kein Build-Schritt.** Native ES-Module, `<script type="module">`,
`wrangler dev` und man ist live. Es gibt keinen zweiten Zustand, der abweichen
kann. Diese Eigenschaft ist der Grund, warum das Repo hackbar ist — sie wird
nicht gegen Bequemlichkeit eingetauscht.

**Datenschlüssel sind unantastbar.** `minimum`, `kein-druck`, `bereit`,
`start`, `pledge`, `plan-*` und alle Habit-ids stehen in D1. Umbenannt wird nur,
was im Quelltext lebt.

## Der Begleiter

`begleiter/` ist ein Modul des Kerns, kein Zubehör der App. Die Katze der
Vier-Wochen-Kur ist die mitgelieferte Voreinstellung — das ausführbare Vorbild,
so wie `fraktal-demo` es für `@fraktal/core` ist.

Sie liest die Seite als Landschaft: Oberkanten sind Wege, senkrechte Kanten
hoher Karten sind Kletterwände. Damit hängt sie an der **Darstellung**, nicht am
Programm — was sie überhaupt erst herausziehbar macht.

Ihre app-seitige Kopplung ist vermessen und besteht aus sechs Dingen:

| | heute in der App | im Kern |
|---|---|---|
| Gelände | `BLOCK_SEL`, zehn Klassennamen | ✓ Konvention `data-katze="weg"\|"wand"` |
| Spielziele | `.card`, `.row`, `.chip`, `.check` | ✓ `data-katze="stups"` + `data-stups="…"` |
| Tageskontext | `{tag, st, best, p, tiefe, gesternLeer, v}` | ✓ unverändert, als Argument |
| Wirtsfunktionen | Globale | ✓ hineingereicht bei der Konstruktion |
| Speicherschlüssel | `kur.cat.*` | ✓ Präfix aus der Konfiguration |
| Silhouette | fest verdrahtet | ✓ hineingereicht — ein Klon bekommt ein anderes Tier |

Alle sechs sind gefallen. Was dabei zusätzlich auffiel — und was offen
geblieben ist — steht in [docs/HERKUNFT.md](docs/HERKUNFT.md).

**Der Preis, offen gesagt:** der Begleiter vermisst laufend echte DOM-Geometrie.
Er hängt damit am Renderer des Kerns. Wer `anzeige/` ersetzt, erbt die Pflicht,
das Gelände korrekt zu stempeln — sonst steht das Tier im Nichts.

Zwei Zusagen gelten und werden vom Kern getestet, nicht von der App:

1. Es erscheint und verschwindet nie aus dem Nichts.
2. Seine Spielszenen ändern keine Daten.

## Schaufenster

    https://kur-core.kholebrothers.workers.dev

Eine Wirtsanwendung nach dem Vorbild der Vier-Wochen-Kur, die mit dem Kern
mitwächst, auf echten Daten aus einer eigenen D1. Im Moment: ein Kopf, eine
Heldenkarte, die eigenen Kleinigkeiten, ein Schwein als Begleiter und das
ganze Effekt-Repertoire der Kur.

Wer neu ist, wird **in der Karte** eingerichtet — Name, dann das eine Ja.
Der Tag der Anmeldung zählt schon; die Kette beginnt mit einem vollen Punkt
und wächst auf der Fibonacci-Leiter. An jedem weiteren Tag steht dasselbe Ja
wieder da, solange der Tag offen ist: **dabei sein ist das tägliche
Minimum.** Unter der Kette steht, wer sonst noch dabei ist.

Darunter, **ab dem ersten Tag**, die Kleinigkeiten: was außer dabei sein noch
zum Tag gehören darf, aus Vorschlägen gewählt oder selbst geschrieben, jeden
Tag zum Abhaken. Nichts davon muss; jede zählt den Tag.

Wer den Link hat, ist dabei — wie in der App. Wer einen Namen eintippt, den es
schon gibt, ist diese Person. Kein Login ist eine Entscheidung, keine Lücke.

Die Seite liegt in `schaufenster/` und ist **Belegung**: jedes Wort und jede
Farbe gehört ihr.

Lokal: `npm run db:local`, dann `npm run dev`. Der lokale Stand liegt im
temporären Verzeichnis, nicht im Repo — siehe docs/HERKUNFT.md.

**Die Dev-Uhr.** Lokal steht unten links ein Pult: `‹` und `›` schalten den
„aktuellen Tag“ zurück und vor, `heute` stellt ihn zurück. Die ganze Seite
geht mit, und der Worker nimmt Einträge für den verschobenen Tag an. Das
tut er nur, weil `.dev.vars` `DEV_UHR=an` setzt — `wrangler deploy` liest
diese Datei nicht, ein ausgelieferter Worker lässt sich nicht verschieben.
Außerhalb von localhost erscheint das Pult nicht.

## Konformität

Die acht Begleiter-Tests der Vier-Wochen-Kur — `katze`, `bewegung`, `klettern`,
`kein-teleport`, `kein-schwanz-im-nichts`, `spielen`, `verschwinden`,
`naht-app-welt` — werden die Konformitätssuite des Kerns. Jede App erbt sie.

Dazu kommt `tier`: Was jede Silhouette leisten muss, geprüft gegen jedes Tier
in `test/beispiel/tiere.js`. Das sind im Moment die Katze der Vier-Wochen-Kur
und das Schwein des Schaufensters.

## Herkunft

Alles hier stammt aus `lifetracker` (`vier-wochen-kur`), einer laufenden,
täglich benutzten App. Der Kern wird aus ihr herausgelöst, nicht neben ihr
erfunden. Was noch nicht generalisiert ist, steht offen in
[docs/HERKUNFT.md](docs/HERKUNFT.md).

### Laufender Mondzyklus

`domaene/mond.js` übernimmt die mittlere synodische Periode und den
Neumond-Anker aus dem funktionierenden Prototyp. `mondzyklus(jetzt)` liefert
den aktuellen Zyklus, seinen Fortschritt und lokale Kalendertage. Anders als
die Tagesmitte für die Phasenblöcke im Prototyp entscheidet hier der aktuelle
Zeitpunkt über den Zykluswechsel. Die Näherung ist keine astronomische
Ephemeride.

Die Beispielansicht aktualisiert den Kalender jede Minute sowie beim
Zurückkehren ins Fenster. Sie verändert dabei den Vorsatz nicht. Tagesfelder
sind wie im Prototyp anklickbar, zukünftige Tage bleiben inaktiv. Die Auswahl
zeigt hier nur ein Datum; die vollständige Tagesansicht und echte Trackingdaten
sind noch nicht angebunden. Teilnahmefarben und beide Zähler sind Beispieldaten.
