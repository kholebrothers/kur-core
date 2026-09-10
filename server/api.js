/* =====================================================================
   Die API des Kerns

   Übernommen aus lifetracker/src/worker.js: dieselben Tabellen, dieselben
   Endpunkte, dieselbe Prüfung der Werte. Dazu kommt einer:

       POST /api/einrichtung   Person und ihre ersten Einstellungen in
                               einem Rutsch. Entweder alles oder nichts —
                               eine Person ohne Unterschrift, weil der
                               zweite Aufruf unterwegs verloren ging, wäre
                               beim nächsten Besuch jemand, der nie Ja
                               gesagt hat.

   ## Der Server spricht keine Sprache

   Die App antwortete mit Sätzen ("Den Namen gibt es schon"). Der Kern
   antwortet mit Schlüsseln — `{fehler: "name-vergeben"}` —, und zwar mit
   denselben, die `domaene/einrichtung.js` benutzt. Welche Worte daraus
   werden, entscheidet die App.

   ## Kein Login ist eine Entscheidung, keine Lücke

   Wer den Link hat, kann als jede Person schreiben. Der Server prüft nur,
   ob es die Person gibt. Das ist die Grundannahme des ganzen Musters — ein
   gemeinsamer Tracker unter Leuten, die sich kennen — und muss jeder App
   klar sein, die diesen Kern benutzt.

   Diese Datei kennt D1 nur über `prepare().bind().all/first/run()` und
   `batch()`. Damit läuft sie in Tests gegen echtes SQLite.
   ===================================================================== */

const TAGE_ZURUECK = 90;
const MAX_PERSONEN = 20;
const NAME_MAX = 24;

const TAG = /^\d{4}-\d{2}-\d{2}$/;
const PERSON = /^p[a-z0-9]{1,16}$/;
const SCHLUESSEL = /^[a-z0-9-]{1,32}$/;
const STEUERZEICHEN = /[\u0000-\u001f\u007f]/g;

/** Ein Fehler mit Schlüssel und Status. */
function fehler(schluessel, status) {
  const e = new Error(schluessel);
  e.schluessel = schluessel;
  e.status = status || 400;
  return e;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {"content-type": "application/json; charset=utf-8", "cache-control": "no-store"}
  });
}

/* Der Server rechnet in UTC, die Leute leben in ihrer Zeitzone: nach
   Mitternacht ist ihr Datum dem UTC-Datum voraus. Ein Tag Spielraum. */
function tagVorTagen(n, jetzt) {
  return new Date(jetzt - n * 86400000).toISOString().slice(0, 10);
}

/**
 * @param {Request} anfrage
 * @param {object} db     D1 oder etwas, das so aussieht.
 * @param {object} [o]    {jetzt} für Tests.
 * @returns {Promise<Response|null>}  null: das ist keine API-Anfrage.
 */
export async function beantworte(anfrage, db, o) {
  const jetzt = (o && o.jetzt) || Date.now();
  const url = new URL(anfrage.url);
  if (!url.pathname.startsWith("/api/")) return null;
  try {
    const m = anfrage.method, p = url.pathname;
    if (p === "/api/state" && m === "GET")
      return await stand(db, anfrage.headers.get("if-none-match"), jetzt);
    if (p === "/api/einrichtung" && m === "POST") return json(await einrichtung(db, await koerper(anfrage), jetzt));
    if (p === "/api/person" && m === "POST") return json(await person(db, await koerper(anfrage), jetzt));
    if (p === "/api/entry" && m === "POST") return json(await eintrag(db, await koerper(anfrage), jetzt));
    if (p === "/api/setting" && m === "POST") return json(await einstellung(db, await koerper(anfrage), jetzt));
    return json({fehler: "unbekannter-endpunkt"}, 404);
  } catch (e) {
    return json({fehler: e.schluessel || "fehler"}, e.status || 500);
  }
}

async function koerper(anfrage) {
  try { return await anfrage.json(); } catch (e) { throw fehler("json-ungueltig"); }
}

/* ---- Lesen ---------------------------------------------------------- */

/* Das ETag hängt am tatsächlichen Inhalt, nicht an Zählern: Löschungen und
   das tägliche Weiterrücken des Fensters sind damit von selbst mit drin. */
async function stand(db, ifNoneMatch, jetzt) {
  const body = JSON.stringify(await lesen(db, jetzt));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
  const etag = '"' + [...new Uint8Array(digest)].slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0")).join("") + '"';
  const kopf = {"content-type": "application/json; charset=utf-8", "cache-control": "no-store", etag};
  if (ifNoneMatch && ifNoneMatch === etag) return new Response(null, {status: 304, headers: kopf});
  return new Response(body, {status: 200, headers: kopf});
}

export async function lesen(db, jetzt) {
  const seit = tagVorTagen(TAGE_ZURUECK, jetzt || Date.now());
  const [leute, zeilen, einst] = await Promise.all([
    db.prepare("SELECT id, name, created_at FROM people ORDER BY created_at").all(),
    db.prepare("SELECT date, person_id, habit, value FROM entries WHERE date >= ?").bind(seit).all(),
    db.prepare("SELECT person_id, key, value, ab FROM settings").all()
  ]);
  const log = {};
  for (const z of zeilen.results) {
    let wert;
    /* Eine unlesbare Zeile darf nicht den ganzen Endpunkt umlegen. */
    try { wert = JSON.parse(z.value); } catch (e) { continue; }
    ((log[z.date] ||= {})[z.person_id] ||= {})[z.habit] = wert;
  }
  const settings = {};
  for (const z of einst.results) {
    let wert;
    try { wert = JSON.parse(z.value); } catch (e) { continue; }
    (settings[z.person_id] ||= {})[z.key] = {wert, ab: z.ab};
  }
  return {people: leute.results, log, settings};
}

/* ---- Schreiben -------------------------------------------------------- */

function sauberName(roh) {
  const name = typeof roh === "string" ? roh.replace(STEUERZEICHEN, " ").trim() : "";
  if (!name) throw fehler("name-leer");
  if (name.length > NAME_MAX) throw fehler("name-zu-lang");
  return name;
}

function neueId() { return "p" + crypto.randomUUID().replace(/-/g, "").slice(0, 8); }

/* Zählen und Einfügen in einer Anweisung: zwischen ein getrenntes COUNT und
   den INSERT passt sonst ein zweiter Request. */
function personAnlegen(db, id, name, jetzt) {
  return db.prepare(
    `INSERT INTO people (id, name, created_at)
     SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM people) < ${MAX_PERSONEN}`
  ).bind(id, name, jetzt);
}

function istDoppelt(e) { return /unique|constraint/i.test((e && e.message) || ""); }

async function person(db, body, jetzt) {
  const name = sauberName(body && body.name);
  const id = neueId();
  let res;
  try { res = await personAnlegen(db, id, name, jetzt).run(); }
  catch (e) { if (istDoppelt(e)) throw fehler("name-vergeben", 409); throw e; }
  if (!res || !res.meta || !res.meta.changes) throw fehler("zu-viele-personen", 409);
  return {id, name};
}

/**
 * Person und erste Einstellungen, atomar. Die Einstellungen werden nur
 * geschrieben, wenn die Person im selben Zug entstanden ist — sonst blieben
 * sie als Waisen zurück, wenn die Obergrenze erreicht ist.
 */
async function einrichtung(db, body, jetzt) {
  const name = sauberName(body && body.name);
  const liste = Array.isArray(body && body.einstellungen) ? body.einstellungen : [];
  if (liste.length > 8) throw fehler("zu-viele-einstellungen");
  const geprueft = liste.map((e) => {
    if (!SCHLUESSEL.test((e && e.schluessel) || "")) throw fehler("schluessel-ungueltig");
    if (!TAG.test((e && e.ab) || "")) throw fehler("datum-ungueltig");
    if (e.ab > tagVorTagen(-1, jetzt)) throw fehler("datum-in-zukunft");
    if (leer(e.wert)) throw fehler("wert-ungueltig");
    return {schluessel: e.schluessel, wert: JSON.stringify(normalisiere(e.wert)), ab: e.ab};
  });

  const id = neueId();
  const befehle = [personAnlegen(db, id, name, jetzt)].concat(geprueft.map((e) =>
    db.prepare(
      `INSERT INTO settings (person_id, key, value, ab, updated_at)
       SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM people WHERE id = ?)`
    ).bind(id, e.schluessel, e.wert, e.ab, jetzt, id)));
  let res;
  try { res = await db.batch(befehle); }
  catch (e) { if (istDoppelt(e)) throw fehler("name-vergeben", 409); throw e; }
  if (!res[0] || !res[0].meta || !res[0].meta.changes) throw fehler("zu-viele-personen", 409);
  return {id, name};
}

async function bekannt(db, id) {
  if (!PERSON.test(id || "")) throw fehler("person-ungueltig");
  const da = await db.prepare("SELECT 1 FROM people WHERE id = ?").bind(id).first();
  if (!da) throw fehler("person-unbekannt", 404);
}

async function eintrag(db, body, jetzt) {
  const date = body && body.date, habit = body && body.habit;
  const value = body && body.value !== undefined ? body.value : null;
  if (!TAG.test(date || "")) throw fehler("datum-ungueltig");
  if (!SCHLUESSEL.test(habit || "")) throw fehler("schluessel-ungueltig");
  if (date > tagVorTagen(-1, jetzt)) throw fehler("datum-in-zukunft");
  await bekannt(db, body && body.person);

  /* Leer heißt weg — auch die leere Liste und ein Text, von dem nach dem
     Trimmen nichts bleibt. */
  if (leer(value)) {
    await db.prepare("DELETE FROM entries WHERE date = ? AND person_id = ? AND habit = ?")
      .bind(date, body.person, habit).run();
    return {ok: true, geloescht: true};
  }
  await db.prepare(
    `INSERT INTO entries (date, person_id, habit, value, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (date, person_id, habit) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).bind(date, body.person, habit, JSON.stringify(normalisiere(value)), jetzt).run();
  return {ok: true};
}

async function einstellung(db, body, jetzt) {
  const key = body && body.key, ab = body && body.ab;
  const value = body && body.value !== undefined ? body.value : null;
  if (!SCHLUESSEL.test(key || "")) throw fehler("schluessel-ungueltig");
  if (!TAG.test(ab || "")) throw fehler("datum-ungueltig");
  await bekannt(db, body && body.person);

  if (leer(value)) {
    await db.prepare("DELETE FROM settings WHERE person_id = ? AND key = ?").bind(body.person, key).run();
    return {ok: true, geloescht: true};
  }
  await db.prepare(
    `INSERT INTO settings (person_id, key, value, ab, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (person_id, key) DO UPDATE SET value = excluded.value, ab = excluded.ab,
       updated_at = excluded.updated_at`
  ).bind(body.person, key, JSON.stringify(normalisiere(value)), ab, jetzt).run();
  return {ok: true};
}

/* ---- Der Wertevertrag -------------------------------------------------- */

/** Zählt als "weg". */
export function leer(v) {
  if (v === null || v === undefined || v === false || v === 0) return true;
  if (Array.isArray(v)) return !v.length;
  if (typeof v === "string") return !v.trim();
  return false;
}

/**
 * Erlaubt sind: true, eine kleine Zahl, eine Liste kleiner Zahlen, ein
 * kurzer Text, ein kleines Mess-Objekt aus ganzen Zahlen — und, neu im Kern,
 * ein Ort: {lat, lon}. Den brauchte die App nicht, weil ihr Ort fest
 * eingebaut war.
 */
export function normalisiere(v) {
  if (v === true) return true;
  if (typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 99) return v;
  if (Array.isArray(v)) {
    /* Erst messen, dann filtern. */
    if (v.length > 64) throw fehler("wert-ungueltig");
    const liste = v.filter((n) => Number.isInteger(n) && n >= 0 && n < 64);
    if (!liste.length) throw fehler("wert-ungueltig");
    return [...new Set(liste)].sort((a, b) => a - b);
  }
  if (typeof v === "string") {
    const t = v.replace(STEUERZEICHEN, " ").trim().slice(0, 280);
    if (!t) throw fehler("wert-ungueltig");
    return t;
  }
  if (v && typeof v === "object") {
    const k = Object.keys(v).sort();
    if (k.length === 2 && k[0] === "lat" && k[1] === "lon") {
      const lat = +v.lat, lon = +v.lon;
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        throw fehler("wert-ungueltig");
      /* Drei Stellen sind gut hundert Meter — für den Sonnenstand mehr als
         genug, für eine Adresse zu grob. Mit Absicht. */
      return {lat: Math.round(lat * 1000) / 1000, lon: Math.round(lon * 1000) / 1000};
    }
    if (!k.length || k.length > 8) throw fehler("wert-ungueltig");
    const out = {};
    for (const s of k) {
      if (!/^[a-z]{1,4}$/.test(s)) throw fehler("wert-ungueltig");
      const n = v[s];
      if (!Number.isInteger(n) || n < 0 || n > 100000) throw fehler("wert-ungueltig");
      out[s] = n;
    }
    return out;
  }
  throw fehler("wert-ungueltig");
}
