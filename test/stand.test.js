/**
 * Der Stand, und was gemeinsam heißt.
 */
import test from "node:test";
import assert from "node:assert";
import { personenAus, daAm, gemeinsamAm, gemeinsamerLauf } from "../domaene/stand.js";
import { lauf } from "../domaene/lauf.js";

const H = "2026-09-10";
const stand = (ueber) => Object.assign({
  people: [
    {id: "pkim", name: "Kim", created_at: Date.UTC(2026, 8, 7, 10)},
    {id: "palex", name: "Alex", created_at: Date.UTC(2026, 8, 9, 10)}
  ],
  settings: {
    pkim: {pledge: {wert: true, ab: "2026-09-07"}},
    palex: {pledge: {wert: true, ab: "2026-09-09"}}
  },
  log: {}
}, ueber);

test("Dabei ist, wer etwas eingetragen hat — oder an dem Tag unterschrieb", () => {
  const [kim, alex] = personenAus(stand({log: {"2026-09-08": {pkim: {wasser: true}}}}));
  assert.strictEqual(kim.dabei("2026-09-07"), true, "Unterschrift");
  assert.strictEqual(kim.dabei("2026-09-08"), true, "Eintrag");
  assert.strictEqual(kim.dabei("2026-09-09"), false);
  assert.strictEqual(alex.dabei("2026-09-09"), true);
  assert.strictEqual(kim.seit, "2026-09-07");
});

test("Was zählt, kann die App bestimmen", () => {
  const s = stand({log: {[H]: {pkim: {notiz: "hm"}}}});
  assert.strictEqual(personenAus(s)[0].dabei(H), true, "voreingestellt zählt alles");
  const nurHabits = (e) => !!e && Object.keys(e).some((k) => k !== "notiz");
  assert.strictEqual(personenAus(s, nurHabits)[0].dabei(H), false);
});

test("Wer später kommt, macht die Tage davor nicht unvollständig", () => {
  const p = personenAus(stand({log: {"2026-09-08": {pkim: {wasser: true}}}}));
  assert.deepStrictEqual(daAm(p, "2026-09-08").map((x) => x.name), ["Kim"]);
  assert.strictEqual(gemeinsamAm(p, "2026-09-08"), true, "an dem Tag war Kim allein da, und dabei");
});

test("Gemeinsam zählt erst, wenn alle dabei sind", () => {
  const log = {
    "2026-09-08": {pkim: {wasser: true}},
    "2026-09-09": {pkim: {wasser: true}},
    [H]: {pkim: {wasser: true}}
  };
  const p = personenAus(stand({log}));
  assert.strictEqual(gemeinsamAm(p, H), false, "Alex fehlt heute noch");
  assert.strictEqual(gemeinsamerLauf(p, H), 3, "heute offen; 9., 8., 7. waren gemeinsam");

  log[H].palex = {luft: true};
  const p2 = personenAus(stand({log}));
  assert.strictEqual(gemeinsamerLauf(p2, H), 4);
  assert.strictEqual(lauf(p2[0].dabei, H), 4, "und Kims eigener Lauf läuft mit");
});

test("Der gemeinsame Lauf verzeiht keinen Leertag", () => {
  const log = {[H]: {pkim: {a: true}, palex: {a: true}}, "2026-09-08": {pkim: {a: true}}};
  const p = personenAus(stand({log}));
  assert.strictEqual(gemeinsamerLauf(p, H), 1, "am 9. fehlte Kim");
});

test("Ohne Leute ist nichts gemeinsam", () => {
  assert.strictEqual(gemeinsamerLauf([], H), 0);
  assert.strictEqual(gemeinsamAm([], H), false);
});
