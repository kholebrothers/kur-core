/**
 * Lauf und Kette.
 *
 * Die Kette zeigt den Lauf, und sie wächst auf der Fibonacci-Leiter: am
 * ersten Tag ein Punkt, und der ist voll — denn die Anmeldung zählt.
 */
import test from "node:test";
import assert from "node:assert";
import { LEITER, fibonacciBis, mitUnterschrift, lauf, dabeiIn, kettenFenster, kette }
  from "../domaene/lauf.js";
import { heute, verschiebe, tageZwischen, tagNummer, tagVon } from "../domaene/datum.js";

const H = "2026-09-10";
/** Ein dabei aus einer Liste von Tagen, gezählt ab heute rückwärts: 0 = heute. */
const tage = (...rueck) => {
  const s = new Set(rueck.map((i) => verschiebe(H, -i)));
  return (t) => s.has(t);
};
const bild = (k) => k.map((p) => (p.dabei ? "●" : "○")).join("");

test("Die Leiter ist Fibonacci, ab 1 und ohne doppelte 1", () => {
  assert.deepStrictEqual(LEITER, [1, 2, 3, 5, 8, 13, 21, 34]);
  assert.deepStrictEqual(fibonacciBis(10), [1, 2, 3, 5, 8]);
});

test("Am Tag der Anmeldung: ein Punkt, und der ist voll", () => {
  const dabei = mitUnterschrift(() => false, H);
  assert.strictEqual(lauf(dabei, H), 1, "die Anmeldung zählt als Tag");
  assert.strictEqual(bild(kette(dabei, H)), "●");
});

test("Ohne Unterschrift ist der Tag noch offen, nicht verloren", () => {
  const nichts = () => false;
  assert.strictEqual(lauf(nichts, H), 0);
  assert.strictEqual(bild(kette(nichts, H)), "○", "ein leerer Punkt: heute, noch offen");
});

test("Die Kette springt auf die nächste Stufe, sobald der Lauf die alte sprengt", () => {
  assert.strictEqual(bild(kette(tage(0, 1), H)), "●●");
  assert.strictEqual(bild(kette(tage(0, 1, 2), H)), "●●●");
  assert.strictEqual(bild(kette(tage(0, 1, 2, 3), H)), "●●●●○", "vier Tage: Stufe 5, ein Punkt Weg");
  assert.strictEqual(kettenFenster(tage(0, 1, 2, 3, 4, 5), H), 8);
});

test("Heute steht vorn", () => {
  const k = kette(tage(0, 1, 2), H);
  assert.strictEqual(k[0].tag, H);
  assert.strictEqual(k[0].heute, true);
  assert.strictEqual(k[2].tag, verschiebe(H, -2));
});

test("Ein Leertag beendet den Lauf nicht, zwei schon", () => {
  assert.strictEqual(lauf(tage(0, 2, 3), H), 3, "gestern frei, davor zwei Tage");
  assert.strictEqual(bild(kette(tage(0, 2, 3), H)), "●○●●○", "die Lücke bleibt als leerer Punkt sichtbar");
  assert.strictEqual(lauf(tage(0, 3, 4), H), 1, "zwei Leertage — was davor war, zählt nicht mehr");
});

test("Der laufende Tag zählt erst, wenn etwas drin steht", () => {
  // Morgens um sieben steht der Lauf nicht auf null, nur weil heute noch nichts ist.
  assert.strictEqual(lauf(tage(1, 2, 3), H), 3);
  assert.strictEqual(bild(kette(tage(1, 2, 3), H)), "○●●●○");
});

test("Das Fenster misst die Kalenderspanne, eine Lücke eingeschlossen", () => {
  assert.strictEqual(kettenFenster(tage(0, 1, 3, 4, 5, 6, 7, 8), H), 13, "neun Tage Spanne, eine Lücke");
  assert.strictEqual(kettenFenster(tage(0, 1, 4, 5, 6, 7, 8), H), 2, "zwei Leertage schneiden ab");
  assert.strictEqual(kettenFenster(tage(1, 2, 3, 4, 5, 6, 7, 8), H), 13, "heute offen, davor acht Tage");
});

test("Die Leiter ist oben gedeckelt und austauschbar", () => {
  const alle = () => true;
  assert.strictEqual(kettenFenster(alle, H), 34, "mehr zeigt die Kette nicht");
  assert.strictEqual(kettenFenster(tage(0, 1, 2), H, [7, 14]), 7, "eine andere Leiter, ohne den Kern anzufassen");
});

test("dabeiIn zählt nur, was im Fenster liegt", () => {
  assert.strictEqual(dabeiIn(tage(0, 1, 5), H, 3), 2);
});

test("Datum rechnet lokal, nicht in UTC", () => {
  // 00:30 Uhr am 11. September in Berlin ist in UTC noch der 10.
  const nachMitternacht = new Date(2026, 8, 11, 0, 30);
  assert.strictEqual(heute(nachMitternacht), "2026-09-11");
  assert.strictEqual(tagVon(nachMitternacht), "2026-09-11");
});

test("Über die Zeitumstellung geht kein Tag verloren", () => {
  assert.strictEqual(verschiebe("2026-10-24", 2), "2026-10-26");
  assert.strictEqual(tageZwischen("2026-03-28", "2026-03-30"), 2);
});

test("Der Starttag ist Tag 1", () => {
  assert.strictEqual(tagNummer(H, H), 1);
  assert.strictEqual(tagNummer(H, verschiebe(H, 27)), 28);
});
