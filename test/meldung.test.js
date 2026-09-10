/**
 * Die Meldung: fährt hoch, bleibt eine Weile, geht. Eine neue ersetzt die
 * alte, statt sich hinten anzustellen — und nimmt deren Uhr mit.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeMeldung } from "../fest/meldung.js";
import { element, fenster } from "./attrappen.js";

test("Sie zeigt sich, und nach der Zeit geht sie wieder", () => {
  const el = element(), f = fenster();
  const m = erzeugeMeldung({element: el, fenster: f});
  assert.ok(el.classList.contains("fx-meldung"));
  m.zeigen("Der Tag zählt.", 3600);
  assert.strictEqual(el.textContent, "Der Tag zählt.");
  assert.ok(el.classList.contains("fx-zeigt"));
  f.vor(3599);
  assert.ok(el.classList.contains("fx-zeigt"));
  f.vor(1);
  assert.ok(!el.classList.contains("fx-zeigt"));
});

test("Eine neue ersetzt die alte, samt ihrer Uhr", () => {
  const el = element(), f = fenster();
  const m = erzeugeMeldung({element: el, fenster: f});
  m.zeigen("eins", 1000);
  f.vor(800);
  m.zeigen("zwei", 1000);
  f.vor(300);
  assert.strictEqual(el.textContent, "zwei");
  assert.ok(el.classList.contains("fx-zeigt"), "die alte Uhr darf die neue Meldung nicht wegnehmen");
});

test("Eine Warnung sieht anders aus — und die nächste wieder normal", () => {
  const el = element(), f = fenster();
  const m = erzeugeMeldung({element: el, fenster: f});
  m.zeigen("Keine Verbindung.", 2000, true);
  assert.ok(el.classList.contains("fx-warn"));
  m.zeigen("Der Tag zählt.");
  assert.ok(!el.classList.contains("fx-warn"));
});
