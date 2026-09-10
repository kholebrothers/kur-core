/**
 * Das Konfetti. Eine Leinwand über der ganzen Seite, Teilchen mit
 * Schwerkraft, und wenn keins mehr fliegt, hört auch die Schleife auf —
 * ein Effekt, der nach dem Fest weiterrechnet, frisst Akku für nichts.
 */
import test from "node:test";
import assert from "node:assert";
import { erzeugeKonfetti } from "../fest/konfetti.js";
import { element, fenster } from "./attrappen.js";

/** Eine Leinwand, die mitschreibt, was gemalt wird. */
function leinwand() {
  const gemalt = [];
  const ctx = {
    fillStyle: "", globalAlpha: 1,
    setTransform() {}, clearRect() { gemalt.push("leer"); },
    save() {}, restore() {}, translate() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, bezierCurveTo() {}, arc() {},
    fill() { gemalt.push(ctx.fillStyle); },
    fillRect() { gemalt.push(ctx.fillStyle); }
  };
  const el = element({ctx});
  el.style = {};
  el.gemalt = gemalt;
  return el;
}

/** Ein Fenster, dessen Einzelbilder man selbst weiterschaltet. */
function bau(mehr) {
  const f = fenster({breite: 400, hoehe: 800});
  const bilder = [];
  f.devicePixelRatio = 2;
  f.requestAnimationFrame = (fn) => { bilder.push(fn); return bilder.length; };
  f.bild = () => { const fn = bilder.shift(); if (fn) fn(); return !!fn; };
  f.wartend = () => bilder.length;
  const l = leinwand();
  const k = erzeugeKonfetti(Object.assign({leinwand: l, fenster: f, farben: () => ["gelb", "grün"]}, mehr));
  return {f, l, k};
}

test("Die Leinwand deckt das Fenster, in voller Auflösung", () => {
  const {l} = bau();
  assert.strictEqual(l.width, 800);
  assert.strictEqual(l.height, 1600);
  assert.strictEqual(l.style.width, "400px");
});

test("Ein Stoß: Teilchen fliegen, fallen, und dann ist Ruhe", () => {
  const {f, k} = bau();
  k.burst(200, 400, {count: 12});
  assert.strictEqual(k.teilchen(), 12);
  assert.strictEqual(f.wartend(), 1, "die Schleife läuft");
  let n = 0;
  while (f.bild() && n < 2000) n++;
  assert.ok(n > 10, "sie fliegen eine Weile (" + n + " Bilder)");
  assert.strictEqual(k.teilchen(), 0);
  assert.strictEqual(f.wartend(), 0, "und danach rechnet nichts mehr");
});

test("Ein zweiter Stoß startet keine zweite Schleife", () => {
  const {f, k} = bau();
  k.burst(10, 10);
  k.burst(20, 20);
  assert.strictEqual(f.wartend(), 1);
});

test("Die Farben kommen vom Wirt — oder aus dem Aufruf", () => {
  const {f, l, k} = bau();
  k.burst(200, 400, {count: 30});
  f.bild();
  const farben = new Set(l.gemalt.filter((x) => x !== "leer"));
  assert.deepStrictEqual([...farben].sort(), ["gelb", "grün"]);

  const zwei = bau();
  zwei.k.burst(0, 0, {count: 5, colors: ["rot"]});
  zwei.f.bild();
  assert.deepStrictEqual([...new Set(zwei.l.gemalt.filter((x) => x !== "leer"))], ["rot"]);
});

test("Regen: fünf Stöße kurz nacheinander, übers Fenster verteilt", () => {
  const {f, k} = bau();
  k.rain();
  f.vor(0);
  assert.strictEqual(k.teilchen(), 26, "der erste sofort");
  f.vor(130 * 4);
  assert.strictEqual(k.teilchen(), 26 * 5);
});

test("Am Element: aus seiner Mitte", () => {
  const {k} = bau();
  const el = element({rect: {left: 100, top: 300, width: 80, height: 40}});
  k.burstAt(el, {count: 3});
  assert.deepStrictEqual(k.ursprung(), {x: 140, y: 320});
  assert.doesNotThrow(() => k.burstAt(null), "ohne Element passiert nichts");
});

test("Wird das Fenster größer, wächst die Leinwand mit", () => {
  const {f, l} = bau();
  f.innerWidth = 1000;
  f.feuere("resize");
  assert.strictEqual(l.width, 2000);
});

test("Der erste Haken ist ein Pieks, der zwölfte ein Fest", () => {
  const leise = bau(), laut = bau();
  const el = element({rect: {left: 100, top: 300, width: 80, height: 40}});
  const k1 = leise.k.zing(el, 1);
  const k12 = laut.k.zing(el, 12);
  assert.strictEqual(k1, 0, "ein Haken: leise");
  assert.strictEqual(k12, 1, "zwölf: volle Breitseite");
  leise.f.vor(1000); laut.f.vor(1000);
  assert.strictEqual(leise.k.teilchen(), 7, "am ersten Tag, beim ersten Haken, ein kleiner Stoß");
  assert.ok(laut.k.teilchen() > 60, "mit Nachschlag von den Seiten (" + laut.k.teilchen() + ")");
});

test("Der Kern bringt keine Farben mit", () => {
  assert.throws(() => erzeugeKonfetti({leinwand: leinwand(), fenster: fenster()}),
    /farben/, "die Palette ist Belegung");
});
