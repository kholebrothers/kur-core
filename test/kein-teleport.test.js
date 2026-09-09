/**
 * Niemand versetzt den Begleiter.
 *
 * Er darf gehen, rennen, springen, klettern — aber er darf nie in einem
 * einzigen Bild woanders stehen. Zwei Wege dorthin waren noch offen:
 *
 *   1. Eine Ruhepose räumt beim Übernehmen den Heimweg weg. Der Begleiter
 *      ruft erst manuell(false) — die Welt plant den Weg zurück — und dann
 *      anhalten(), das genau diesen Plan wieder wegnimmt. Übrig blieb das
 *      harte `Z.fy = Z.kante.y` im nächsten Bild: von draußen mitten ins
 *      Bild, in einem Sprung ohne Sprung.
 *   2. Die Kante unter ihm wechselt. messen() bindet die Kanten neu; findet
 *      sich die alte nicht wieder, bekommt er die nächstgelegene — und wurde
 *      bisher im selben Bild dorthin gezogen.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeWelt } from "../begleiter/welt.js";
import { block, dokument, fenster, laufen, groessterVersatz } from "./attrappen.js";

function welt(bloecke) {
  const f = fenster({breite: 1000, hoehe: 800});
  return {W: erzeugeWelt({dokument: dokument(bloecke), fenster: f}), f};
}

/* Gemessen wird ab der Stelle, an der er vorher stand — der Ruck steckt
   genau zwischen dem letzten gemalten Bild und dem ersten der Welt. */
const abHier = (W, n) => [W.position()].concat(laufen(W, n));

test("Nach einer Ruhepose geht er herein, statt hereingesetzt zu werden", () => {
  const {W} = welt([block(100, 300, 600, 60)]);
  W.messen();
  W.manuell(true);
  W.setzen(-10, 400);          // gerade links hinausgelaufen
  W.manuell(false);            // Ruhepose: erst übernimmt die Welt ...
  W.anhalten();                // ... und dann räumt die Ruhepose den Plan

  const {max, wo} = groessterVersatz(abHier(W, 900));
  assert.ok(max < 20, "ein Bild versetzt ihn um " + max.toFixed(1) + " px: " + wo);
  assert.ok(W.position().fx > 0, "er kommt trotzdem an (x=" + Math.round(W.position().fx) + ")");
});

test("Wechselt die Kante unter ihm, geht oder springt er hin", () => {
  const karte = block(100, 200, 400, 60);
  const {W} = welt([karte]);
  W.messen();
  W.manuell(true);
  W.setzen(300, 200);          // er steht auf dem Block
  W.manuell(false);
  laufen(W, 30);

  // Der Block rutscht aus dem messbaren Bereich — seine Kante gibt es nicht
  // mehr, übrig bleibt der Fensterboden bei y = 724.
  karte.schieben(900);
  W.messen();

  const {max, wo} = groessterVersatz(abHier(W, 900));
  assert.ok(max < 20, "ein Bild versetzt ihn um " + max.toFixed(1) + " px: " + wo);
  assert.ok(Math.abs(W.position().fy - 724) < 2,
    "er kommt auf dem Fensterboden an (y=" + Math.round(W.position().fy) + ")");
});

test("Beim Scrollen folgt er seiner Kante, ohne zu springen", () => {
  // Kleine Verschiebungen sind kein Kantenwechsel, sondern die Seite unter
  // ihm. Da geht er nicht neu los, da bleibt er einfach stehen.
  const karte = block(100, 200, 400, 60);
  const {W} = welt([karte]);
  W.messen();
  W.manuell(true);
  W.setzen(300, 200);
  W.manuell(false);

  const bilder = [W.position()];
  for (let i = 0; i < 240; i++) {
    if (i % 6 === 0) { karte.schieben(4); W.messen(); }
    const b = W.tick(1 / 60);
    if (b) bilder.push(b);
  }
  const {max, wo} = groessterVersatz(bilder);
  assert.ok(max < 20, "ein Bild versetzt ihn um " + max.toFixed(1) + " px: " + wo);
  assert.ok(Math.abs(W.position().fy - karte.getBoundingClientRect().top) < 26,
    "er bleibt auf dem Block (y=" + Math.round(W.position().fy) + ")");
});

test("Scrollt sein Block aus dem Bild, lässt er ihn los statt mitzufahren", () => {
  // Mitgetragen stand er bei y=-141, also oberhalb des Fensters, und tauchte
  // Sekunden später irgendwo wieder auf.
  const karte = block(100, 400, 400, 60);
  const {W, f} = welt([karte]);
  W.messen();
  W.manuell(true);
  W.setzen(300, 400);
  W.manuell(false);
  laufen(W, 10);

  const bilder = [W.position()];
  for (let i = 0; i < 60; i++) {
    f.scrollen(12, [karte]);
    const b = W.tick(1 / 60);
    if (b) bilder.push(b);
  }
  bilder.push(...laufen(W, 600));

  const hoch = Math.min(...bilder.map((b) => b.fy));
  assert.ok(hoch > 0, "er wurde aus dem Bild getragen (y=" + Math.round(hoch) + ")");
  const {max, wo} = groessterVersatz(bilder);
  assert.ok(max < 20, "ein Bild versetzt ihn um " + max.toFixed(1) + " px: " + wo);
});
