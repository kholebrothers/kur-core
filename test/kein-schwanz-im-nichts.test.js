/**
 * Ein halbes Tier ergibt nur am Rand einen Sinn.
 *
 * Die Randposen zeigen absichtlich nur ein Stück von ihm: um die Ecke
 * linsen. Am Bildrand liest sich das als "er steckt dahinter". Mitten auf der
 * Seite liest es sich als Fehler.
 *
 * Eine dritte Randpose — nur der wedelnde Schwanz — gibt es nicht mehr. Sie
 * stand und fiel damit, dass Timer, Überblendung und Weltposition auf den
 * Frame genau zusammenpassen, und war zweimal nachgebessert und zweimal
 * wiedergekommen. Siehe test/naht-app-welt.test.js für die Lücke, aus der
 * solche Bilder stammen.
 *
 * Dieselbe Scheibe entsteht hinter einem Block: er wartet dort, die Seite
 * scrollt, der Block wandert unter ihm weg — und weil beim Verstecken alle
 * Blöcke vor ihm liegen, blieb von ihm genau das sichtbar, was in die Lücke
 * zwischen zweien fiel.
 *
 * Zwei Wächter, viermal in der Sekunde: die Randpose muss am Rand stehen, das
 * Versteck muss ganz verdecken.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter, POSEN } from "../begleiter/begleiter.js";
import { KATZE } from "./beispiel/katze.js";
import { SAETZE } from "./beispiel/saetze.js";
import { element, dokument, fenster, speicher, protokollWelt, tagKontext }
  from "./attrappen.js";

function bau(bloecke) {
  const d = dokument(bloecke || []);
  const f = fenster({breite: 390, hoehe: 844});
  const w = protokollWelt();
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: w,
    kontext: () => tagKontext({tag: 20, n: 3}), wirt: {css: (n) => n}
  });
  return {b, f, w, body: b.element.eltern};
}

test("Am Bildrand darf er halb verdeckt stehen", () => {
  const {b, f} = bau();
  b.abgang(-34, 300, 1100, "peek-l");        // an den linken Rand
  f.vor(1101);
  b.wachen();
  assert.strictEqual(b.poseJetzt(), "peek-l",
    "draußen ist die Randpose richtig — dort steckt er wirklich dahinter");
});

test("Mitten auf der Seite nicht — da geht er weiter", () => {
  const {b, f} = bau();
  b.abgang(200, 300, 1100, "peek-l");        // mitten im Bild stehengeblieben
  f.vor(1101);
  assert.strictEqual(b.poseJetzt(), "peek-l", "so fängt der Fehler an");

  b.wachen();
  assert.notStrictEqual(b.poseJetzt(), "peek-l", "ein halbes Tier mitten im Bild");
});

test("Verdeckt heißt ganz verdeckt", () => {
  const wand = element({daten: {katze: "wand"},
                        rect: {left: 150, top: 200, width: 200, height: 200}});
  const {b, f, body} = bau([wand]);

  assert.ok(b.spiele.verstecken(), "er findet einen Block");
  f.vor(1500);                               // angekommen, der Wächter ist scharf
  assert.ok(body.classList.contains("katz-verdeckt"),
    "hinter dem Block liegen alle Blöcke vor ihm");

  b.wachen();
  assert.ok(body.classList.contains("katz-verdeckt"), "ganz dahinter darf er bleiben");

  // Und jetzt rutscht er aus dem Versteck — im echten Betrieb, weil die Seite
  // unter ihm scrollt.
  b.abgang(20, 700, 1100, "sit");
  f.vor(1101);
  b.wachen();
  assert.ok(!body.classList.contains("katz-verdeckt"),
    "wer hervorragt, ist nicht mehr versteckt — sonst bleibt eine Scheibe von ihm stehen");
});

test("Es gibt keine Pose, die ihn zur Hälfte stehen lässt", () => {
  // Die Randposen sind zwei, namentlich, und der Wächter kennt genau diese.
  // Wer eine dritte einführt, muss hier vorbei.
  const rand = POSEN.filter((p) => p.startsWith("peek"));
  assert.deepStrictEqual(rand, ["peek-l", "peek-r"]);
  assert.ok(!POSEN.some((p) => /tail(only)?$/.test(p) && p !== "tailplay"),
    "eine Schwanz-ohne-Körper-Pose ist wieder da");
});
