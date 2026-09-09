/**
 * Die Naht zwischen Begleiter und Welt.
 *
 * Zwei Fahrer bewegen dasselbe Tier: der Begleiter schiebt es mit einer
 * Überblendung (place(), 1100 ms), die Welt setzt es Bild für Bild.
 * Dazwischen liegt eine Lücke, die kein Test sah, weil beide Seiten einzeln
 * geprüft wurden: place() setzt `pos` und die Weltposition sofort auf das
 * Ziel, sichtbar ist er dort erst 1100 ms später.
 *
 * Übernimmt die Welt in dieser Lücke, setzt das nächste Bild
 * transitionDuration auf 0 und stellt ihn an ihre Zahl — er verschwindet
 * mitten auf der Seite und taucht am Rand wieder auf. Genau das ist der
 * gemeldete "Teleport von A nach B".
 *
 * Während einer Fahrt führt deshalb der Begleiter, und erst an deren Ende
 * erfährt die Welt, wo er steht.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter } from "../begleiter/begleiter.js";
import { KATZE } from "./beispiel/katze.js";
import { SAETZE } from "./beispiel/saetze.js";
import { element, dokument, fenster, speicher, protokollWelt, tagKontext }
  from "./attrappen.js";

function bau(bloecke) {
  const d = dokument(bloecke || []);
  const f = fenster({breite: 390, hoehe: 844});
  const w = protokollWelt();
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: w,
    kontext: () => tagKontext({tag: 20, n: 3}),
    wirt: {css: (n) => n}
  });
  return {b, f, w};
}

test("während er hinausläuft, übernimmt die Welt nicht", () => {
  const {b, f, w} = bau();
  b.abgang(-110, 300, 1100, "sit");     // er läuft nach links hinaus
  f.vor(400);                           // mittendrin ...
  b.komm(null);                         // ... hakt jemand etwas ab: pose("sit")

  assert.strictEqual(w.manuellStand, true,
    "die Welt hat mitten in der Fahrt übernommen — hier springt er");
});

test("die Welt erfährt die Endstelle erst, wenn er dort ist", () => {
  const {b, f, w} = bau();
  w.gesetzt = null;
  b.abgang(-110, 300, 1100, "sit");
  f.vor(400);

  assert.strictEqual(w.gesetzt, null, "die Welt kannte das Ziel, bevor er dort war");
});

test("am Ende der Fahrt wird an der richtigen Stelle übergeben", () => {
  const {b, f, w} = bau();
  b.abgang(-110, 300, 1100, "sit");
  f.vor(1200);

  assert.deepStrictEqual(w.gesetzt, [-110 + 36, 300 + 56],
    "die Welt wurde nicht oder falsch übergeben");
  assert.strictEqual(w.manuellStand, false, "nach der Fahrt darf die Welt wieder führen");
});

test("eine Fahrt ohne Dauer übergibt sofort", () => {
  const {b, f, w} = bau();
  b.abgang(-110, 300, 0, "sit");
  f.vor(1);

  assert.deepStrictEqual(w.gesetzt, [-110 + 36, 300 + 56]);
  assert.strictEqual(w.manuellStand, false);
});

test("der Wächter urteilt nicht über eine laufende Fahrt", () => {
  const {b, f} = bau();
  b.abgang(-110, 300, 1100, "sit");
  f.vor(400);
  b.wachen();                           // pos sagt -110, sichtbar ist er drin

  assert.strictEqual(b.poseJetzt(), "abgang",
    "der Wächter hat eine Fahrt abgebrochen, die er nicht beurteilen kann");
});

/* Der Weg aus dem Versteck ist der Fall aus dem Bugreport: er wartet hinter
   einem Block, kommt seitlich hervor — und übergab dabei an die Welt,
   während die Überblendung noch lief. */
test("nach dem Versteck übernimmt die Welt dort, wo er steht", () => {
  const wand = element({daten: {katze: "wand"},
                        rect: {left: 150, top: 200, width: 200, height: 200}});
  const {b, f, w} = bau([wand]);
  assert.ok(b.spiele.verstecken(), "er findet einen Block");

  f.vor(600);                           // noch unterwegs dahinter
  assert.strictEqual(w.manuellStand, true, "während der Fahrt führt der Begleiter");

  /* Die Attrappenuhr feuert je Schritt nur, was beim Schritt schon
     eingetragen war — die Versteck-Kette trägt sich unterwegs selbst nach.
     Also in Sekundenschritten. */
  for (let i = 0; i < 40; i++) f.vor(1000);   // warten, hervorkommen, übergeben
  assert.strictEqual(w.manuellStand, false, "am Ende führt wieder die Welt");

  /* Vor jeder Übergabe muss die Welt erfahren haben, wo er steht. Übergeben
     ohne vorheriges Absetzen heißt: sie rechnet mit einer alten Stelle und
     reißt ihn im nächsten Bild dorthin. */
  w.spur.forEach((e, i) => {
    if (e !== "manuell:false") return;
    const davor = w.spur.slice(0, i).filter((x) => !x.startsWith("manuell:")).pop();
    assert.strictEqual(davor, "setzen",
      "übergeben, ohne ihn vorher abzusetzen (Spur: " + w.spur.join(" ") + ")");
  });
});

test("Die Größe des Kastens kommt aus der Welt, nicht aus einer Konstante", () => {
  // Der Begleiter rechnet seinen Fußpunkt aus W.breite/W.hoehe. Ein anderes
  // Tier ist anders groß — stünde hier eine 72, wäre es um die Differenz
  // versetzt.
  const d = dokument(), f = fenster();
  const w = protokollWelt();
  w.breite = 100; w.hoehe = 80;
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: w,
    kontext: () => tagKontext(), wirt: {css: (n) => n}
  });
  b.abgang(-110, 300, 0, "sit");
  f.vor(1);
  assert.deepStrictEqual(w.gesetzt, [-110 + 50, 300 + 80]);
});
