/**
 * Der Server.
 *
 * Getestet gegen echtes SQLite mit dem echten Schema — der eindeutige Name
 * und die Obergrenze sind Constraints der Datenbank, nicht des JavaScripts,
 * und nur so zu prüfen.
 */
import test from "node:test";
import assert from "node:assert";
import { beantworte, normalisiere } from "../server/api.js";
import { d1 } from "./d1-attrappe.js";

const JETZT = Date.UTC(2026, 8, 10, 12);
const HEUTE = "2026-09-10";

async function rufe(db, pfad, body, kopf) {
  const a = new Request("https://k.test" + pfad, body === undefined
    ? {headers: kopf}
    : {method: "POST", body: JSON.stringify(body), headers: {"content-type": "application/json"}});
  const r = await beantworte(a, db, {jetzt: JETZT});
  return {status: r.status, etag: r.headers.get("etag"), body: r.status === 304 ? null : await r.json()};
}
const einrichten = (db, name, ab) => rufe(db, "/api/einrichtung", {name, einstellungen: [
  {schluessel: "start", wert: ab || HEUTE, ab: ab || HEUTE},
  {schluessel: "pledge", wert: true, ab: ab || HEUTE},
  {schluessel: "ort", wert: {lat: 52.52, lon: 13.405}, ab: ab || HEUTE}
]});

test("Was nicht unter /api/ liegt, geht den Server nichts an", async () => {
  assert.strictEqual(await beantworte(new Request("https://k.test/index.html"), d1()), null);
});

test("Die Einrichtung legt Person und Einstellungen in einem Zug an", async () => {
  const db = d1();
  const r = await einrichten(db, "  Kim ");
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.body.name, "Kim");
  assert.match(r.body.id, /^p[a-z0-9]{8}$/);

  const s = (await rufe(db, "/api/state")).body;
  assert.deepStrictEqual(s.people.map((p) => p.name), ["Kim"]);
  assert.deepStrictEqual(s.settings[r.body.id], {
    start: {wert: HEUTE, ab: HEUTE},
    pledge: {wert: true, ab: HEUTE},
    ort: {wert: {lat: 52.52, lon: 13.405}, ab: HEUTE}
  });
});

test("Einen Namen gibt es nur einmal, egal wie geschrieben", async () => {
  const db = d1();
  await einrichten(db, "Kim");
  const r = await einrichten(db, "kim");
  assert.strictEqual(r.status, 409);
  assert.deepStrictEqual(r.body, {fehler: "name-vergeben"}, "ein Schlüssel, kein Satz");
  assert.strictEqual((await rufe(db, "/api/state")).body.people.length, 1);
});

test("Scheitert die Einrichtung, bleibt nichts halb stehen", async () => {
  // Eine ungültige Einstellung: dann wird auch die Person nicht angelegt.
  const db = d1();
  const r = await rufe(db, "/api/einrichtung", {name: "Kim", einstellungen: [
    {schluessel: "pledge", wert: true, ab: HEUTE},
    {schluessel: "start", wert: {kaputt: "ja"}, ab: HEUTE}
  ]});
  assert.strictEqual(r.status, 400);
  const s = (await rufe(db, "/api/state")).body;
  assert.deepStrictEqual(s.people, []);
  assert.deepStrictEqual(s.settings, {});
});

test("Bei zwanzig Personen ist Schluss, ohne verwaiste Einstellungen", async () => {
  const db = d1();
  for (let i = 0; i < 20; i++) assert.strictEqual((await einrichten(db, "P" + i)).status, 200);
  const r = await einrichten(db, "Nummer 21");
  assert.deepStrictEqual(r.body, {fehler: "zu-viele-personen"});
  const n = db.roh.prepare("SELECT COUNT(*) AS n FROM settings").get().n;
  assert.strictEqual(n, 60, "drei Einstellungen je Person, keine für die einundzwanzigste");
});

test("Leere und zu lange Namen werden abgewiesen", async () => {
  const db = d1();
  assert.deepStrictEqual((await einrichten(db, "   ")).body, {fehler: "name-leer"});
  assert.deepStrictEqual((await einrichten(db, "x".repeat(25))).body, {fehler: "name-zu-lang"});
});

test("Die Zukunft ist gesperrt, bis auf einen Tag Spielraum", async () => {
  const db = d1();
  const {body: {id}} = await einrichten(db, "Kim");
  assert.strictEqual((await rufe(db, "/api/entry", {date: "2026-09-11", person: id, habit: "wasser", value: true})).status, 200,
    "nach Mitternacht in Berlin ist in UTC noch gestern");
  assert.deepStrictEqual((await rufe(db, "/api/entry", {date: "2026-09-13", person: id, habit: "wasser", value: true})).body,
    {fehler: "datum-in-zukunft"});
});

test("Einträge: setzen, lesen, und leer heißt weg", async () => {
  const db = d1();
  const {body: {id}} = await einrichten(db, "Kim");
  await rufe(db, "/api/entry", {date: HEUTE, person: id, habit: "wasser", value: true});
  assert.deepStrictEqual((await rufe(db, "/api/state")).body.log, {[HEUTE]: {[id]: {wasser: true}}});
  await rufe(db, "/api/entry", {date: HEUTE, person: id, habit: "wasser", value: []});
  assert.deepStrictEqual((await rufe(db, "/api/state")).body.log, {});
});

test("Wer nicht existiert, schreibt nicht", async () => {
  const db = d1();
  assert.deepStrictEqual((await rufe(db, "/api/entry", {date: HEUTE, person: "pnobody", habit: "x", value: true})).body,
    {fehler: "person-unbekannt"});
  assert.deepStrictEqual((await rufe(db, "/api/setting", {person: "NICHT", key: "x", value: true, ab: HEUTE})).body,
    {fehler: "person-ungueltig"});
});

test("Das ETag spart die Antwort, solange sich nichts rührt", async () => {
  const db = d1();
  await einrichten(db, "Kim");
  const erst = await rufe(db, "/api/state");
  assert.ok(erst.etag);
  const nochmal = await rufe(db, "/api/state", undefined, {"if-none-match": erst.etag});
  assert.strictEqual(nochmal.status, 304);
  await einrichten(db, "Alex");
  const danach = await rufe(db, "/api/state", undefined, {"if-none-match": erst.etag});
  assert.strictEqual(danach.status, 200, "neuer Inhalt, neues ETag");
});

test("Der Wertevertrag", () => {
  assert.strictEqual(normalisiere(true), true);
  assert.deepStrictEqual(normalisiere([3, 1, 3]), [1, 3]);
  assert.strictEqual(normalisiere("  hallo "), "hallo");
  assert.deepStrictEqual(normalisiere({lat: 52.520008, lon: 13.404954}), {lat: 52.52, lon: 13.405},
    "ein Ort, auf gut hundert Meter gerundet");
  assert.throws(() => normalisiere({lat: 95, lon: 0}));
  assert.throws(() => normalisiere({lat: 52.5, lon: 13.4, name: "Berlin"}), "kein Freitext im Ort");
  assert.throws(() => normalisiere(1000));
});

test("Unbekanntes bekommt einen Schlüssel, keinen Stacktrace", async () => {
  assert.deepStrictEqual((await rufe(d1(), "/api/gibtsnicht")).body, {fehler: "unbekannter-endpunkt"});
});
