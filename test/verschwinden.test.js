/**
 * Er erscheint und verschwindet nie aus dem Nichts.
 *
 * Das ist die erste der beiden Zusagen aus dem README, und sie wird hier vom
 * Kern geprüft, nicht von der App.
 *
 * Er hat sich früher auf der Stelle ausgeblendet (opacity:0) und ploppte
 * irgendwo anders wieder auf. Und wenn die Welt ihn nach einer geführten Pose
 * übernahm, zog das erste Bild ihn von draußen auf die nächste Blockkante —
 * beobachtet: sitzend bei x=-33, im nächsten Bild liegend bei x=584.
 *
 * Wer das Bild verlässt oder betritt, geht über den Rand.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter, POSEN } from "../begleiter/begleiter.js";
import { erzeugeBild } from "../begleiter/bild.js";
import { erzeugeWelt } from "../begleiter/welt.js";
import { KATZE } from "./beispiel/katze.js";
import { SAETZE } from "./beispiel/saetze.js";
import { element, dokument, fenster, speicher, protokollWelt, tagKontext,
         malen, leinwand } from "./attrappen.js";

const welt = (bloecke) => erzeugeWelt({
  dokument: dokument(bloecke || []),
  fenster: fenster({breite: 1000, hoehe: 800})
});

test("Von draußen kommt er zu Fuß herein, nicht mit einem Sprung", () => {
  const W = welt();
  W.manuell(true);
  W.setzen(-100, 400);         // draußen links, wie nach einem Abgang
  W.manuell(false);            // die Welt übernimmt

  const start = W.position().fx;
  assert.ok(start < 0,
    "er steht beim Übergeben noch draußen, nicht auf der Kante (war " + start + ")");

  let vor = start, groessterSchritt = 0, drin = false;
  for (let i = 0; i < 400; i++) {
    const b = W.tick(1 / 60);
    if (!b) continue;
    groessterSchritt = Math.max(groessterSchritt, Math.abs(b.fx - vor));
    vor = b.fx;
    if (b.fx > 0) drin = true;
  }
  assert.ok(groessterSchritt < 30,
    "kein Bild darf ihn versetzen (größter Schritt: " + groessterSchritt + ")");
  assert.ok(drin, "er kommt auch wirklich an");
});

test("Wer schon im Bild steht, wird nicht an den Rand gezogen", () => {
  const W = welt();
  W.manuell(true);
  W.setzen(500, 400);
  W.manuell(false);
  assert.strictEqual(Math.round(W.position().fx), 500, "mittendrin bleibt mittendrin");
});

test("Keine Pose ist leer — es gibt kein Bild, auf dem er fehlt", () => {
  // Ausblenden hieße: ein Einzelbild ohne Pixel. Das darf es für keine Pose
  // geben, die der Kern überhaupt setzen kann.
  const B = erzeugeBild({silhouette: KATZE, css: (n) => n, fenster: {devicePixelRatio: 1}});
  for (const pose of POSEN) {
    for (const t of [0, 0.7, 2.3, 5.1]) {
      const striche = malen(B, {pose, spiel: 2, theta: t}, t);
      assert.ok(striche.length > 40,
        "die Pose " + pose + " zeichnet bei t=" + t + " nur " + striche.length + " Pixel");
    }
  }
});

test("Er wird einmal sichtbar und bleibt es", () => {
  const d = dokument(), f = fenster();
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: protokollWelt(),
    kontext: () => tagKontext({tag: 20, n: 3}), wirt: {css: (n) => n}
  });
  assert.strictEqual(b.element.hidden, true, "vor dem Start ist er gar nicht da");
  b.start();
  assert.strictEqual(b.element.hidden, false);

  // Und durch tausend Szenenwürfe hindurch bleibt er es. Wer aus dem Bild
  // will, läuft hinaus — er löst sich nicht auf.
  for (let i = 0; i < 200; i++) {
    f.vor(1000);
    assert.strictEqual(b.element.hidden, false, "er ist bei Schritt " + i + " verschwunden");
  }
});

test("Wer hinausgeht, geht über den Rand", () => {
  const d = dokument(), f = fenster({breite: 390, hoehe: 844});
  const w = protokollWelt();
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: w,
    kontext: () => tagKontext({tag: 20, n: 3}), wirt: {css: (n) => n}
  });
  b.start();
  // place() schiebt, die Überblendung dauert — aber das Ziel liegt außerhalb.
  b.abgang(-110, 300, 1100, "sit");
  f.vor(1200);
  assert.deepStrictEqual(w.gesetzt, [-110 + 36, 300 + 56]);
  assert.ok(w.gesetzt[0] < 0, "das Ziel eines Abgangs liegt jenseits des Randes");
});

test("Der Begleiter zeichnet auch dann, wenn die Welt schweigt", () => {
  // Gibt die Welt keine Pose zurück, steht er still — aber er steht da.
  // Früher hing das Zeichnen an ihr, und ein stiller Frame war ein leerer.
  const d = dokument(), f = fenster();
  const c = leinwand();
  /* Der Begleiter baut sich Wurzel, Knopf, Leinwand, Blase — die dritte ist
     die Leinwand, und die schreibt hier mit. */
  let n = 0;
  const doc = Object.assign(Object.create(null), d,
    {createElement: () => (++n === 3 ? c : element())});
  const b = erzeugeBegleiter({
    dokument: doc,
    fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: protokollWelt(),
    kontext: () => tagKontext(), wirt: {css: (n) => n}
  });
  b.start();
  b.zeichneJetzt(16);
  assert.ok(c.striche.length > 40, "nichts gemalt (" + c.striche.length + " Pixel)");
});
