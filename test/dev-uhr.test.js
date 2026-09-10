/**
 * Die Dev-Uhr: lokal den "aktuellen Tag" vor- und zurückschalten.
 *
 * Zwei Hälften. Der Browser verschiebt seine Uhr (dev/uhr.js), und der
 * Worker glaubt ihm das — aber nur, wenn er lokal mit DEV_UHR läuft. Ein
 * ausgelieferter Worker darf sich von keinem Kopf in der Zeit verschieben
 * lassen: sonst könnte jeder mit dem Link in die Zukunft schreiben.
 */
import test from "node:test";
import assert from "node:assert";
import { jetztFuer } from "../server/dev-uhr.js";
import { verschobeneZeit, TAG_MS } from "../dev/uhr.js";

const ECHT = Date.UTC(2026, 8, 10, 10, 0);
const anfrage = (tage) => new Request("http://localhost:8787/api/state",
  {headers: tage === undefined ? {} : {"x-dev-tage": String(tage)}});

test("Ohne DEV_UHR zählt nur die echte Zeit, egal was im Kopf steht", () => {
  assert.strictEqual(jetztFuer(anfrage(3), {}, ECHT), ECHT);
  assert.strictEqual(jetztFuer(anfrage(3), {DEV_UHR: "aus"}, ECHT), ECHT);
});

test("Mit DEV_UHR verschiebt der Kopf die Zeit um ganze Tage", () => {
  const dev = {DEV_UHR: "an"};
  assert.strictEqual(jetztFuer(anfrage(2), dev, ECHT), ECHT + 2 * TAG_MS);
  assert.strictEqual(jetztFuer(anfrage(-5), dev, ECHT), ECHT - 5 * TAG_MS);
  assert.strictEqual(jetztFuer(anfrage(), dev, ECHT), ECHT, "ohne Kopf: echt");
});

test("Unsinn im Kopf wird ignoriert, nicht geglaubt", () => {
  const dev = {DEV_UHR: "an"};
  for (const k of ["zwei", "1.5", "9999", "", "2e3"]) assert.strictEqual(jetztFuer(anfrage(k), dev, ECHT), ECHT, k);
});

test("Im Browser: die verschobene Zeit geht überall mit, wo jetzt gefragt ist", () => {
  const V = verschobeneZeit(Date, 3, () => ECHT);
  assert.strictEqual(V.now(), ECHT + 3 * TAG_MS);
  assert.strictEqual(new V().getTime(), ECHT + 3 * TAG_MS, "new Date() ohne Argument");
  assert.strictEqual(new V(2026, 0, 1).getFullYear(), 2026, "mit Argumenten bleibt es, was es ist");
  assert.strictEqual(new V(ECHT).getTime(), ECHT);
  assert.ok(new V() instanceof Date, "und bleibt ein Date");
  assert.strictEqual(V.UTC(2026, 0, 1), Date.UTC(2026, 0, 1));
  assert.strictEqual(typeof V.parse, "function");
});

test("Null Tage heißt: gar nichts verschieben", () => {
  assert.strictEqual(verschobeneZeit(Date, 0), Date);
});
