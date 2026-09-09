/**
 * Der Begleiter taut über den Bogen des Programms auf: erst höflich und
 * sitzend, dann entdeckt er seinen Schwanz, fängt ihn, und zuletzt legt er
 * sich auf den Rücken. Diese Tests halten fest, dass die Stufen wechseln —
 * und dass **wo** sie wechseln Sache der App ist, nicht des Kerns.
 *
 * Der Name der Datei ist geblieben, das Tier darin nicht: geprüft wird die
 * Mechanik, gefüttert mit der Beispielbelegung aus test/beispiel/.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter, POSEN } from "../begleiter/begleiter.js";
import { erzeugeBild } from "../begleiter/bild.js";
import { KATZE } from "./beispiel/katze.js";
import { SAETZE } from "./beispiel/saetze.js";
import { dokument, fenster, speicher, protokollWelt, tagKontext, malen, farbzahl }
  from "./attrappen.js";

function bau(ueber, mehr) {
  const d = dokument(), f = fenster();
  return erzeugeBegleiter(Object.assign({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: protokollWelt(),
    kontext: () => (ueber === null ? null : tagKontext(ueber))
  }, mehr));
}

test("Die Stufen wechseln an Tag 4, 10 und 18", () => {
  for (const [tag, erwartet] of [
    [1, 0], [2, 0], [3, 0],
    [4, 1], [5, 1], [9, 1],
    [10, 2], [17, 2],
    [18, 3], [28, 3], [90, 3]
  ]) {
    assert.strictEqual(bau({tag}).stufe(), erwartet, "Tag " + tag);
  }
});

test("Vor dem Start und ohne Person bleibt er auf Stufe 0", () => {
  assert.strictEqual(bau({tag: 1}).stufe(), 0);
  assert.strictEqual(bau(null).stufe(), 0, "niemand da");
});

test("Wo die Stufen liegen, sagt die App — der Kern hat davon keine Meinung", () => {
  // Die vier Wochen sind eine Belegung. Ein Klon ohne diesen Bogen setzt
  // eigene Schwellen, ohne eine Zeile im Kern anzufassen.
  const b = bau({tag: 3}, {stufen: [2, 3]});
  assert.strictEqual(b.stufe(), 2, "zwei Schwellen, beide überschritten");
  assert.strictEqual(bau({tag: 1}, {stufen: [2, 3]}).stufe(), 0);
  assert.strictEqual(bau({tag: 200}, {stufen: []}).stufe(), 0, "keine Schwellen, keine Stufen");
});

test("Was erst später kommt, kommt auch erst später ins Bild", () => {
  // Wangen erst ab Stufe 2, Schleife erst nach zehn Streicheleinheiten.
  // Nicht am Quelltext gemessen, sondern am gemalten Bild: --cat-b ist in
  // dieser Belegung die Farbe von Wangen und Schleife.
  const B = erzeugeBild({silhouette: KATZE, css: (n) => n, fenster: {devicePixelRatio: 1}});
  assert.strictEqual(farbzahl(malen(B, {spiel: 1}), "--cat-b"), 0, "Stufe 1 hat noch keine Wangen");
  assert.strictEqual(farbzahl(malen(B, {spiel: 2}), "--cat-b"), 2, "ab Stufe 2 zwei Wangen");
  assert.strictEqual(farbzahl(malen(B, {spiel: 0, schleife: true}), "--cat-b"), 5,
    "die Schleife hängt am Streicheln, nicht an der Stufe");
});

test("Die Schleife ist verdient, nicht abgesessen", () => {
  const b = bau({tag: 1}, {schleifeAb: 3});
  assert.ok(!b.element.classList.contains("has-bow"));
  b.streicheln(); b.streicheln();
  assert.ok(!b.element.classList.contains("has-bow"), "zwei reichen nicht");
  b.streicheln();
  assert.ok(b.element.classList.contains("has-bow"), "drei schon");
});

test("Der Kern spricht selbst kein Wort — jeder Satz kommt aus der Belegung", () => {
  const b = bau({tag: 28, n: 0, st: 4, best: 9, vtext: " Zum Beispiel Wasser."});
  const gesagt = new Set();
  for (let i = 0; i < 200; i++) gesagt.add(b.satz("leer"));
  gesagt.delete("");
  assert.ok(gesagt.size > 5, "aus dem Topf kommt Auswahl (" + gesagt.size + ")");
  const alle = [...gesagt].join(" ");
  assert.ok(!/\{\w+\}/.test(alle), "jeder Platzhalter ist gefüllt: " + alle.slice(0, 120));
  assert.ok([...gesagt].some((s) => s.includes("Zum Beispiel Wasser.")), "{v} kommt aus dem Kontext");

  // Ohne Topf schweigt er, statt sich etwas auszudenken.
  const stumm = bau({tag: 28}, {texte: {}});
  assert.strictEqual(stumm.satz("leer"), "");
});

test("Ein Satz gilt erst ab seinem Tag", () => {
  const frueh = bau({tag: 1});
  const spaet = bau({tag: 29});
  const zaehle = (b, n) => {
    const s = new Set();
    for (let i = 0; i < 400; i++) s.add(b.satz(n));
    s.delete("");
    return s;
  };
  assert.ok(zaehle(spaet, "satt").size > zaehle(frueh, "satt").size,
    "am Ende kennt er mehr Sätze als am Anfang");
});

test("Die Silhouette kennt jede Pose, die der Kern setzt", () => {
  for (const p of POSEN) assert.ok(KATZE.posen[p], "Pose fehlt: " + p);
});
