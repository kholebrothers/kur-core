# Herkunft und offene Generalisierungen

Woher jedes Stück stammt, und was daran noch nach der einen App riecht, aus der
es kommt. Ein Punkt verschwindet hier erst, wenn er wirklich generalisiert ist —
nicht, wenn er umgezogen ist.

Quelle für alles: `~/projects/lifetracker`, Stand 09.09.2026.

## Offen

**Der Link-Hinweis hat keine Heimat.** „Wer den Link hat, kann als jede
Person schreiben" muss laut dem Punkt weiter unten im Kern deutlich stehen.
Er steht es nicht: `domaene/einrichtung.js` führt den Ablauf und besitzt
absichtlich keinen Satz, also kann er den Hinweis auch nicht erzwingen. Im
Schaufenster steht er — als Aufzählungspunkt im Vorsatz, vor der Unterschrift.
Das ist die richtige Stelle, aber eine App könnte ihn dort einfach weglassen.
Wenn der Kern das garantieren soll, braucht er einen Weg, eine Zusage zu
verlangen, ohne sie zu formulieren. Das ist noch nicht entworfen.

**`domaene/` ist angefangen, nicht fertig.** `einrichtung.js`, `datum.js`,
`lauf.js`, `sonne.js` und `tageskontext.js` stehen, weil die Einrichtung, die
Heldenkarte und der Begleiter danach verlangten. Zustand und Einstellungen mit
`ab`-Semantik fehlen weiterhin —
Fahrplan-Schritt 4 ist damit **nicht** erledigt. `einrichtung.js` gibt die
`ab`-Werte heute selbst aus, statt sich auf eine Einstellungsmechanik zu
stützen, die es noch nicht gibt; das gehört zusammengeführt, sobald sie da ist.

**`netz/` fehlt.** Der Server steht, der Client dazu nicht: das Schaufenster
holt `/api/state` selbst, fragt alle fünfzehn Sekunden mit ETag nach und
scheitert beim Schreiben laut statt still. Die Warteschlange der App, die
Einträge ohne Netz aufhebt und später nachreicht, gibt es im Kern noch nicht.

**Das ganze Repo ist das Asset-Verzeichnis — und das beißt sich mit
`wrangler dev`.** Die lokale D1 schreibt nach `.wrangler/state`, der
Dateiwächter sieht das als Änderung an den Assets und lädt neu, endlos;
`.assetsignore` hilft dagegen nicht, `node_modules/` auch nicht. Die Skripte
legen den lokalen Stand deshalb ins temporäre Verzeichnis. Die eigentliche
Lösung wäre ein eigenes Verzeichnis für das, was ausgeliefert wird — dann
stimmen aber die Pfade der Module nicht mehr mit denen im Repo überein, und
das war der Grund, es so zu machen.

**Was „dabei" heißt, ist im Kern bewusst grob.** `stand.js` zählt jeden
Eintrag. Die App zählte nur Tageshabits. Eine App, die mehr unterscheidet,
reicht `zaehlt()` hinein; eine Voreinstellung, die zum Wertevertrag passt,
fehlt noch.

**Das tägliche Minimum steht auf `kein-druck`.** „Dabei sein. Bereitschaft
genügt." ist im Schaufenster ein ganz gewöhnlicher Eintrag mit der id, die
die App für Stufe 0 des Vorsatzes benutzt („nichts muss"). Die Überlegung:
wird das Commitment später als Modus wählbar, ist es Stufe 1 und 2, und
dieser Eintrag bleibt, was er ist. Das ist eine Entscheidung über einen
Datenschlüssel und damit schwer rückgängig zu machen, sobald echte Tage
darauf stehen — also früh prüfen.

**Das Schaufenster ist Belegung im Kern-Repo.****Das Schaufenster ist Belegung im Kern-Repo.** `schaufenster/` und
`index.html` sind eine kleine Wirtsanwendung: Texte, Farben, Kleinigkeiten,
Effekte. Sie gehören der Sache nach in eine App, liegen aber hier, weil der
Kern sonst keine laufende Instanz hätte. Dasselbe Problem wie bei
`test/beispiel/`, nur sichtbarer — und derselbe Ausweg wäre der richtige:
sobald App Nummer zwei benannt ist, gehört das dorthin.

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

**Kein Login ist eine Entscheidung, keine Lücke.** Wer den Link hat, kann als
jede Person schreiben — der Server prüft nur, ob es die Person gibt. Das steht
so im README der App und muss im Kern genauso deutlich stehen, sonst erbt eine
Klon-App es aus Versehen.

**Der Begleiter hängt am Renderer.** Siehe README. Solange `anzeige/` und
`begleiter/` beide im Kern liegen, ist das tragbar. Es ist der Punkt, an dem
der Kern zerbricht, wenn jemand ihn falsch aufteilt. **Bleibt offen, bis
`anzeige/` da ist** — und ist beim Umzug des Begleiters eher größer geworden,
nicht kleiner: der Renderer schuldet jetzt nicht nur korrekte Geometrie,
sondern auch die `data-katze`-Stempel und ein Dutzend Klassennamen (siehe
unten).

**Der Klassenvertrag ist geschrieben, aber noch keine Naht.** `begleiter.js`
setzt `is-<pose>`, `flip`, `katz-verdeckt`, `katz-tapp`, … Das Stylesheet dazu
liegt jetzt beim Modul (`begleiter/begleiter.css`), und
`test/klassenvertrag.test.js` prüft, dass jede gesetzte Klasse dort eine Regel
hat. Wer den Begleiter übernimmt, muss also nicht mehr raten. Wer die Posen
anders animieren will, überschreibt aber immer noch Klassen, statt einen
Zustand zu lesen. Richtig wäre wahrscheinlich, dass der Begleiter seinen
Zustand meldet und `anzeige/` ihn stempelt. Die Namen sind weiter die der Kur
(`klassen` ändert sie), damit Schritt 8 ein Nulltausch bleibt.

**Wer `klassen` ändert, muss das Stylesheet selbst nachziehen.** Die Regeln in
`begleiter.css` stehen auf den voreingestellten Namen. Das ist bewusst so, weil
kein Build-Schritt die CSS erzeugen kann, aber es ist eine zweite Stelle.

**Das Repertoire liegt jetzt im Kern, als Voreinstellung.** Der README zählte
es zur App. Es ist dennoch als Modul hergekommen (`fest/repertoire.js`), weil
eine zweite App sonst elf Effekte abschreiben müsste. Die Grenze ist damit
dieselbe wie bei der Katze: mitgeliefert, nicht vorgeschrieben. Offen bleibt,
dass die Schwellen (`ab: 21` für die Herzen) Kurtage sind. Eine App ohne
28-Tage-Bogen muss sie umschreiben, und dafür gibt es noch kein Werkzeug außer
`map()`. Zwei Farben stehen fest im Repertoire (`#F2D07A`, `#E8A0B8`), neben
denen, die vom Wirt kommen. So hatte es die App.

**Die Blase läuft oben aus dem Bild.** Steht der Begleiter oben auf einer Karte
dicht unter dem Kopf, ragt seine Sprechblase über den oberen Rand hinaus. Sie
wird nur seitlich im Bild gehalten, nicht nach oben. So war es auch in der App;
im Schaufenster fällt es auf, weil die Heldenkarte so weit oben steht.

**Das Verstecken benutzt `wand` als Versteck.** Sich hinter etwas stellen und
an etwas hochklettern sind zwei verschiedene Fähigkeiten eines Blocks; hier
teilen sie sich einen Stempel, weil in der einen App beides dieselben Karten
waren. Die erste App, bei der das auseinanderfällt, braucht eine eigene Rolle.

**`peek-l`/`peek-r` sind Ortsangaben in einem Posennamen.** Links und rechts
stecken im Namen der Pose, statt aus der Richtung zu folgen, in die der
Begleiter gerade schaut. Für ein Tier mit anderer Silhouette heißt das: zwei
Posen zeichnen, wo eine plus Spiegelung genügt hätte.

**Die Grenze der Silhouette ist noch nicht ausgemessen.** Der README zählt sie
zur App, nennt die Katze aber zugleich „die mitgelieferte Voreinstellung".
Beides zugleich geht nicht. Sie liegt vorerst unter `test/beispiel/` — als
Belegung, nicht als Voreinstellung. Wenn der Kern ein Tier mitliefern soll,
gehört es nach `begleiter/beispiel/` und in die `exports` der `package.json`;
das ist eine Entscheidung, keine Verschiebung.

**Die Welt fragt das Tier nicht nach seiner Größe.** `welt.js` rechnet fest
mit 72 × 56, das Stylesheet auch; die Silhouette bringt ihr eigenes `raster`
mit, aber niemand gleicht beides ab. Katze und Schwein haben dasselbe Raster
(24 × 19), deshalb fällt es nicht auf. Ein größeres Tier stünde mit den Füßen
neben der Kante. `test/tier.test.js` hält den Rahmen fest, statt ihn zu lösen:
richtig wäre, dass `begleiter.js` die Größe aus dem Bild an die Welt reicht.

**Nur die Bildtests laufen gegen beide Tiere.** `test/tier.test.js` prüft für
Katze und Schwein, was eine Silhouette leisten muss. Die acht Verhaltenstests
(`kein-teleport`, `verschwinden`, …) laufen weiter nur mit der Katze. Sie
hängen kaum am Bild, aber „kaum" ist eine Vermutung.

**Das Schwein wohnt im Schaufenster, die Katze unter `test/`.** Beide sind
Belegung. Das Schwein liegt bei der Wirtsanwendung, die es benutzt, und die
Suite holt es von dort (`test/beispiel/tiere.js`). Die Katze hat im Repo keinen
Wirt, der sie benutzt. Dasselbe offene Problem wie beim Schaufenster: sobald
App Nummer zwei benannt ist, ziehen beide dorthin, wo sie gebraucht werden.

**Die Zeitkonstanten sind Charakter, keine Mechanik.** Wie lange er döst
(9–16 s), wann er sich meldet (5 min), wie lange er sich versteckt (6–15 s),
wie oft er spricht (0.45) — das steht als Zahl im Kern und macht das Wesen
dieses einen Tieres aus. Ein ruhigeres Tier bräuchte andere. Nicht dringend,
aber es ist Belegung, die als Mechanik verkleidet ist.

## Erledigt

### Eigene Kleinigkeiten, ab dem ersten Tag

`domaene/optionen.js`: Jede Person darf anlegen, was für sie dazugehört. Die
App kannte das nur als Favoriten, drei aus ihrem festen Katalog, und fragte
erst ab Tag 2 danach („am ersten ist genug los“). Hier geht es ab Tag 1, aus
Vorschlägen oder frei geschrieben.

Gespeichert wird ohne neue Tabelle und ohne neuen Wertetyp: eine Einstellung
`o-<name>` mit dem Namen als Text und `ab` = Tag des Anlegens, abgehakt mit
einem Tageseintrag unter derselben id. Das Präfix hält die Optionen von allen
bestehenden Schlüsseln fern. `minimum` (die Favoriten der Kur) ist **nicht**
angefasst. Wie beides bei der Umstellung in Schritt 8 zusammengeht, ist offen:
die Kur hat einen Katalog, das Schaufenster freie Namen.

Der Begleiter schlägt eine offene Kleinigkeit vor („Vielleicht: …?“), wenn
der Tag schon zählt. Das geht über den `vorschlag()` des Tageskontexts, nie als
Liste.

### Die Dev-Uhr

`dev/uhr.js` und `server/dev-uhr.js`: lokal den „aktuellen Tag“ verschieben,
um Tag 1, 2 und 3 durchzuspielen, ohne zu warten. Die Seite ersetzt `Date`
durch eine verschobene Uhr, der Worker glaubt dem Kopf `x-dev-tage`, aber nur
mit `DEV_UHR=an` aus `.dev.vars`. Das Skript wird auch ausgeliefert, tut
außerhalb von localhost aber nichts. Es wegzulassen hätte bedeutet, dass die
Fehleranzeige der Seite im Netz über eine fehlende Datei stolpert.

### Animationen und Effekte als Modul

Alles, womit die Vier-Wochen-Kur einen Haken feiert, ist jetzt ein Teil von
`fest/` und hat ein Stylesheet dazu:

- **`fest/repertoire.js`**: die elf Effekte, von der Welle an Tag 1 bis zu den
  Herzen an Tag 21. Was sie brauchen (Konfetti, Farben, Begleiter,
  Kettenpunkte, Meldung), wird hineingereicht. Fehlt ein Werkzeug, bleibt der
  Effekt still.
- **`fest/feier.js`**: aus `change()`, `bonus()` und `dayMilestone()`. Das ist
  die Reihenfolge Anlass → Stoß → Auswahl → Begleiter → Meilenstein. Die Worte,
  die Stufen und wie viel Regen dazugehört, reicht die App herein
  (`test/beispiel/meldungen.js`, `schaufenster/meldungen.js`).
- **`fest/meldung.js`**: aus `flash()`.
- **`fest/fest.css`** und **`begleiter/begleiter.css`**: die Animationen aus
  `style.css`. Die Klassen tragen jetzt ein `fx-`-Präfix (`pop` → `fx-pop`,
  `rowglow` → `fx-glow`, `chippop` → `fx-huepf`, `spark` → `fx-spark`,
  `blitz` → `fx-blitz`, `bar` → `fx-meldung`). Farben bringen beide nicht mit,
  sie lesen die Variablen des Wirts. Das Versteck hängt am Stempel
  (`[data-katze~="wand"]`), nicht mehr an `.card`.

Zwei Abweichungen mit Absicht:

- **Das Seltenere hat Vorrang.** In der App kamen die Meldungen für
  Wiederkommen und ersten Haken nacheinander, und die zweite ersetzte die
  erste. Wer nach einer Pause mit dem ersten Haken des Tages zurückkam, und das
  ist der häufigste Fall, hat das Willkommen nie gesehen. Jetzt schweigt
  „Der Tag zählt.", wenn schon ein Anlass gesprochen hat.
- **Vibriert wird einmal.** In der App vibrierten Bonus und Konfetti
  nacheinander, und der zweite Aufruf ersetzte den ersten. Jetzt wird einmal
  vibriert: mit dem Muster des Anlasses, sonst nach der Stärke des Stoßes.

### Die ersten drei Tage

Was die Vier-Wochen-Kur an den Kurtagen 1 bis 3 tut, soweit es Mechanik ist:
der Tageskontext, aus dem Begleiter und Effekte lesen; der Sonnenstand, der
ihm die Tageszeit gibt; die Effekt-Auswahl samt Konfetti. Das Schaufenster
belegte es zuerst mit den drei Effekten dieser Tage (`welle`, `nachtlicht`,
`regen`) und einem Schwein als Begleiter. Inzwischen nimmt es das ganze
Repertoire aus dem Kern, siehe oben.

**`domaene/sonne.js`.** Aus `sonne()`, `phase()`, `nachtTiefe()`. Der Ort ist
Konfiguration (`{lat, lon}`, wie `einrichtung.js` ihn schreibt), ohne Ort gilt
Berlin. Die Tests laufen in Berliner Zeit (`TZ` im `npm test`), weil der Kern
lokal rechnet. Eine Abweichung mit Absicht: **Die Nachttiefe fiel in der App um
Mitternacht auf null** und stieg dann bis zum Sonnenaufgang. Um halb zwei galt
die Nacht als „gerade erst", kurz vor dem Aufgang als „mitten drin". Jetzt
steigt sie ab 22 Uhr, bleibt tief und flacht in den vier Stunden vor dem
Aufgang ab. Bei der Umstellung in Schritt 8 ändert sich damit, welche
Nachtsätze nach Mitternacht kommen, und wie lange der Begleiter dann döst.

**`domaene/tageskontext.js`.** Aus `ctx()` im `cat`-Controller. Er wird aus
dem gebaut, was hineingereicht wird: `dabei`, `anzahl`, `start`, `ort`. Der
Vorschlag (`v`, `vtext`) kommt vom Wirt, weitere Felder (`sieben` bei der Kur)
über `mehr()`. Neu ist, dass **`gesternLeer` am ersten Tag nicht gilt**: Wer
gestern noch gar nicht da war, hat gestern nichts ausgelassen. Die App meldete
es, und nur das `ab: 2` der passenden Sätze verdeckte das. Dazu kam
`besterLauf()` in `lauf.js`, aus `bestStreak()`.

**`fest/effekte.js`.** Aus `effektWahl()` und `zeremonie()`. Das Repertoire
gehört der App. Die beiden nachts erlaubten Effekte standen in der Auswahl
namentlich (`welle`, `stille`); jetzt setzt jeder Effekt `nachts: true` selbst.
Der Speicherschlüssel ist `kur.fx`, das Präfix konfigurierbar.

**`fest/konfetti.js`.** Aus `burst()`, `tick()`, `rain()`, `burstAt()` und
`zing()` — dem Stoß, den jeder Haken ab Tag 1 auslöst, stärker je mehr heute
schon steht. Leinwand und Farben werden hineingereicht; eine Palette bringt
der Kern nicht mit. Die Schleife hält an, sobald kein Teilchen mehr fliegt.

**Im Kopf des Schaufensters** steht jetzt die Flamme mit dem Lauf, ab dem
ersten Tag — wie in der App.

**Das Schwein.** `schaufenster/schwein.js` und `schwein-saetze.js`: das zweite
Tier, geschrieben ohne eine Zeile in `begleiter/` zu ändern. Das war die Probe
auf die Silhouette-Naht, und sie hat gehalten: Rüssel statt Maul, Ringel statt
Schwanzbogen, Klappohren, Halstuch statt Halsband, alles über die vorhandenen
Tabellen. Die neue Suite `test/tier.test.js` fand dabei eine Sache, die kein
Test der Katze sehen konnte: Das Zzz des Schweins ragte über die Leinwand
hinaus. Offen geblieben ist, was dabei auffiel. Siehe oben: die Größe, die die
Welt nicht kennt, und die Verhaltenstests, die nur die Katze sehen.

### `server/` — Schema und API

Aus `schema.sql` und `src/worker.js` der App: dieselben Tabellen, dieselben
Endpunkte, derselbe Wertevertrag. Geprüft gegen echtes SQLite (`node:sqlite`)
mit dem echten Schema, damit eindeutige Namen und die Obergrenze als das
geprüft werden, was sie sind: Constraints der Datenbank.

Anders als in der App:

- **Fehler sind Schlüssel.** `{fehler: "name-vergeben"}` statt „Den Namen
  gibt es schon" — dieselben Schlüssel, die `einrichtung.js` benutzt.
- **`/api/einrichtung`** legt Person und Einstellungen in einem Batch an.
  Die App brauchte dafür zwei Aufrufe; ging der zweite verloren, gab es eine
  Person, die nie unterschrieben hat.
- **Ein Ort ist ein erlaubter Wert** (`{lat, lon}`, auf drei Stellen
  gerundet). Die App brauchte keinen, ihr Ort war fest eingebaut.
- Die einmalige Migration alter Einstellungen aus dem Log fehlt im Schema —
  sie war Geschichte der App, nicht Teil des Schemas.

### `domaene/stand.js` — Personen und gemeinsam

Aus `dabei()`, `activePeople()`, `teamDay()` und `teamStreak()`. Der
gemeinsame Lauf verzeiht keinen Leertag, der eigene schon — so hält es die
App. Wer später dazukommt, macht die Tage davor nicht nachträglich
unvollständig.

### `domaene/datum.js` und `domaene/lauf.js` — Tag, Lauf, Kette

Aus `iso()`, `shift()`, `dayNumber()`, `personStreak()` und
`kettenFenster()` in `public/app.js`. Die Semantik ist geblieben — heute
zählt erst, wenn etwas drin steht; ein einzelner Leertag beendet den Lauf
nicht, zwei schon —, generalisiert ist das `dabei`: jede Funktion bekommt
`dabei(tag) → bool` und weiß nicht, ob dafür Häkchen, Mengen oder sonst etwas
zählen.

Zwei Dinge sind anders als in der App, beide mit Absicht:

- **Die Leiter beginnt bei 1.** In der App war sie `[5, 8, 13, 21, 34]`; am
  ersten Tag standen vier leere Punkte neben einem vollen, bevor überhaupt
  etwas war. Jetzt ist sie die Fibonacci-Reihe ab 1 — 1, 2, 3, 5, 8, 13, 21,
  34 — und am ersten Tag ist genau ein Punkt zu sehen. Die Leiter ist
  austauschbar; die Voreinstellung endet bei 34, eine Stufe über den 28
  Tagen der Kur.
- **Die Anmeldung zählt.** Der Tag der Unterschrift ist ein Tag dabei.
  `mitUnterschrift()` baut das in jedes `dabei` ein, ohne neuen
  Datenschlüssel: `pledge` steht mit seinem `ab` schon in D1. Die App zählt
  den Tag der Anmeldung heute nicht — bei der Umstellung in Schritt 8 ändert
  sich dort also ein sichtbarer Wert.

Nebenbei gefunden: `einrichtung.js` nahm als Vorgabe für „heute" UTC. Zwischen
Mitternacht und zwei Uhr in Berlin war das der Vortag. `datum.js` rechnet
lokal, wie die App es immer getan hat.

### `domaene/einrichtung.js` — die Einrichtung

Vorgezogen aus Fahrplan-Schritt 4, weil ein Erstnutzer sonst vor einer leeren
Seite steht. Zwei Schritte: **Name**, dann **das erste Commitment**. Datum und
Ort werden gesetzt, nicht gefragt — jede zusätzliche Frage verwässert die eine,
die zählt, und ein Erstnutzer hat auf beide keine interessante Antwort.

Der Ablauf ist eine reine Zustandsmaschine: kein DOM, kein `fetch`, kein
Speicher. Er sagt am Ende, **was geschrieben werden soll** (`start` und
`pledge`, mit `ab` = Tag der Unterschrift); geschrieben wird beim Wirt. Fehler
kommen als Schlüssel heraus (`"name-leer"`, `"unterschrift-leer"`), nicht als
Text.

Herkunft: `pledgeHtml()` und der `pledge`-Zweig in `public/app.js`. Was dort
noch fehlte und hier dazukam: dass der Ablauf überhaupt einer ist. In der App
ist die Unterschrift ein Sonderfall des Renderers, der greift, wenn `pledge`
nicht gesetzt ist — hier ist sie ein Schritt mit einem Davor und einem Danach.

Die erste Ansicht dazu war ein Dialog über der Seite, mit Schrittanzeige und
Kleingedrucktem — und genau falsch. Jetzt passiert die Einrichtung im
Schaufenster **in der Heldenkarte selbst**, nach dem Vorbild von
`lifetracker`: „Schön, dass du da bist" mit einer Zeile für den Namen, dann
ein Satz und ein Knopf „Ich bin dabei", und danach wird dieselbe Karte zu
„0 Tage dabei" mit der Kette. Die Frage steht dort, wo später die Antwort
steht. Am Ablauf im Kern hat sich dafür nichts geändert — das war die Probe.

Die App verlangte eine getippte Unterschrift; das Schaufenster nimmt den Knopf
und reicht den Namen als Unterschrift durch. Beides trägt der Ablauf. Ob die
Unterschrift als eigenes Feld im Kern überhaupt noch etwas bedeutet, wenn eine
Belegung sie so selbstverständlich weglässt, ist offen.

Zwei Dinge sind Konfiguration geworden, weil sie Haltung sind und nicht
Mechanik: wie streng die Unterschrift geprüft wird (`unterschrift`), und wie
lang ein Name sein darf (`nameMax`). Ob ein Name vergeben ist, weiß nur der
Wirt — er hat die Liste, also prüft er (`pruefeName`).

### `begleiter/` — Fahrplan-Schritt 3

Aus `public/cat-pixel.js`, `public/cat-welt.js` und dem `cat`-Controller in
`public/app.js` (Zeilen 1461–2213). Die sechs vermessenen Kopplungen sind beim
Schreiben gefallen, nicht danach:

**Gelände.** `BLOCK_SEL` — zehn fest verdrahtete App-Klassennamen — ist weg.
`welt.js` liest `data-katze="weg" | "wand"`. `"wand"` schließt `"weg"` ein.
Die Geometrie darf weiter ablehnen (zu schmal, zu flach, halb aus dem Bild),
aber sie darf nicht mehr erlauben: ein hoher Block ohne Stempel bekommt keine
Kletterwände. Geprüft in `test/klettern.test.js`.

**Spielziele.** `.card`, `.row`, `.chip`, `.min-chip`, `.check` sind weg.
Dieselbe Konvention: `data-katze="stups"` mit `data-stups="tippen" |
"reiben" | "schubsen"`, und `data-katze="punkt"` für die Stelle innerhalb
eines Ziels, an die getippt wird. Geprüft in `test/spielen.test.js`.

**Tageskontext.** Unverändert übernommen und zum Argument gemacht: `kontext()`
liefert `{tag, st, n, best, name, p, gesternLeer, tiefe, v, vtext}`. Der Kern
liest davon nur `tag` (Stufe), `n` (Schwung), `p` (Tageszeit) und `tiefe`;
alles Übrige reicht er an die Sätze durch, ohne es zu kennen.

**Wirtsfunktionen.** Keine Globalen mehr. `dokument`, `fenster`, `speicher`,
`jetzt` und `wirt: {css, buzz, burst, rain}` werden bei der Konstruktion
hineingereicht. `phase()` und `nachtTiefe()` sind im Tageskontext aufgegangen;
`dailyHabits()`, `plan()` und `get()` steckten nur in `vorschlag()`/`angebot()`
und sind damit ganz beim Wirt geblieben — der Kern schlägt nichts mehr selbst
vor, er reicht den Vorschlag des Wirts als `{v}` durch. `render()` rief der
Controller nie auf.

**Speicherschlüssel.** `praefix` (voreingestellt `kur.`) plus `schluessel`
(voreingestellt `cat.pets`, `cat.gehoert`). Der hintere Teil ist absichtlich
geblieben: er steht im localStorage laufender Installationen, und wer ihn
umbenennt, wirft deren Streicheleinheiten weg.

**Silhouette.** Vollständig hinausgezogen. `bild.js` enthält nur noch die
Regel — Kontur aus Silhouette, Schwanz als Kurve, Kopfdrehung, Beintakt,
Zwischenlager. Umrisse, Posen, Farbnamen und der ganze Schmuck (Halsband,
Wangen, Schleife, Schnarchblasen) kommen als Silhouette herein; ihr `aufsatz()`
liefert, was über dem Körper liegt, und der Kern malt es, ohne zu wissen, was
es ist. Belegt in `test/beispiel/katze.js`. Gegengeprüft: 20736 Einzelbilder
über alle Posen, Stufen, Blickrichtungen und Zeitpunkte, Pixel für Pixel
identisch mit der App.

Dazu kamen drei Kopplungen, die nicht auf der Liste standen:

- **Der Kern sprach selbst.** `"Oh. Hallo."`, `"Für dich. 🎀"` und
  `"Wir zwei sind jetzt was Festes."` standen als deutsche Zeichenketten im
  Controller. Sie sind jetzt die Töpfe `schleife` und `bund`; fehlt der Topf,
  passiert nur das Sichtbare.
- **Die Platzhalter waren aufgezählt.** `{v} {st} {tag} {best} {name}` standen
  als fünf `.replace()` im Kern. Jetzt wird jedes `{wort}` aus dem
  Tageskontext gefüllt — welche es gibt, bestimmt die App.
- **Die vier Wochen steckten in `spielstufe()`.** Tag 4, 10, 18 sind
  `stufen: [4, 10, 18]` geworden, und `n / 6` ist `schwungVoll`. Der Bogen
  eines 28-tägigen Programms ist Belegung, nicht Mechanik.

**Die Konformitätssuite** ist mit umgezogen: `katze`, `bewegung`, `klettern`,
`kein-teleport`, `kein-schwanz-im-nichts`, `spielen`, `verschwinden`,
`naht-app-welt`. Was darin auf den Quelltext der App zeigte — Greps auf
`app.js` und `style.css` —, ist durch Verhalten ersetzt: nicht mehr „steht die
Regel im Stylesheet", sondern „bewegt sich das Bild". Die Lader `welt-laden.js`
und `bild-laden.js` sind nicht mitgekommen; hier gibt es echte ES-Module und
echte Importe. Textchirurgie an Quelldateien kommt in diesem Repo nicht vor.

Beide Zusagen aus `lifetracker/AUDIT.md` prüft jetzt der Kern:

1. *Er erscheint und verschwindet nie aus dem Nichts.* — `verschwinden.test.js`:
   er kommt zu Fuß über den Rand herein, keine Pose zeichnet ein leeres Bild,
   und er wird genau einmal sichtbar.
2. *Seine Spielszenen ändern keine Daten.* — `spielen.test.js`: nach jeder
   Szene steht das Ziel wieder genau so da wie vorher, niemand hat es
   geklickt, und der Kern bekommt gar kein Werkzeug, mit dem er schreiben
   könnte.

### Hero, Mond, Kopf und Vorsatz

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
