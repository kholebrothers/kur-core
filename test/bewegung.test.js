/**
 * Der Kern richtet sich bewusst NICHT nach "Bewegung reduzieren".
 *
 * Grund: auf dem iPhone meldet Safari diese Einstellung auch im
 * Stromsparmodus. Ein halbleerer Akku ließ damit den Begleiter einfrieren und
 * nahm der App ihren Charakter, ohne dass jemand eine Bedienungshilfe
 * angefasst hätte. Diese Tests halten die Entscheidung fest, damit sie nicht
 * versehentlich zurückkommt — und sie halten fest, woher die Bewegung
 * stattdessen kommt: aus dem gerechneten Bild, nicht aus CSS.
 */
import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { erzeugeBild } from "../begleiter/bild.js";
import { erzeugeWelt } from "../begleiter/welt.js";
import { KATZE } from "./beispiel/katze.js";
import { block, dokument, fenster, malen, abdruck, laufen, lebendigkeit }
  from "./attrappen.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KERN = path.join(HIER, "..", "begleiter");
const lies = (p) => fs.readFileSync(path.join(KERN, p), "utf8");
const bild = () => erzeugeBild({silhouette: KATZE, css: (n) => n,
                                fenster: {devicePixelRatio: 1}});

test("Kein Modul des Kerns fragt nach prefers-reduced-motion", () => {
  for (const datei of fs.readdirSync(KERN)) {
    if (!datei.endsWith(".js")) continue;
    const treffer = lies(datei).split("\n")
      .map((z, i) => [i + 1, z])
      .filter(([, z]) => /prefers-reduced-motion/.test(z) && !/^\s*(\/\/|\*|\/\*)/.test(z));
    assert.deepStrictEqual(treffer.map(([n, z]) => datei + ":" + n + " " + z.trim()), []);
  }
});

test("Die Bewegung steckt im Bild, nicht in einer Animation", () => {
  // Schwanz und Augen liegen nicht im CSS, sondern im gezeichneten Bild:
  // der Schwanz wächst als Kurve, die Augen blinzeln im Takt.
  const B = bild();

  const schwaenze = new Set([100, 140, 180].map((w) =>
    abdruck(malen(B, {pose: "belly"}, w))));
  assert.ok(schwaenze.size > 1, "der Schwanz bewegt sich über die Zeit");

  // Blinzeln: über zwölf Sekunden kommen mehrere Augenstellungen vor.
  const sitzen = lebendigkeit(B, {pose: "sit"}, 12);
  assert.ok(sitzen.bilder > 8,
    "sitzend passiert zu wenig (" + sitzen.bilder + " verschiedene Bilder)");
  assert.ok(sitzen.wechsel > 0.5,
    "sitzend zu träge (" + sitzen.wechsel.toFixed(2) + " Wechsel je Sekunde)");
});

test("Die Beine hängen an theta, das die Welt Bild für Bild hochzählt", () => {
  const B = bild();
  const beine = new Set([0, 1, 2, 3].map((th) =>
    abdruck(malen(B, {pose: "walk", theta: th}))));
  assert.strictEqual(beine.size, 4, "vier Beinstellungen, vier Bilder");

  // Und die Welt liefert das theta, an dem sie hängen — ohne diesen Wert
  // liefe der Takt an der Strecke vorbei.
  const W = erzeugeWelt({
    dokument: dokument([block(100, 300, 600, 60)]),
    fenster: fenster({breite: 1000, hoehe: 800})
  });
  W.messen();
  W.manuell(true); W.setzen(150, 300); W.manuell(false);
  /* Was er beim Streunen tut, würfelt die Welt — gehen, springen, eine
     Wand hoch. Hier geht es nur ums Gehen, also darf er ein paarmal
     losziehen. Mit einem einzigen Wurf war der Test etwa jedes dreißigste
     Mal rot, ohne dass am Beintakt etwas falsch war. */
  let gehen = [];
  for (let versuch = 0; versuch < 5 && gehen.length <= 10; versuch++) {
    W.streunen();
    gehen = gehen.concat(laufen(W, 400).filter((b) => b.pose === "walk"));
  }
  assert.ok(gehen.length > 10, "er geht überhaupt");
  assert.notStrictEqual(gehen[0].theta, gehen[gehen.length - 1].theta,
    "die Welt zählt den Beintakt hoch");
});

test("Er sucht sich seinen Weg selbst, statt an Zufallsstellen zu springen", () => {
  const W = erzeugeWelt({
    dokument: dokument([block(100, 300, 600, 60), block(120, 500, 500, 60)]),
    fenster: fenster({breite: 1000, hoehe: 800})
  });
  W.messen();
  W.manuell(true); W.setzen(300, 300); W.manuell(false);
  assert.strictEqual(typeof W.streunen, "function", "er hat ein Eigenleben");

  W.streunen();
  const bilder = laufen(W, 900);
  assert.ok(bilder.length > 0, "und tut auch etwas");
  const posen = new Set(bilder.map((b) => b.pose));
  assert.ok(posen.size > 1, "er tut dabei mehr als eines: " + [...posen].join(", "));
});
