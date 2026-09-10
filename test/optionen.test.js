/**
 * Eigene Kleinigkeiten.
 *
 * Neben dem täglichen Minimum darf jede Person anlegen, was für sie
 * dazugehört — aus Vorschlägen gewählt oder selbst geschrieben, und zwar
 * ab dem ersten Tag. Jede Option ist eine Einstellung (Name, ab dem Tag des
 * Anlegens) und wird mit einem gewöhnlichen Tageseintrag abgehakt.
 *
 * Kein neuer Datenschlüssel für Bestehendes: Optionen haben ihr eigenes
 * Präfix (`o-`), und nichts davon kann `kein-druck`, `start`, `pledge` oder
 * eine andere reservierte id treffen.
 */
import test from "node:test";
import assert from "node:assert";
import { optionenAus, neueOption, idFuer, istOption, MAX_OPTIONEN } from "../domaene/optionen.js";
import { normalisiere } from "../server/api.js";

const einst = (paare) => Object.fromEntries(paare.map(([k, wert, ab]) => [k, {wert, ab}]));

test("Die id kommt aus dem Namen: klein, ohne Umlaute, mit Präfix", () => {
  assert.strictEqual(idFuer("Wasser trinken"), "o-wasser-trinken");
  assert.strictEqual(idFuer("  Früh ins Bett!  "), "o-frueh-ins-bett");
  assert.strictEqual(idFuer("Straße & Grüße"), "o-strasse-gruesse");
  assert.strictEqual(idFuer("Ein sehr, sehr langer Name für eine Kleinigkeit"), "o-ein-sehr-sehr-langer-name-fuer",
    "höchstens 32 Zeichen — so viel erlaubt der Server für einen Schlüssel");
  assert.ok(/^[a-z0-9-]{1,32}$/.test(idFuer("Ein sehr, sehr langer Name für eine Kleinigkeit")));
});

test("Ohne Buchstaben gibt es trotzdem eine id", () => {
  assert.match(idFuer("🙂🙂"), /^o-[a-z0-9]+$/);
  assert.notStrictEqual(idFuer("🙂"), idFuer("🌱"), "verschiedene Namen, verschiedene ids");
});

test("Optionen sind nur, was das Präfix trägt", () => {
  assert.ok(istOption("o-wasser"));
  for (const k of ["kein-druck", "start", "pledge", "ort", "minimum", "bereit", "plan-wasser", "wasser"])
    assert.ok(!istOption(k), k);
});

test("Aus den Einstellungen: die eigenen Optionen, in der Reihenfolge des Anlegens", () => {
  const e = einst([
    ["start", "2026-09-08", "2026-09-08"], ["pledge", true, "2026-09-08"],
    ["o-lesen", "Lesen", "2026-09-09"], ["o-wasser", "Wasser trinken", "2026-09-08"],
    ["o-atmen", "Durchatmen", "2026-09-09"]
  ]);
  assert.deepStrictEqual(optionenAus(e).map((o) => o.name), ["Wasser trinken", "Durchatmen", "Lesen"],
    "erst nach Tag, dann nach Namen");
  assert.deepStrictEqual(optionenAus(e)[0], {id: "o-wasser", name: "Wasser trinken", ab: "2026-09-08"});
});

test("An einem Tag gilt nur, was da schon angelegt war", () => {
  const e = einst([["o-wasser", "Wasser", "2026-09-08"], ["o-lesen", "Lesen", "2026-09-10"]]);
  assert.deepStrictEqual(optionenAus(e, "2026-09-09").map((o) => o.id), ["o-wasser"]);
  assert.deepStrictEqual(optionenAus(e, "2026-09-10").map((o) => o.id), ["o-wasser", "o-lesen"]);
  assert.deepStrictEqual(optionenAus(undefined), []);
});

test("Eine neue Option: Name, id, und ab heute", () => {
  const r = neueOption("Wasser trinken", [], "2026-09-08");
  assert.deepStrictEqual(r, {id: "o-wasser-trinken", name: "Wasser trinken", ab: "2026-09-08"});
  assert.strictEqual(normalisiere(r.name), "Wasser trinken", "der Name ist ein erlaubter Wert");
});

test("Was nicht geht, kommt als Schlüssel zurück, nicht als Satz", () => {
  const da = [{id: "o-lesen", name: "Lesen", ab: "2026-09-08"}];
  assert.deepStrictEqual(neueOption("   ", da, "2026-09-09"), {fehler: "name-leer"});
  assert.deepStrictEqual(neueOption("lesen", da, "2026-09-09"), {fehler: "gibt-es-schon"});
  assert.deepStrictEqual(neueOption("x".repeat(41), da, "2026-09-09"), {fehler: "name-zu-lang"});
  const voll = Array.from({length: MAX_OPTIONEN}, (_, i) => ({id: "o-" + i, name: "N" + i}));
  assert.deepStrictEqual(neueOption("Noch eins", voll, "2026-09-09"), {fehler: "zu-viele"});
});

test("Zwei Namen, eine id: die zweite bekommt eine Nummer", () => {
  // "Früh ins Bett" und "Früh ins Bett!" sind verschiedene Namen, aber
  // dieselbe Schreibweise ohne Satzzeichen.
  const da = [{id: "o-frueh-ins-bett", name: "Früh ins Bett", ab: "2026-09-08"}];
  assert.strictEqual(neueOption("Früh ins Bett!", da, "2026-09-09").id, "o-frueh-ins-bett-2");
});

test("Wie viele es sein dürfen, sagt die App", () => {
  const da = [{id: "o-a", name: "A"}, {id: "o-b", name: "B"}];
  assert.deepStrictEqual(neueOption("C", da, "2026-09-09", {max: 2}), {fehler: "zu-viele"});
});
