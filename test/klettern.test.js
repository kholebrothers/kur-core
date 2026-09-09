/**
 * Klettern und Zoomies — die beiden Bewegungen, bei denen der Begleiter
 * zuletzt doch wieder gesprungen ist, obwohl `begleiter/welt.js` das gerade
 * abschaffen sollte.
 *
 * Die Befunde stammen aus dem Durchgang vom 03.09.2026 in der App und sind
 * hier mit den gemessenen Zahlen festgehalten, damit sie nicht zurückkommen.
 *
 * Was hier zusätzlich geprüft wird: Wände entstehen nicht mehr aus einer
 * Klassenliste, sondern aus `data-katze="wand"`. Ein Block ohne diesen
 * Stempel ist Weg und sonst nichts — auch wenn er hoch genug wäre.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeWelt } from "../begleiter/welt.js";
import { block, dokument, fenster, laufen, groessterVersatz, mitZufall }
  from "./attrappen.js";

function welt(bloecke) {
  return erzeugeWelt({
    dokument: dokument(bloecke),
    fenster: fenster({breite: 1000, hoehe: 800})
  });
}

/** Eine Welt, in der der Begleiter oben auf dem hohen Block steht. */
function amRand(bloecke) {
  const W = welt(bloecke);
  W.messen();
  W.manuell(true);
  W.setzen(500, 120);                      // oben auf dem hohen Block
  W.manuell(false);
  mitZufall(0.01, () => W.streunen());     // < 0.16 wählt den Kletterzweig
  return W;
}

// Hoher Block: x 300..700, y 120..420. Seine Wände reichen von 120 bis 420.
const HOCH = () => block(300, 120, 400, 300, "wand");

test("Er klettert herunter, wenn unten eine Kante liegt", () => {
  const W = amRand([HOCH(), block(180, 424, 400, 40)]);
  const bilder = laufen(W, 1400);

  assert.ok(bilder.some((b) => b.pose === "kante"), "er klettert überhaupt");
  const ende = W.position();
  assert.ok(Math.abs(ende.fy - 424) < 2,
    "er kommt unten auf der Zeile an (steht bei y=" + Math.round(ende.fy) + ")");
});

test("Ohne Boden unter der Wand klettert er gar nicht erst herunter", () => {
  // Derselbe Block, aber unter ihm ist nichts.
  const W = amRand([HOCH()]);
  const bilder = laufen(W, 1400);

  assert.ok(!bilder.some((b) => b.pose === "kante"), "er steigt ins Leere hinab");
  assert.ok(Math.abs(W.position().fy - 120) < 2,
    "er bleibt oben (steht bei y=" + Math.round(W.position().fy) + ")");
});

test("Kein Bild reißt ihn an der Wand nach oben zurück", () => {
  // Der eigentliche Fehler: nach dem Abstieg bekam er die OBERkante des
  // Blocks zugewiesen und wurde im nächsten Bild hinaufgezogen — gemessen
  // y=420 auf y=120, 300 Pixel in einem einzigen Bild.
  for (const bloecke of [[HOCH(), block(180, 424, 400, 40)], [HOCH()]]) {
    const W = amRand(bloecke);
    const {max, wo} = groessterVersatz(laufen(W, 1400));
    assert.ok(max < 12, "er wird versetzt: " + max.toFixed(1) + " px, " + wo);
  }
});

test("Er läuft nicht neben seiner Kante her, um an eine Wand zu kommen", () => {
  // Schmale Zeile links (x 80..200), hoher Block weit rechts (x 400..800).
  // Vorher lief er auf y=200 bis x=400 — 200 Pixel durch die Luft.
  const zeile = block(80, 200, 120, 40);
  const W = welt([zeile, block(400, 150, 400, 300, "wand")]);
  W.messen();
  W.manuell(true);
  W.setzen(140, 200);
  W.manuell(false);
  mitZufall(0.01, () => W.streunen());

  const gehen = laufen(W, 900).filter((b) => b.pose === "walk" && b.fy === 200);
  const weiteste = Math.max(...gehen.map((b) => b.fx));
  assert.ok(weiteste <= 200,
    "er läuft bis x=" + Math.round(weiteste) + ", seine Kante endet bei 200");
});

test("Ohne data-katze=\"wand\" gibt es keine Wand, egal wie hoch der Block ist", () => {
  // Genau die Kopplung, die beim Umzug gefallen ist: früher entschied allein
  // die Höhe, ob ein Block Kletterwände bekommt — und welche Elemente
  // überhaupt in Frage kamen, stand als Liste von zehn App-Klassennamen im
  // Kern. Jetzt entscheidet der Stempel, die Höhe darf nur noch ablehnen.
  const nurWeg = welt([block(300, 120, 400, 300), block(180, 424, 400, 40)]);
  nurWeg.messen();
  assert.strictEqual(nurWeg.landschaft().waende.length, 0,
    "ein hoher Block ohne Stempel ist trotzdem keine Wand");

  const mitWand = welt([block(300, 120, 400, 300, "wand"), block(180, 424, 400, 40)]);
  mitWand.messen();
  assert.strictEqual(mitWand.landschaft().waende.length, 2, "links und rechts");
  assert.ok(mitWand.landschaft().kanten.some((k) => k.y === 120),
    "\"wand\" schließt \"weg\" ein — die Oberkante trägt weiterhin");
});

test("Ein Block ohne data-katze ist gar kein Gelände", () => {
  const W = welt([block(100, 300, 600, 60, ""), block(100, 500, 600, 60)]);
  W.messen();
  const eigene = W.landschaft().kanten.filter((k) => k.el);
  assert.strictEqual(eigene.length, 1, "nur der gestempelte Block zählt");
  assert.strictEqual(eigene[0].y, 500);
});

test("Zoomies sind Rennen, keine Sätze über die halbe Seite", () => {
  const W = welt([
    block(100, 300, 300, 60), block(500, 340, 300, 60), block(200, 460, 400, 60)
  ]);
  W.messen();
  W.manuell(true);
  W.setzen(250, 300);
  W.manuell(false);
  laufen(W, 120);
  W.zoomies();
  const bilder = laufen(W, 900);

  const rennen = bilder.filter((b) => b.pose === "chase");
  assert.ok(rennen.length > 20, "er rennt (Rennbilder: " + rennen.length + ")");
  assert.notStrictEqual(rennen[0].theta, rennen[rennen.length - 1].theta,
    "die Beine laufen mit");

  const {max, wo} = groessterVersatz(bilder);
  assert.ok(max < 20, "ein Bild versetzt ihn um " + max.toFixed(1) + " px: " + wo);
});
