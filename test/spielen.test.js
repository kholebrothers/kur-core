/**
 * Der Begleiter spielt mit dem, was auf der Seite steht — aber er fasst nur
 * das Bild an. Kein Haken wird gesetzt, kein Wert verändert, kein Klick
 * ausgelöst.
 *
 * Das ist die zweite der beiden Zusagen aus dem README, und sie wird hier vom
 * Kern geprüft, nicht von der App. Der Beweis ist zweistufig:
 *
 *   1. Er hat gar kein Werkzeug dafür. Der Kern bekommt kein `fetch`, keinen
 *      Zustand und keine Schreibfunktion hineingereicht — nur Wirkung
 *      (`buzz`, `burst`, `rain`) und Text.
 *   2. Und er benutzt auch das nicht, was er hätte: nach jeder Szene steht
 *      das Ziel wieder genau so da wie vorher, und niemand hat es geklickt.
 *
 * Die Ziele findet er über die Konvention `data-katze="stups"` mit
 * `data-stups="tippen|reiben|schubsen"`. Hier stand einmal `.row`, `.card`,
 * `.hm-cell` — die Klassennamen einer einzigen App.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeBegleiter } from "../begleiter/begleiter.js";
import { KATZE } from "./beispiel/katze.js";
import { SAETZE } from "./beispiel/saetze.js";
import { element, dokument, fenster, speicher, protokollWelt, tagKontext }
  from "./attrappen.js";

/** Ein Spielziel, das jeden Klick mitzählt und sich abbilden lässt. */
function ziel(rollen, stups, rect, kinder) {
  const el = element({daten: {katze: rollen, stups}, rect});
  el.klicks = 0;
  ["click", "pointerdown", "change", "input"].forEach((t) =>
    el.addEventListener(t, () => el.klicks++));
  (kinder || []).forEach((k) => el.appendChild(k));
  return el;
}
const abbild = (el) => JSON.stringify({
  daten: el.dataset, klassen: [...el.classList._].sort(),
  text: el.textContent, rect: el._rect
});

function bau(ziele) {
  const d = dokument(ziele);
  const f = fenster({breite: 1000, hoehe: 900});
  const w = protokollWelt();
  const geschrieben = [];
  const b = erzeugeBegleiter({
    dokument: d, fenster: f, jetzt: f.jetzt, speicher: speicher(),
    silhouette: KATZE, texte: SAETZE, welt: w,
    kontext: () => tagKontext({tag: 20, n: 3}),
    /* Alles, was der Wirt hineinreicht, schreibt hier mit. Ruft der Kern
       davon etwas auf, das kein reiner Effekt ist, fällt es auf. */
    wirt: {
      css: (n) => n,
      buzz: () => geschrieben.push("buzz"),
      burst: () => geschrieben.push("burst"),
      rain: () => geschrieben.push("rain")
    }
  });
  return {b, f, w, geschrieben};
}

const punkt = () => element({daten: {katze: "punkt"}, rect: {left: 50, top: 210, width: 20, height: 20}});

test("Antippen: das Ziel bekommt seine Animation und gibt sie zurück", () => {
  const p = punkt();
  const zeile = ziel("stups", "tippen", {left: 40, top: 200, width: 240, height: 60}, [p]);
  const {b, f, w, geschrieben} = bau([zeile]);
  const vorher = abbild(zeile);

  assert.strictEqual(b.spiele.tappen(), true, "er findet ein Ziel");
  assert.strictEqual(w.gerufen.length, 1, "und läuft hin");

  f.vor(300);                          // angekommen(): er wartet erst ab
  assert.ok(zeile.classList.contains("katz-tapp"), "die Zeile wackelt");
  assert.ok(p.classList.contains("katz-tipp"), "und das Kästchen federt");

  f.vor(600);
  assert.ok(!zeile.classList.contains("katz-tapp"), "und steht danach wieder still");
  assert.ok(!p.classList.contains("katz-tipp"));
  assert.strictEqual(abbild(zeile), vorher, "das Ziel steht wieder genau so da");
  assert.strictEqual(zeile.klicks, 0, "kein Klick ausgelöst");
  assert.deepStrictEqual(geschrieben, [], "auch kein Effekt beim Spielen");
});

test("Reiben und Schubsen ändern nichts als die Klasse für einen Moment", () => {
  const karte = ziel("wand stups", "reiben", {left: 300, top: 200, width: 240, height: 120});
  const kaestchen = ziel("stups", "schubsen", {left: 40, top: 400, width: 24, height: 24});
  const {b, f, w, geschrieben} = bau([karte, kaestchen]);
  const vorKarte = abbild(karte), vorKaestchen = abbild(kaestchen);

  assert.strictEqual(b.spiele.reiben(), true);
  f.vor(300);
  assert.ok(w.gerufen[0].classList.contains("katz-reib"), "die Karte gibt nach");
  f.vor(1600);
  assert.ok(!w.gerufen[0].classList.contains("katz-reib"));

  assert.strictEqual(b.spiele.schubsen(), true);
  f.vor(600);
  assert.ok(w.gerufen[1].classList.contains("katz-schubs"), "das Kästchen rutscht");
  f.vor(700);
  assert.ok(!w.gerufen[1].classList.contains("katz-schubs"));

  assert.strictEqual(abbild(karte), vorKarte);
  assert.strictEqual(abbild(kaestchen), vorKaestchen);
  assert.strictEqual(karte.klicks + kaestchen.klicks, 0, "nichts davon ändert einen Wert");
  assert.deepStrictEqual(geschrieben, []);
});

test("Ohne Stempel ist ein Element kein Spielziel", () => {
  // Dasselbe Rechteck, nur ohne data-stups: er sieht es gar nicht.
  const ungestempelt = ziel("", "", {left: 40, top: 200, width: 240, height: 60});
  const {b} = bau([ungestempelt]);
  assert.strictEqual(b.spiele.tappen(), false);
  assert.strictEqual(b.spiele.reiben(), false);
  assert.strictEqual(b.spiele.schubsen(), false);
  assert.strictEqual(b.spiele.verstecken(), false);
});

test("Ohne Ziel im Bild sagt die Szene ab, statt ins Leere zu spielen", () => {
  const {b} = bau([]);
  assert.strictEqual(b.spiele.tappen(), false);
  assert.strictEqual(b.spiele.reiben(), false);
  assert.strictEqual(b.spiele.schubsen(), false);
  assert.strictEqual(b.spiele.verstecken(), false);
});

test("Verstecken legt die Blöcke vor ihn — und nimmt das wieder zurück", () => {
  const wand = ziel("wand", "", {left: 300, top: 200, width: 240, height: 200});
  const {b, f, geschrieben} = bau([wand]);
  const body = b.element.eltern;
  const vorher = abbild(wand);

  assert.strictEqual(b.spiele.verstecken(), true);
  /* Noch nicht: er läuft erst hin. Wer die Blöcke schon beim Entschluss vor
     ihn legt, lässt ihn auf der Stelle verschwinden. */
  assert.ok(!body.classList.contains("katz-verdeckt"),
    "er ist verdeckt, bevor er hinter dem Block steht");
  f.vor(1150);
  assert.ok(body.classList.contains("katz-verdeckt"), "angekommen, jetzt liegen sie vorn");

  f.vor(16000);                       // er wartet 6–15 s dahinter, dann kommt er hervor
  f.vor(1300);                        // und der Abgang zur Seite ist durch
  assert.ok(!body.classList.contains("katz-verdeckt"), "danach liegen sie wieder hinten");
  assert.strictEqual(abbild(wand), vorher, "der Block selbst blieb unangetastet");
  assert.deepStrictEqual(geschrieben, [], "verstecken schreibt nichts");
});

test("Der Kern bekommt gar kein Werkzeug, mit dem er schreiben könnte", () => {
  // Die Zusage steht und fällt damit, dass niemand ihm eines gibt. Was er
  // hineingereicht bekommt, ist genau das hier — und nichts davon schreibt.
  const {b} = bau([]);
  assert.deepStrictEqual(Object.keys(b).sort(), [
    "abgang", "bild", "cheer", "element", "komm", "poseJetzt", "satz", "say",
    "spiele", "start", "streicheln", "stufe", "wachen", "welt", "zeichneJetzt"
  ], "der Begleiter gibt nichts heraus, was Daten anfasst");
});
