/**
 * Was jedes Tier können muss.
 *
 * Eine Silhouette ist Belegung — aber eine, die der Kern zeichnet. Diese
 * Tests prüfen den Vertrag zwischen beiden, und zwar für jedes Tier in
 * test/beispiel/tiere.js. Wer ein neues Tier schreibt, trägt es dort ein
 * und muss hier vorbei.
 *
 * Geprüft wird am gemalten Bild, nicht am Quelltext der Silhouette.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter, POSEN } from "../begleiter/begleiter.js";
import { erzeugeBild } from "../begleiter/bild.js";
import { TIERE } from "./beispiel/tiere.js";
import { dokument, fenster, speicher, protokollWelt, tagKontext, leinwand,
         malen, abdruck, lebendigkeit } from "./attrappen.js";

const bild = (s) => erzeugeBild({silhouette: s, css: (n) => n, fenster: {devicePixelRatio: 1}});

/* Die Rahmen, die die Welt kennt. Sie fragt die Silhouette nicht nach ihrer
   Größe — siehe docs/HERKUNFT.md —, also muss jedes Tier hineinpassen. */
const WELT = {breit: 72, hoch: 56};

for (const {name, silhouette: S, texte} of TIERE) {
  test(name + ": kennt jede Pose, die der Kern setzt", () => {
    for (const p of POSEN) assert.ok(S.posen[p], "Pose fehlt: " + p);
  });

  test(name + ": jede Pose zeichnet ein Tier, auf jeder Stufe, in jede Richtung", () => {
    const B = bild(S);
    const erlaubt = new Set(Object.values(S.farben));
    for (const pose of POSEN) for (const spiel of [0, 1, 2, 3]) for (const blick of [-2, 0, 2]) {
      for (const t of [0, 0.4, 1.7, 5.3]) {
        const striche = malen(B, {pose, spiel, blick, schleife: spiel === 3, theta: t, kante: spiel}, t);
        const wo = pose + " Stufe " + spiel + " Blick " + blick + " t=" + t;
        assert.ok(striche.length > 60, wo + ": fast nichts gemalt (" + striche.length + ")");
        const hoch = S.posen[pose].art === "kante" ? S.kante.h : S.raster.hoch;
        for (const s of striche) {
          assert.ok(erlaubt.has(s.farbe), wo + ": Zeichen ohne Farbe (" + s.farbe + ")");
          assert.ok(s.x >= 0 && s.x < S.raster.breit && s.y >= 0 && s.y < hoch,
            wo + ": Pixel außerhalb der Leinwand bei " + s.x + "/" + s.y);
        }
      }
    }
  });

  test(name + ": passt in den Rahmen, mit dem die Welt rechnet", () => {
    assert.strictEqual(S.raster.breit * 3, WELT.breit);
    assert.ok(Math.abs(S.raster.hoch * 3 - WELT.hoch) <= 3);
  });

  test(name + ": die Bewegung steckt im Bild", () => {
    const B = bild(S);
    const sitzen = lebendigkeit(B, {pose: "sit"}, 12);
    assert.ok(sitzen.bilder > 8, "sitzend zu wenig Bilder (" + sitzen.bilder + ")");
    assert.ok(sitzen.wechsel > 0.5, "sitzend zu träge (" + sitzen.wechsel.toFixed(2) + ")");
    const beine = new Set([0, 1, 2, 3].map((th) => abdruck(malen(B, {pose: "walk", theta: th}))));
    assert.strictEqual(beine.size, 4, "vier Beinstellungen, vier Bilder");
    const griffe = new Set([0, 1, 2, 3, 4, 5].map((k) => abdruck(malen(B, {pose: "kante", kante: k}, 1))));
    assert.ok(griffe.size >= 4, "an der Wand greift er um (" + griffe.size + ")");
    const liegend = lebendigkeit(B, {pose: "loaf"}, 12);
    assert.ok(liegend.bilder > 2, "auch liegend zuckt etwas (" + liegend.bilder + ")");
  });

  test(name + ": der Kopf dreht sich mit dem Blick", () => {
    const B = bild(S);
    const blicke = new Set([-2, -1, 0, 1, 2].map((b) => abdruck(malen(B, {pose: "sit", blick: b}, 0.5))));
    assert.strictEqual(blicke.size, 5);
  });

  test(name + ": Schmuck kommt mit den Stufen, nicht vorher", () => {
    const B = bild(S);
    const bilder = [0, 1, 2, 3].map((spiel) => abdruck(malen(B, {pose: "sit", spiel}, 0.5)));
    assert.strictEqual(new Set(bilder).size, 4, "jede Stufe sieht anders aus");
    assert.notStrictEqual(abdruck(malen(B, {pose: "sit", schleife: true}, 0.5)), bilder[0],
      "die Schleife ist zu sehen");
  });

  test(name + ": gestreichelt wird nur, wo das Tier ist", () => {
    const B = bild(S);
    const c = leinwand();
    c._rect = {left: 0, top: 0, width: S.raster.breit * 3, height: S.raster.hoch * 3};
    B.zeichne(c, {pose: "sit", pixel: 3}, 0);
    const mitte = c.striche[Math.floor(c.striche.length / 2)];
    assert.ok(B.treffer(c, mitte.x + 1, mitte.y + 1), "mitten ins Fell");
    assert.ok(!B.treffer(c, 1, 1), "die leere Ecke ist kein Tier");
  });

  test(name + ": spricht aus jedem Topf, den der Kern zieht, ab Tag 1", () => {
    const d = dokument(), f = fenster();
    for (const topf of ["leer", "satt", "erst", "mehr", "schnurr", "roll", "jagd", "weg", "nacht", "versteck"]) {
      const p = topf === "nacht" ? "nacht" : "morgen";
      const b = erzeugeBegleiter({
        dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
        silhouette: S, texte, welt: protokollWelt(),
        kontext: () => tagKontext({tag: 1, p})
      });
      const satz = b.satz(topf);
      assert.ok(satz, topf + ": am ersten Tag kein Satz");
      assert.ok(!/\{\w+\}/.test(satz), topf + ": Platzhalter übrig: " + satz);
    }
  });
}

test("Die Tiere sind verschieden — sonst prüft das zweite nichts", () => {
  const [a, b] = TIERE.map((t) => abdruck(malen(bild(t.silhouette), {pose: "sit"}, 0)));
  assert.notStrictEqual(a, b);
});
