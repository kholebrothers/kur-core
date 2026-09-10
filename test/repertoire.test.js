/**
 * Das Repertoire der Vier-Wochen-Kur, als Modul des Kerns.
 *
 * Elf Effekte, gestaffelt über die vier Wochen. Hier wird geprüft, dass sie
 * mit den Schwellen der App kommen, dass jeder etwas Sichtbares tut — und
 * dass keiner etwas anderes anfasst als das Bild.
 */
import test from "node:test";
import assert from "node:assert";
import { repertoireDerKur } from "../fest/repertoire.js";
import { erzeugeEffekte } from "../fest/effekte.js";
import { dokument, element, fenster, speicher, tagKontext } from "./attrappen.js";

function bau() {
  const spur = [];
  const d = dokument(), f = fenster();
  const punkte = [element(), element(), element()];
  const rep = repertoireDerKur({
    dokument: d, fenster: f,
    css: (n) => "farbe" + n,
    konfetti: {
      burst: (x, y, o) => spur.push(["burst", o]),
      burstAt: (el, o) => spur.push(["burstAt", o]),
      rain: () => spur.push(["regen"])
    },
    begleiter: {komm: (el) => spur.push(["komm", el])},
    punkte: () => punkte,
    melden: (t, ms) => spur.push(["meldung", t, ms])
  });
  const el = element({rect: {left: 100, top: 200, width: 60, height: 30}});
  return {rep, spur, d, f, el, punkte, fx: (id) => rep.find((e) => e.id === id)};
}

test("Elf Effekte, mit den Schwellen der App", () => {
  const {rep} = bau();
  const tabelle = Object.fromEntries(rep.map((e) => [e.id, [e.ab, e.lauf || 0, e.nur || (e.nachts ? "auch" : "")]]));
  assert.deepStrictEqual(tabelle, {
    welle: [1, 0, "auch"], regen: [3, 3, ""], kette: [5, 0, ""], sterne: [8, 0, ""],
    katze: [10, 0, ""], funken: [12, 0, ""], feuerwerk: [14, 7, ""], spirale: [18, 0, ""],
    herzen: [21, 0, ""], nachtlicht: [1, 0, "nacht"], stille: [6, 0, "auch"]
  });
});

test("Die Auswahl des Kerns zieht daraus, was die App an diesem Tag zog", () => {
  const {rep} = bau();
  const e = erzeugeEffekte({repertoire: rep, speicher: speicher()});
  const moeglich = (k) => {
    const s = new Set();
    for (let i = 0; i < 300; i++) e.wahl(11, k).forEach((x) => s.add(x.id));
    return [...s].sort();
  };
  assert.deepStrictEqual(moeglich(tagKontext({tag: 1, st: 1})), ["welle"]);
  assert.deepStrictEqual(moeglich(tagKontext({tag: 3, st: 3})), ["regen", "welle"]);
  assert.deepStrictEqual(moeglich(tagKontext({tag: 28, st: 20})),
    ["feuerwerk", "funken", "herzen", "katze", "kette", "regen", "spirale", "sterne", "stille", "welle"]);
  assert.deepStrictEqual(moeglich(tagKontext({tag: 28, st: 20, p: "nacht"})), ["nachtlicht", "stille", "welle"]);
});

test("Die Welle: ein Ring am Haken, der nach dem Ausbreiten wieder geht", () => {
  const {fx, d, f, el} = bau();
  fx("welle").tu(el);
  const ring = d.body.kinder.find((k) => k.className === "fx-welle");
  assert.ok(ring, "ein Ring im Dokument");
  assert.strictEqual(ring.style.left, "130px");
  assert.strictEqual(ring.style.top, "215px");
  f.vor(900);
  assert.ok(!d.body.kinder.includes(ring), "und wieder weg");
});

test("Die Kette: jeder volle Punkt pliegt, einer nach dem anderen", () => {
  const {fx, f, el, punkte} = bau();
  fx("kette").tu(el);
  f.vor(0);
  assert.deepStrictEqual(punkte.map((p) => p.classList.contains("fx-pling")), [true, false, false]);
  f.vor(180);
  assert.ok(punkte.every((p) => p.classList.contains("fx-pling")));
  f.vor(600);
  assert.ok(punkte.every((p) => !p.classList.contains("fx-pling")), "damit es beim nächsten Mal wieder geht");
});

test("Konfetti-Effekte: Sterne, Funken, Feuerwerk, Spirale, Herzen, Regen", () => {
  const {fx, spur, f, el} = bau();
  fx("sterne").tu(el);
  assert.strictEqual(spur.at(-1)[1].form, "stern");
  assert.deepStrictEqual(spur.at(-1)[1].colors, ["farbe--yolk", "#F2D07A", "farbe--flame"], "Farben vom Wirt");
  fx("herzen").tu(el);
  assert.strictEqual(spur.at(-1)[0], "burstAt");
  fx("regen").tu(el);
  assert.deepStrictEqual(spur.at(-1), ["regen"]);
  const vorher = spur.length;
  fx("funken").tu(el); fx("feuerwerk").tu(el); fx("spirale").tu(el);
  f.vor(2000);
  const neu = spur.slice(vorher).filter((s) => s[0] === "burst");
  assert.strictEqual(neu.length, 3 + 3 + 26, "drei Funkenwolken, drei Raketen, 26 Spiralpunkte");
});

test("Der Begleiter kommt vorbei — der eine Effekt, der ihn braucht", () => {
  const {fx, spur, el} = bau();
  fx("katze").tu(el);
  assert.deepStrictEqual(spur.at(-1), ["komm", el]);
});

test("Nachtlicht glimmt, Stille sagt fast nichts", () => {
  const {fx, spur, f, el} = bau();
  fx("nachtlicht").tu(el);
  assert.ok(el.classList.contains("fx-glimm"));
  f.vor(1600);
  assert.ok(!el.classList.contains("fx-glimm"));
  fx("stille").tu(el);
  assert.deepStrictEqual(spur.at(-1), ["meldung", "…", 900]);
});

test("Fehlt dem Wirt ein Werkzeug, bleibt der Effekt still statt zu werfen", () => {
  const d = dokument();
  const rep = repertoireDerKur({dokument: d, fenster: fenster(), css: (n) => n, konfetti: {burst() {}, burstAt() {}, rain() {}}});
  const el = element();
  for (const e of rep) assert.doesNotThrow(() => e.tu(el), e.id);
});

test("Kein Effekt setzt einen Haken: er fasst nur Klassen und Kinder am body an", () => {
  const {rep, d, f, el} = bau();
  const eingabe = element({tag: "input"});
  eingabe.checked = false;
  d.body.appendChild(eingabe);
  for (const e of rep) e.tu(el);
  f.vor(5000);
  assert.strictEqual(eingabe.checked, false);
  assert.deepStrictEqual(d.body.kinder, [eingabe], "alles, was kam, ist wieder gegangen");
});
