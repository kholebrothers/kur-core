/**
 * Was bei einem Haken passiert.
 *
 * Der erste am Tag ist ein Pieks, der zwölfte ein Fest; wer etwas zum
 * ersten Mal macht oder nach langer Pause wiederkommt, bekommt obendrauf
 * etwas; runde Zahlen am Tag haben ihren eigenen Moment — einmal, nicht bei
 * jedem Klick. Dazu wählt die Effekt-Auswahl, und der Begleiter freut sich.
 *
 * Geprüft wird die Reihenfolge und was ausgelöst wird, mit Attrappen für
 * alles, was sichtbar ist.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeFeier, stufe } from "../fest/feier.js";
import { MELDUNGEN } from "./beispiel/meldungen.js";
import { fenster, tagKontext } from "./attrappen.js";

function bau(mehr) {
  const spur = [];
  const f = fenster();
  const feier = erzeugeFeier(Object.assign({
    fenster: f,
    meldungen: MELDUNGEN,
    konfetti: {
      zing: (el, n, extra) => { spur.push(["zing", n, extra]); return Math.min(1, Math.max(0, (n - 1 + extra) / 11)); },
      rain: () => spur.push(["regen"])
    },
    effekte: {zeremonie: (el, erst) => { spur.push(["zeremonie", erst]); return []; }},
    begleiter: {
      cheer: (n) => spur.push(["cheer", n]),
      say: (t) => spur.push(["sagt", t]),
      satz: (topf) => "(" + topf + ")"
    },
    melden: (t, ms) => spur.push(["meldung", t, ms]),
    buzz: (m) => spur.push(["buzz", m]),
    blitz: () => spur.push(["blitz"])
  }, mehr));
  return {feier, spur, f};
}
const arten = (spur, art) => spur.filter((s) => s[0] === art);

test("Der erste Haken des Tages: der Tag zählt, und die Karte blitzt", () => {
  const {feier, spur} = bau();
  const r = feier.haken({}, {n: 1, kontext: tagKontext({tag: 1, st: 1}), heute: "2026-09-10"});
  assert.deepStrictEqual(arten(spur, "meldung"), [["meldung", "Der Tag zählt.", 3600]]);
  assert.strictEqual(arten(spur, "blitz").length, 1);
  assert.strictEqual(r.extra, 2, "am Anfang zwei obendrauf");
  assert.deepStrictEqual(arten(spur, "zeremonie"), [["zeremonie", true]]);
});

test("Die Reihenfolge ist die der App: Stoß, Auswahl, Begleiter, Meilenstein", () => {
  const {feier, spur} = bau();
  feier.haken({}, {n: 1, kontext: tagKontext({tag: 3, st: 3}), heute: "2026-09-10"});
  const folge = spur.map((s) => s[0]).filter((a) => ["zing", "zeremonie", "cheer"].includes(a));
  assert.deepStrictEqual(folge, ["zing", "zeremonie", "cheer"]);
});

test("Der Lauf macht den ersten Haken größer — ab einer Woche regnet es", () => {
  const drei = bau();
  const r3 = drei.feier.haken({}, {n: 1, kontext: tagKontext({st: 3}), heute: "2026-09-10"});
  assert.strictEqual(r3.extra, 1.5);
  assert.deepStrictEqual(arten(drei.spur, "meldung")[0][1], "Der Tag zählt. 3 am Stück.");
  assert.strictEqual(arten(drei.spur, "regen").length, 0);

  const woche = bau();
  const r9 = woche.feier.haken({}, {n: 1, kontext: tagKontext({st: 9}), heute: "2026-09-10"});
  assert.strictEqual(r9.extra, 4.5);
  assert.deepStrictEqual(arten(woche.spur, "meldung")[0][1], "9 Tage am Stück. Eine ganze Woche. 🔥");
  assert.strictEqual(arten(woche.spur, "regen").length, 1);

  const lang = bau();
  assert.strictEqual(lang.feier.haken({}, {n: 1, kontext: tagKontext({st: 40}), heute: "2026-09-10"}).extra, 6,
    "nie mehr als sechs");
});

test("Jeder weitere Haken ist leise: kein Blitz, keine Meldung", () => {
  const {feier, spur} = bau();
  const r = feier.haken({}, {n: 2, kontext: tagKontext({st: 9}), heute: "2026-09-10"});
  assert.strictEqual(r.extra, 0);
  assert.strictEqual(arten(spur, "meldung").length, 0);
  assert.strictEqual(arten(spur, "blitz").length, 0);
  assert.deepStrictEqual(arten(spur, "zeremonie"), [["zeremonie", false]]);
  assert.deepStrictEqual(arten(spur, "cheer"), [["cheer", 2]]);
});

test("Zum ersten Mal: Regen, eine Meldung, und der Begleiter sagt was dazu", () => {
  const {feier, spur} = bau();
  const r = feier.haken({}, {n: 2, kontext: tagKontext({st: 5}), heute: "2026-09-10", seit: -1, vorher: true});
  assert.strictEqual(r.extra, 6);
  assert.deepStrictEqual(arten(spur, "meldung")[0].slice(1), ["Zum ersten Mal. 🌱", 3400]);
  assert.strictEqual(arten(spur, "regen").length, 1);
  assert.deepStrictEqual(arten(spur, "sagt")[0], ["sagt", "(neu)"]);
});

test("Wer ganz neu ist, bekommt kein 'zum ersten Mal' — alles ist das erste Mal", () => {
  const {feier, spur} = bau();
  feier.haken({}, {n: 2, kontext: tagKontext(), heute: "2026-09-10", seit: -1, vorher: false});
  assert.strictEqual(arten(spur, "meldung").length, 0);
});

test("Nach langer Pause wieder da: die Pause steht in der Meldung", () => {
  const kurz = bau();
  kurz.feier.haken({}, {n: 2, kontext: tagKontext(), heute: "2026-09-10", seit: 6, vorher: true});
  assert.strictEqual(arten(kurz.spur, "meldung").length, 0, "sechs Tage sind keine Pause");

  const woche = bau();
  const r = woche.feier.haken({}, {n: 2, kontext: tagKontext(), heute: "2026-09-10", seit: 9, vorher: true});
  assert.strictEqual(r.extra, 4);
  assert.strictEqual(arten(woche.spur, "meldung")[0][1], "Lange nicht mehr. Schön. 🍃");
  assert.deepStrictEqual(arten(woche.spur, "sagt")[0], ["sagt", "(zurueck)"]);

  const lang = bau();
  lang.feier.haken({}, {n: 2, kontext: tagKontext(), heute: "2026-09-10", seit: 30, vorher: true});
  assert.strictEqual(arten(lang.spur, "meldung")[0][1], "Nach 30 Tagen wieder da. 👋");
});

test("Das Seltenere hat Vorrang: wer nach der Pause wiederkommt, liest das — nicht 'der Tag zählt'", () => {
  // In der App kamen beide Meldungen nacheinander, und die zweite ersetzte
  // die erste. Wer nach zwei Wochen mit dem ersten Haken des Tages
  // zurückkam — der häufigste Fall —, hat das Willkommen nie gesehen.
  const {feier, spur} = bau();
  const r = feier.haken({}, {n: 1, kontext: tagKontext({st: 1}), heute: "2026-09-10", seit: 12, vorher: true});
  assert.deepStrictEqual(arten(spur, "meldung").map((m) => m[1]), ["Lange nicht mehr. Schön. 🍃"]);
  assert.strictEqual(r.extra, 4 + 2, "der erste Haken zählt trotzdem obendrauf");
  assert.strictEqual(arten(spur, "blitz").length, 1, "und die Karte blitzt trotzdem");
  assert.deepStrictEqual(arten(spur, "buzz"), [["buzz", [10, 50, 18]]], "vibriert wird wie beim Wiederkommen");
});

test("Runde Zahlen: einmal am Tag, nicht bei jedem Klick", () => {
  const {feier, spur} = bau();
  const k = tagKontext({st: 3});
  feier.haken({}, {n: 5, kontext: k, heute: "2026-09-10"});
  feier.haken({}, {n: 5, kontext: k, heute: "2026-09-10"});           // abgehakt, wieder angehakt
  assert.deepStrictEqual(arten(spur, "meldung").map((m) => m[1]), ["Fünf. Heute hast du Lust. 🌤"]);
  feier.haken({}, {n: 5, kontext: k, heute: "2026-09-11"});
  assert.strictEqual(arten(spur, "meldung").length, 2, "am nächsten Tag wieder");
});

test("Zwanzig: zweimal Regen, der zweite etwas später", () => {
  const {feier, spur, f} = bau();
  feier.haken({}, {n: 20, kontext: tagKontext(), heute: "2026-09-10"});
  assert.strictEqual(arten(spur, "regen").length, 1);
  f.vor(500);
  assert.strictEqual(arten(spur, "regen").length, 2);
});

test("Vibriert wird einmal: mit dem Muster des Anlasses, sonst nach der Stärke des Stoßes", () => {
  const leise = bau();
  leise.feier.haken({}, {n: 3, kontext: tagKontext(), heute: "2026-09-10"});
  assert.deepStrictEqual(arten(leise.spur, "buzz"), [["buzz", 8]]);

  const erster = bau();
  erster.feier.haken({}, {n: 1, kontext: tagKontext({st: 1}), heute: "2026-09-10"});
  assert.deepStrictEqual(arten(erster.spur, "buzz"), [["buzz", [10, 50, 14]]]);
});

test("Fehlt ein Teil beim Wirt, fehlt nur dieser Teil", () => {
  const {feier} = bau({begleiter: null, melden: null, buzz: null, blitz: null, meldungen: {}});
  assert.doesNotThrow(() => feier.haken({}, {n: 1, kontext: tagKontext({st: 9}), heute: "2026-09-10",
    seit: 30, vorher: true}));
});

test("Die Stufe ist der größte Eintrag, den der Wert noch erreicht", () => {
  const liste = [{ab: 1, t: "a"}, {ab: 7, t: "b"}, {ab: 14, t: "c"}];
  assert.strictEqual(stufe(liste, 0), null);
  assert.strictEqual(stufe(liste, 1).t, "a");
  assert.strictEqual(stufe(liste, 13).t, "b");
  assert.strictEqual(stufe(liste, 99).t, "c");
  assert.strictEqual(stufe(undefined, 5), null);
});
