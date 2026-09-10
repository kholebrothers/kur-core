/* =====================================================================
   Eigene Kleinigkeiten

   Neben dem täglichen Minimum darf jede Person anlegen, was für sie
   dazugehört: aus Vorschlägen der App gewählt oder selbst geschrieben.
   Und zwar ab dem ersten Tag — die App fragte erst ab Tag 2 ("am ersten
   ist genug los"), und dann nur nach drei aus ihrem festen Katalog.

   ## Wie sie gespeichert werden

   Ohne neue Tabelle und ohne neuen Wertetyp:

       Einstellung   o-<name>  →  "Der Name, wie getippt"   ab: Tag des Anlegens
       Eintrag       o-<name>  →  true                      am Tag, an dem sie steht

   Dieselbe id in beiden Tabellen. Das Präfix `o-` hält sie fern von allem,
   was schon in D1 steht (`kein-druck`, `start`, `pledge`, `plan-*`, die
   Habit-ids der Kur). Wer eine Option entfernt, löscht die Einstellung;
   die abgehakten Tage bleiben, was sie waren.

   Diese Datei schreibt nichts und spricht nicht: Fehler kommen als
   Schlüssel heraus, geschrieben wird beim Wirt.
   ===================================================================== */

export const PRAEFIX = "o-";
export const MAX_OPTIONEN = 8;
export const NAME_MAX = 40;

/* Der Server erlaubt Schlüssel aus [a-z0-9-], höchstens 32 Zeichen. */
const SCHLUESSEL_MAX = 32;

const UMLAUTE = {"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"};

/** Ein kurzer, stabiler Fingerabdruck für Namen ohne einen einzigen Buchstaben. */
function streuwert(t) {
  let h = 5381;
  for (const z of t) h = ((h * 33) ^ z.codePointAt(0)) >>> 0;
  return h.toString(36);
}

/** Die id zu einem Namen: klein, ohne Umlaute, mit Präfix. */
export function idFuer(name) {
  const t = String(name).trim().toLocaleLowerCase("de");
  let s = t.replace(/[äöüß]/g, (z) => UMLAUTE[z])
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!s) s = streuwert(t);
  return (PRAEFIX + s).slice(0, SCHLUESSEL_MAX).replace(/-+$/, "");
}

export function istOption(schluessel) {
  return String(schluessel).startsWith(PRAEFIX);
}

/**
 * Die Optionen einer Person, aus ihren Einstellungen (wie in /api/state:
 * `{schluessel: {wert, ab}}`). Mit `tag` nur die, die an dem Tag schon
 * angelegt waren. Sortiert nach dem Tag des Anlegens, dann nach Namen.
 */
export function optionenAus(einstellungen, tag) {
  return Object.entries(einstellungen || {})
    .filter(([k, e]) => istOption(k) && e && typeof e.wert === "string")
    .map(([id, e]) => ({id, name: e.wert, ab: e.ab}))
    .filter((o) => !tag || !o.ab || o.ab <= tag)
    .sort((a, b) => (a.ab || "").localeCompare(b.ab || "") || a.name.localeCompare(b.name, "de"));
}

/**
 * Eine neue Option prüfen. Gibt `{id, name, ab}` zurück — das, was als
 * Einstellung geschrieben werden soll — oder `{fehler}`.
 *
 * @param {string} name
 * @param {Array} vorhandene  optionenAus(...)
 * @param {string} heute      "JJJJ-MM-TT" — ab dann gilt sie.
 * @param {object} [o]        {max}
 */
export function neueOption(name, vorhandene, heute, o) {
  const max = (o && o.max) || MAX_OPTIONEN;
  const n = String(name || "").replace(/\s+/g, " ").trim();
  if (!n) return {fehler: "name-leer"};
  if (n.length > NAME_MAX) return {fehler: "name-zu-lang"};
  const da = vorhandene || [];
  if (da.length >= max) return {fehler: "zu-viele"};
  if (da.some((x) => x.name.toLocaleLowerCase("de") === n.toLocaleLowerCase("de"))) return {fehler: "gibt-es-schon"};
  const basis = idFuer(n);
  let id = basis;
  for (let i = 2; da.some((x) => x.id === id); i++) id = basis.slice(0, SCHLUESSEL_MAX - 1 - String(i).length) + "-" + i;
  return {id, name: n, ab: heute};
}
