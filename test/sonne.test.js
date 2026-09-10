/**
 * Tageszeit nach dem Stand der Sonne, nicht nach festen Stunden. Danach
 * richtet sich, was der Begleiter "morgens" nennt, wann er schläft und
 * welche Effekte nachts überhaupt in Frage kommen.
 *
 * Der Ort ist Konfiguration. In der App war er fest Berlin.
 */
import test from "node:test";
import assert from "node:assert";
import { sonne, phase, nachtTiefe, tageslicht, BERLIN } from "../domaene/sonne.js";
import { um } from "./attrappen.js";

/* Die Tests rechnen in lokaler Zeit, wie die App. Damit Berlin auch hier
   Berlin ist, läuft die Suite in dessen Zeitzone — siehe package.json. */
const uhr = (min) => String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");

test("Die Suite läuft in Berliner Zeit", () => {
  assert.strictEqual(Intl.DateTimeFormat().resolvedOptions().timeZone, "Europe/Berlin");
});

test("Sonnenaufgang und -untergang in Berlin, auf ein paar Minuten genau", () => {
  // Nachgeschlagene Werte (timeanddate.com), die NOAA-Näherung trifft sie
  // auf wenige Minuten.
  const sommer = sonne("2026-06-21", BERLIN);
  assert.ok(Math.abs(sommer.auf - (4 * 60 + 43)) <= 5, "Sommeranfang, Aufgang " + uhr(sommer.auf));
  assert.ok(Math.abs(sommer.unter - (21 * 60 + 33)) <= 5, "Sommeranfang, Untergang " + uhr(sommer.unter));
  const winter = sonne("2026-12-21", BERLIN);
  assert.ok(Math.abs(winter.auf - (8 * 60 + 15)) <= 5, "Winteranfang, Aufgang " + uhr(winter.auf));
  assert.ok(Math.abs(winter.unter - (15 * 60 + 54)) <= 5, "Winteranfang, Untergang " + uhr(winter.unter));
});

test("Der Ort verschiebt die Sonne — er ist nicht mehr eingebaut", () => {
  // München liegt gut fünf Längengrade westlich: dort geht die Sonne später auf.
  const muenchen = {lat: 48.137, lon: 11.575};
  const b = sonne("2026-03-20", BERLIN), m = sonne("2026-03-20", muenchen);
  assert.ok(m.auf - b.auf >= 5, "München " + uhr(m.auf) + " gegen Berlin " + uhr(b.auf));
});

test("Ohne Ort gilt Berlin, wie in der App", () => {
  assert.deepStrictEqual(sonne("2026-09-10"), sonne("2026-09-10", BERLIN));
});

test("Polartag und Polarnacht haben trotzdem einen Tag", () => {
  const tromsoe = {lat: 69.65, lon: 18.96};
  const s = sonne("2026-06-21", tromsoe);
  assert.ok(s.auf < s.unter, "ein Tag mit Anfang und Ende");
});

test("Die Tageszeit folgt der Sonne", () => {
  const t = "2026-09-10";
  const s = sonne(t, BERLIN);
  assert.strictEqual(phase(um(t, 3), BERLIN), "nacht", "mitten in der Nacht");
  assert.strictEqual(phase(um(t, 0, s.auf - 30), BERLIN), "morgen", "eine halbe Stunde vor Aufgang ist schon Morgen");
  assert.strictEqual(phase(um(t, 0, s.auf - 60), BERLIN), "nacht", "eine Stunde davor noch nicht");
  assert.strictEqual(phase(um(t, 13), BERLIN), "tag");
  assert.strictEqual(phase(um(t, 0, s.unter - 60), BERLIN), "abend", "zwei Stunden vor Untergang beginnt der Abend");
  assert.strictEqual(phase(um(t, 22), BERLIN), "nacht", "ab zweiundzwanzig Uhr ist Nacht, egal wie hell");
});

test("Im Hochsommer bleibt es bis 22 Uhr Abend, im Winter wird es früh Abend", () => {
  assert.strictEqual(phase(um("2026-06-21", 21, 30), BERLIN), "abend");
  assert.strictEqual(phase(um("2026-12-21", 14, 30), BERLIN), "abend");
  assert.strictEqual(phase(um("2026-06-21", 14, 30), BERLIN), "tag");
});

test("Wie tief in der Nacht: 0 am Anfang, 1 mittendrin, 0 am Tag", () => {
  const t = "2026-09-10";
  assert.strictEqual(nachtTiefe(um(t, 13), BERLIN), 0, "am Tag keine Nacht");
  assert.strictEqual(nachtTiefe(um(t, 22), BERLIN), 0, "gerade erst angefangen");
  assert.ok(Math.abs(nachtTiefe(um(t, 23, 30), BERLIN) - 0.5) < 1e-9, "anderthalb Stunden drin");
  assert.strictEqual(nachtTiefe(um(t, 1), BERLIN), 1, "drei Stunden drin");
});

test("Nach Mitternacht ist die Nacht tief, nicht wieder frisch", () => {
  // In der App fiel sie um Mitternacht auf null und stieg dann bis zum
  // Sonnenaufgang auf eins: um halb zwei galt die Nacht als "gerade erst",
  // kurz vor dem Aufgang als "mitten drin". Genau verkehrt herum.
  const t = "2026-09-10";
  const s = sonne(t, BERLIN);
  assert.strictEqual(nachtTiefe(um(t, 1, 30), BERLIN), 1, "mitten drin");
  assert.strictEqual(nachtTiefe(um(t, 0, s.auf - 240), BERLIN), 1, "vier Stunden vor Aufgang noch ganz");
  assert.ok(Math.abs(nachtTiefe(um(t, 0, s.auf - 60), BERLIN) - 0.25) < 1e-9,
    "zum Morgen hin wird sie flacher");
  assert.strictEqual(nachtTiefe(um(t, 0, s.auf), BERLIN), 0, "mit der Sonne ist sie vorbei");
});

test("Tageslicht: Berlin hat längere Sommertage und kürzere Wintertage", () => {
  assert.ok(tageslicht("2026-06-21", 52.52) > 16);
  assert.ok(tageslicht("2026-12-21", 52.52) < 8);
});

test("Tageslicht: Polartag und Polarnacht bleiben endlich", () => {
  assert.equal(tageslicht("2026-06-21", 80), 24);
  assert.equal(tageslicht("2026-12-21", 80), 0);
});
