/**
 * Der Tageskontext ist, was der Begleiter und die Effekt-Auswahl vom Tag
 * wissen: welcher Kurtag, wie viele am Stück, wie viel heute schon steht,
 * welche Tageszeit. Die App baute ihn aus Globalen; hier wird er aus dem
 * gebaut, was hineingereicht wird.
 *
 * Geprüft wird vor allem der Anfang: die ersten drei Kurtage.
 */
import test from "node:test";
import assert from "node:assert";
import { tageskontext } from "../domaene/tageskontext.js";
import { besterLauf, mitUnterschrift } from "../domaene/lauf.js";
import { verschiebe } from "../domaene/datum.js";
import { um } from "./attrappen.js";

const START = "2026-09-08";
const aus = (...tage) => {
  const s = new Set(tage);
  return (t) => s.has(t);
};

function kontext(heute, dabeiTage, mehr) {
  return tageskontext(Object.assign({
    jetzt: um(heute, 10), start: START, seit: START, name: "Kim",
    dabei: mitUnterschrift(aus(...dabeiTage), START),
    anzahl: (t) => (dabeiTage.includes(t) ? 1 : 0)
  }, mehr));
}

test("Tag 1, gerade unterschrieben: der Tag zählt schon", () => {
  const c = kontext(START, []);
  assert.strictEqual(c.tag, 1);
  assert.strictEqual(c.st, 1, "die Anmeldung zählt");
  assert.strictEqual(c.n, 0, "eingetragen ist noch nichts");
  assert.strictEqual(c.gesternLeer, false, "gestern war sie noch gar nicht da");
  assert.strictEqual(c.name, "Kim");
  assert.strictEqual(c.p, "morgen");
});

test("Tag 2, noch nichts eingetragen: gestern hat gezählt", () => {
  const c = kontext("2026-09-09", []);
  assert.strictEqual(c.tag, 2);
  assert.strictEqual(c.st, 1, "heute ist offen, der Lauf steht noch");
  assert.strictEqual(c.gesternLeer, false);
});

test("Tag 3, zwei Tage am Stück und heute dabei", () => {
  const c = kontext("2026-09-10", ["2026-09-09", "2026-09-10"]);
  assert.strictEqual(c.tag, 3);
  assert.strictEqual(c.st, 3);
  assert.strictEqual(c.n, 1);
  assert.strictEqual(c.best, 3);
});

test("Tag 3 nach einem freien Tag: gestern war leer, der Lauf hält", () => {
  const c = kontext("2026-09-10", []);
  assert.strictEqual(c.gesternLeer, true);
  assert.strictEqual(c.st, 1, "ein Leertag beendet nichts");
});

test("Vor dem Start und am Starttag ist es Tag 1, nie Tag 0", () => {
  assert.strictEqual(kontext("2026-09-07", []).tag, 1);
});

test("Tageszeit und Nachttiefe kommen aus dem Sonnenstand am Ort", () => {
  const nacht = kontext("2026-09-10", [], {jetzt: um("2026-09-10", 23)});
  assert.strictEqual(nacht.p, "nacht");
  assert.ok(nacht.tiefe > 0 && nacht.tiefe < 1);
  assert.strictEqual(kontext("2026-09-10", [], {jetzt: um("2026-09-10", 14)}).tiefe, 0);
});

test("Den Vorschlag macht der Wirt; der Kontext reicht ihn nur durch", () => {
  const c = kontext("2026-09-10", [], {vorschlag: () => ({v: "wasser", vtext: " Ein Glas Wasser?"})});
  assert.strictEqual(c.v, "wasser");
  assert.strictEqual(c.vtext, " Ein Glas Wasser?");
  const ohne = kontext("2026-09-10", []);
  assert.strictEqual(ohne.v, null);
  assert.strictEqual(ohne.vtext, "");
});

test("Was die App sonst noch braucht, hängt sie selbst an", () => {
  const c = kontext("2026-09-10", [], {mehr: () => ({sieben: 4})});
  assert.strictEqual(c.sieben, 4);
});

test("Der beste Lauf ist der längste ohne Lücke", () => {
  const H = "2026-09-10";
  const d = (...rueck) => aus(...rueck.map((i) => verschiebe(H, -i)));
  assert.strictEqual(besterLauf(d(), H), 0);
  assert.strictEqual(besterLauf(d(0, 1, 2), H), 3);
  assert.strictEqual(besterLauf(d(0, 2, 3, 4, 5), H), 4, "der alte Lauf war länger");
  assert.strictEqual(besterLauf(d(0, 1, 200, 201, 202), H), 2, "was vor dem Fenster liegt, zählt nicht");
});
