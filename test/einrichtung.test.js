/**
 * Die Einrichtung.
 *
 * Zwei Schritte, und geprüft wird vor allem, was sie **nicht** tut: nicht
 * nach Datum und Ort fragen, nicht schreiben, nicht sprechen. Der Ablauf
 * führt und sagt am Ende, was geschrieben werden soll — mehr ist er nicht.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeEinrichtung, SCHRITTE } from "../domaene/einrichtung.js";

const bau = (o) => erzeugeEinrichtung(Object.assign({heute: () => "2026-09-09"}, o));

/** Den ganzen Ablauf durchlaufen. */
function durch(e, name, unterschrift) {
  e.setzen("name", name);
  e.weiter();
  e.setzen("unterschrift", unterschrift === undefined ? name : unterschrift);
  e.weiter();
  return e;
}

test("Zwei Schritte, und Datum und Ort sind keiner davon", () => {
  assert.deepStrictEqual(SCHRITTE, ["name", "vorsatz"]);
});

test("Ohne Namen geht es nicht weiter", () => {
  const e = bau();
  assert.strictEqual(e.stand().fehler, "name-leer");
  assert.strictEqual(e.weiter(), false, "er ist trotzdem weitergegangen");
  assert.strictEqual(e.schritt(), "name");

  e.setzen("name", "   ");
  assert.strictEqual(e.fehler(), "name-leer", "Leerzeichen sind kein Name");

  e.setzen("name", "Kim");
  assert.strictEqual(e.fehler(), null);
  assert.strictEqual(e.weiter(), true);
  assert.strictEqual(e.schritt(), "vorsatz");
});

test("Ob ein Name vergeben ist, weiß nur der Wirt", () => {
  // Der Kern hat die Liste nicht und tut auch nicht so.
  const e = bau({pruefeName: (n) => (n === "Kim" ? "name-vergeben" : null)});
  e.setzen("name", "Kim");
  assert.strictEqual(e.fehler(), "name-vergeben");
  e.setzen("name", "Alex");
  assert.strictEqual(e.fehler(), null);
});

test("Ein zu langer Name wird abgewiesen, nicht abgeschnitten", () => {
  const e = bau({nameMax: 5});
  e.setzen("name", "Konstantin");
  assert.strictEqual(e.fehler(), "name-zu-lang");
  assert.strictEqual(e.stand().name, "Konstantin", "getippt bleibt getippt");
});

test("Ohne Unterschrift kein Vorsatz", () => {
  const e = bau();
  e.setzen("name", "Kim");
  e.weiter();
  assert.strictEqual(e.fehler(), "unterschrift-leer");
  assert.strictEqual(e.weiter(), false);
  assert.strictEqual(e.fertig(), false);
  assert.strictEqual(e.ergebnis(), null, "ein halber Vorsatz ist keiner");

  e.setzen("unterschrift", "Kim");
  assert.strictEqual(e.weiter(), true);
  assert.strictEqual(e.fertig(), true);
});

test("Wie streng unterschrieben wird, ist Haltung — also Konfiguration", () => {
  const locker = bau();
  durch(locker, "Kim", "x");
  assert.strictEqual(locker.fertig(), true, "voreingestellt genügt irgendetwas");

  const streng = bau({unterschrift: "wie-der-name"});
  streng.setzen("name", "Kim");
  streng.weiter();
  streng.setzen("unterschrift", "x");
  assert.strictEqual(streng.fehler(), "unterschrift-passt-nicht");
  streng.setzen("unterschrift", "  kim ");
  assert.strictEqual(streng.fehler(), null, "Groß- und Kleinschreibung zählt nicht");
});

test("Zurückgehen verliert nichts", () => {
  const e = bau();
  e.setzen("name", "Kim");
  e.weiter();
  e.setzen("unterschrift", "Kim");
  assert.strictEqual(e.zurueck(), true);
  assert.strictEqual(e.schritt(), "name");
  assert.strictEqual(e.stand().name, "Kim");
  assert.strictEqual(e.zurueck(), false, "vor dem ersten Schritt ist nichts");
  e.weiter();
  assert.strictEqual(e.stand().unterschrift, "Kim", "die Unterschrift stand noch da");
});

test("Auch aus dem fertigen Zustand kommt man zurück", () => {
  const e = durch(bau(), "Kim");
  assert.strictEqual(e.schritt(), "fertig");
  assert.strictEqual(e.zurueck(), true);
  assert.strictEqual(e.schritt(), "vorsatz");
  assert.strictEqual(e.fertig(), false);
  assert.strictEqual(e.ergebnis(), null);
});

test("Startdatum und Ort werden gesetzt, nicht gefragt", () => {
  const ohneOrt = durch(bau(), "Kim").ergebnis();
  assert.deepStrictEqual(ohneOrt.einstellungen, [
    {schluessel: "start", wert: "2026-09-09", ab: "2026-09-09"},
    {schluessel: "pledge", wert: true, ab: "2026-09-09"}
  ]);

  const mitOrt = durch(bau({ort: () => ({lat: 52.52, lon: 13.4})}), "Kim").ergebnis();
  assert.deepStrictEqual(mitOrt.einstellungen[2],
    {schluessel: "ort", wert: {lat: 52.52, lon: 13.4}, ab: "2026-09-09"});

  // Kennt der Wirt den Ort nicht, bleibt es bei seiner Vorgabe — der Kern
  // erfindet keine Koordinaten.
  assert.strictEqual(durch(bau({ort: () => null}), "Kim").ergebnis().einstellungen.length, 2);
});

test("Die Datenschlüssel sind die aus D1, nicht neu erfundene", () => {
  const r = durch(bau(), "Kim").ergebnis();
  assert.deepStrictEqual(r.einstellungen.map((e) => e.schluessel).sort(),
    ["pledge", "start"]);
  // ab-Semantik: beides gilt ab dem Tag der Unterschrift, nicht ab irgendwann.
  for (const e of r.einstellungen) assert.strictEqual(e.ab, "2026-09-09");
});

test("Der Name kommt getrimmt heraus, aber ungetrimmt zurück", () => {
  const e = durch(bau(), "  Kim  ");
  assert.strictEqual(e.stand().name, "  Kim  ", "im Feld steht, was getippt wurde");
  assert.strictEqual(e.ergebnis().person.name, "Kim", "geschrieben wird der saubere");
});

test("Der Ablauf schreibt nichts — er sagt nur, was zu schreiben wäre", () => {
  // Er bekommt kein Werkzeug dafür und gibt auch keines heraus.
  const e = bau();
  assert.deepStrictEqual(Object.keys(e).sort(), [
    "ergebnis", "fehler", "fertig", "schritt", "schritte", "setzen", "stand",
    "weiter", "zurueck"
  ]);
});

test("Kein Fehler ist ein Satz — alle sind Schlüssel", () => {
  const faelle = [
    [bau(), null],
    [(() => { const x = bau({nameMax: 3}); x.setzen("name", "Konstantin"); return x; })(), null]
  ];
  for (const [e] of faelle) {
    const f = e.fehler();
    if (f === null) continue;
    assert.match(f, /^[a-z-]+$/, "sieht nach Text aus statt nach Schlüssel: " + f);
  }
});
