/**
 * Die Effekt-Auswahl. Nicht jeder Haken löst etwas aus, und nie immer
 * dasselbe: jeder Effekt hat ein `ab` (Kurtag) und teils einen Mindest-Lauf,
 * so ist auch in Woche drei noch etwas dabei, das man vorher nie gesehen hat.
 *
 * Das Repertoire ist Belegung. Hier steht ein kleines, nach dem Vorbild der
 * ersten drei Kurtage der Vier-Wochen-Kur.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeEffekte } from "../fest/effekte.js";
import { fenster, speicher, tagKontext, mitZufall } from "./attrappen.js";

function repertoire(protokoll) {
  const tu = (id) => (el) => protokoll && protokoll.push([id, el]);
  return [
    {id: "welle", ab: 1, nachts: true, tu: tu("welle")},
    {id: "regen", ab: 3, lauf: 3, tu: tu("regen")},
    {id: "nachtlicht", ab: 1, nur: "nacht", tu: tu("nachtlicht")},
    {id: "stille", ab: 6, nachts: true, tu: tu("stille")},
    {id: "sterne", ab: 8, tu: tu("sterne")}
  ];
}

function bau(mehr) {
  const f = fenster();
  return Object.assign({f}, {e: erzeugeEffekte(Object.assign({
    repertoire: repertoire(), speicher: speicher(), fenster: f
  }, mehr))});
}

/** Welche Effekte kommen bei diesem Kontext überhaupt in Frage? */
function moeglich(e, kontext) {
  const s = new Set();
  for (let i = 0; i < 300; i++) e.wahl(5, kontext).forEach((x) => s.add(x.id));
  return [...s].sort();
}

test("Tag 1 und 2: nur die Welle", () => {
  const {e} = bau();
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 1, st: 1, p: "morgen"})), ["welle"]);
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 2, st: 2, p: "tag"})), ["welle"]);
});

test("Tag 3 bringt den Regen — aber nur mit drei Tagen am Stück", () => {
  const {e} = bau();
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 3, st: 3, p: "tag"})), ["regen", "welle"]);
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 3, st: 2, p: "tag"})), ["welle"],
    "nach einem freien Tag regnet es noch nicht");
});

test("Nachts wird nicht gefeiert: nur, was dafür gemacht ist", () => {
  const {e} = bau();
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 3, st: 3, p: "nacht"})), ["nachtlicht", "welle"]);
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 9, st: 9, p: "nacht"})),
    ["nachtlicht", "stille", "welle"]);
  assert.ok(!moeglich(e, tagKontext({tag: 3, st: 3, p: "abend"})).includes("nachtlicht"),
    "das Nachtlicht gibt es nur nachts");
});

test("Welche Effekte nachts erlaubt sind, sagt die Belegung, nicht der Kern", () => {
  // In der App standen "welle" und "stille" als Namen in der Auswahl.
  const {e} = bau({repertoire: [{id: "welle", ab: 1, tu() {}}, {id: "egal", ab: 1, nachts: true, tu() {}}]});
  assert.deepStrictEqual(moeglich(e, tagKontext({tag: 1, p: "nacht"})), ["egal"]);
});

test("In einer Wahl kommt kein Effekt doppelt", () => {
  const {e} = bau();
  const w = e.wahl(5, tagKontext({tag: 9, st: 9, p: "tag"}));
  assert.deepStrictEqual(w.map((x) => x.id).sort(), ["regen", "sterne", "stille", "welle"]);
});

test("Was noch nie kam, kommt zuerst", () => {
  // Die Welle kam schon sechsmal, der Regen noch nie: Gewicht 1/7^0.9 ≈ 0.17
  // gegen 4. Der Regen sollte weit über neun von zehn Mal gewinnen.
  let regen = 0;
  for (let i = 0; i < 200; i++) {
    const {e} = bau({speicher: speicher({"kur.fx": JSON.stringify({welle: 6})})});
    if (e.wahl(1, tagKontext({tag: 3, st: 3, p: "tag"}))[0].id === "regen") regen++;
  }
  assert.ok(regen > 170, "der Regen kam nur " + regen + " von 200 Mal");
});

test("Was gesehen wurde, merkt sich der Speicher — unter dem Schlüssel der App", () => {
  const sp = speicher();
  const {e} = bau({speicher: sp});
  e.wahl(1, tagKontext({tag: 1}));
  assert.deepStrictEqual(JSON.parse(sp.getItem("kur.fx")), {welle: 1},
    "derselbe Schlüssel wie in der App, sonst fängt jede Installation von vorn an");
  const anders = speicher();
  erzeugeEffekte({repertoire: repertoire(), speicher: anders, praefix: "schwein."}).wahl(1, tagKontext({tag: 1}));
  assert.ok(anders.getItem("schwein.fx"), "das Präfix kommt aus der Konfiguration");
});

test("Der erste Haken des Tages: je länger der Lauf, desto mehr", () => {
  const {e} = bau();
  assert.strictEqual(e.anzahl(true, tagKontext({st: 1})), 1);
  assert.strictEqual(e.anzahl(true, tagKontext({st: 6})), 2);
  assert.strictEqual(e.anzahl(true, tagKontext({st: 30})), 3, "nie mehr als drei");
});

test("Jeder weitere Haken: manchmal etwas, meistens nichts", () => {
  const {e} = bau();
  assert.strictEqual(mitZufall(0.1, () => e.anzahl(false, tagKontext({st: 30}))), 1);
  assert.strictEqual(mitZufall(0.5, () => e.anzahl(false, tagKontext({st: 30}))), 0);
});

test("Die Zeremonie spielt die Effekte nacheinander ab, am Element des Hakens", () => {
  const protokoll = [];
  const {e, f} = bau({repertoire: repertoire(protokoll)});
  const haken = {id: "haken"};
  const gewaehlt = e.zeremonie(haken, true, tagKontext({tag: 9, st: 12, p: "tag"}));
  assert.strictEqual(gewaehlt.length, 3, "Lauf 12: drei Effekte");
  f.vor(0);
  assert.strictEqual(protokoll.length, 1, "der erste sofort");
  f.vor(180);
  assert.strictEqual(protokoll.length, 2, "der nächste einen Moment später");
  f.vor(180);
  assert.deepStrictEqual(protokoll.map(([id]) => id), gewaehlt);
  assert.ok(protokoll.every(([, el]) => el === haken));
});

test("Ein Effekt, der scheitert, nimmt die anderen nicht mit", () => {
  const protokoll = [];
  const {e, f} = bau({repertoire: [
    {id: "kaputt", ab: 1, tu() { throw new Error("weg"); }},
    {id: "heil", ab: 1, tu() { protokoll.push("heil"); }}
  ]});
  e.zeremonie({}, true, tagKontext({st: 6}));
  assert.doesNotThrow(() => f.vor(1000));
  assert.deepStrictEqual(protokoll, ["heil"]);
});

test("Ohne Element und ohne Repertoire passiert nichts", () => {
  const {e} = bau({repertoire: []});
  assert.deepStrictEqual(e.zeremonie({}, true, tagKontext()), []);
  assert.deepStrictEqual(bau().e.zeremonie(null, true, tagKontext()), []);
});
