/**
 * Der Klassenvertrag, geschlossen.
 *
 * Begleiter und Effekte setzen Klassen und verlassen sich darauf, dass ein
 * Stylesheet sie bedient. Bisher stand dieses Stylesheet bei der App, und
 * wer den Begleiter übernahm, musste raten, welche Klassen es gibt. Jetzt
 * liefert jedes Modul sein Stylesheet mit — und hier wird geprüft, dass
 * jede Klasse, die der Code setzt, dort auch eine Regel hat.
 */
import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const hatRegel = (css, klasse) => new RegExp("\\." + klasse.replace(/[-]/g, "\\-") + "(?![\\w-])").test(css);

test("begleiter/begleiter.css bedient jede Klasse, die begleiter.js setzt", () => {
  const css = lies("begleiter/begleiter.css");
  const js = lies("begleiter/begleiter.js");
  const block = /const KLASSEN = \{([\s\S]*?)\};/.exec(js)[1];
  const klassen = [...block.matchAll(/(\w+):\s*"([^"]+)"/g)]
    .filter(([, rolle]) => !["pose", "stufe", "schleife"].includes(rolle))
    .map(([, , k]) => k);
  assert.ok(klassen.length >= 9, "gefunden: " + klassen.join(", "));
  for (const k of klassen) assert.ok(hatRegel(css, k), "keine Regel für ." + k);
});

test("Jede Pose, die der Körper mit CSS bewegt, hat ihre Regel", () => {
  const css = lies("begleiter/begleiter.css");
  for (const pose of ["hop", "purr", "roll", "chase", "loaf", "tailplay", "pounce", "knead", "belly", "sleep", "peek-l", "peek-r"])
    assert.ok(hatRegel(css, "is-" + pose), "keine Regel für .is-" + pose);
});

test("Das Versteck hängt am Stempel, nicht an einer Klasse der App", () => {
  const css = lies("begleiter/begleiter.css");
  assert.ok(/\.katz-verdeckt\s+\[data-katze~="wand"\]/.test(css));
  assert.ok(!/\.card\b|\.row\b|\.chip\b/.test(css), "App-Klassen im Stylesheet des Kerns");
});

test("fest/fest.css bedient jede fx-Klasse aus fest/", () => {
  const css = lies("fest/fest.css");
  const gesetzt = new Set();
  for (const datei of fs.readdirSync(path.join(WURZEL, "fest")))
    if (datei.endsWith(".js"))
      for (const m of lies("fest/" + datei).matchAll(/"(fx-[\w-]+)"/g)) gesetzt.add(m[1]);
  assert.ok(gesetzt.size >= 4, "gefunden: " + [...gesetzt].join(", "));
  for (const k of gesetzt) assert.ok(hatRegel(css, k), "keine Regel für ." + k);
});

test("Die Stylesheets des Kerns bringen keine Farbe mit, nur Variablen", () => {
  for (const datei of ["begleiter/begleiter.css", "fest/fest.css"]) {
    const ohneKommentar = lies(datei).replace(/\/\*[\s\S]*?\*\//g, "");
    assert.deepStrictEqual(ohneKommentar.match(/#[0-9a-fA-F]{3,8}\b/g) || [], [], datei);
  }
});
