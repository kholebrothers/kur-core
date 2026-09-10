/* =====================================================================
   Die Einrichtung

   Was einem Erstnutzer begegnet, bevor es überhaupt etwas zu tun gibt.
   Zwei Schritte, und nur der zweite ist wichtig:

       name       Wer bist du? Eine Zeile, mehr nicht.
       vorsatz    Das erste Commitment. Hier wird unterschrieben.

   **Datum und Ort werden nicht gefragt.** Sie werden gesetzt: das
   Startdatum ist heute, der Ort kommt vom Wirt. Beides sind Fragen, auf
   die ein Erstnutzer keine interessante Antwort hat, und jede davon
   verwässert die eine, die zählt. Wer den Ort nicht kennt, liefert `null`
   — dann bleibt es bei der Vorgabe des Wirts.

   ## Diese Datei schreibt nichts

   Sie kennt kein `fetch`, kein DOM, keinen Speicher. Sie führt den Ablauf
   und sagt am Ende, **was geschrieben werden soll**; geschrieben wird
   woanders. Damit ist sie vollständig prüfbar, ohne dass irgendwo ein
   Server oder ein Browser steht.

   ## Und sie spricht nicht

   Kein Satz dieses Dialogs steht hier. Fehler kommen als Schlüssel heraus
   (`"name-leer"`, `"unterschrift-leer"`), nicht als Text — die App setzt
   ihre eigenen Worte dafür ein. Ein Kern, der einen Fehler auf Deutsch
   meldet, hat eine Sprache mitgeliefert, die niemand bestellt hat.

   ## Die Datenschlüssel sind unantastbar

   Was herauskommt, benutzt `start` und `pledge` — genau die Namen, die in
   D1 stehen. Umbenannt wird nur, was im Quelltext lebt.
   ===================================================================== */

import { heute as heuteLokal } from "./datum.js";

/** Die Schritte, in dieser Reihenfolge. */
export const SCHRITTE = ["name", "vorsatz"];

/* Wie streng die Unterschrift geprüft wird. Voreingestellt so, wie die
   Vier-Wochen-Kur es hält: irgendetwas muss dastehen. Wer will, dass wirklich
   der eigene Name dasteht, stellt auf "wie-der-name" — das ist eine Frage
   der Haltung, nicht der Mechanik, und deshalb Konfiguration. */
const UNTERSCHRIFT = "nicht-leer";

const NAME_MAX = 24;

/**
 * @param {object} [o]
 * @param {function} [o.heute]       () → "JJJJ-MM-TT". Voreingestellt: heute, lokal.
 * @param {function} [o.ort]         () → {lat, lon} oder null.
 * @param {function} [o.pruefeName]  (name) → null oder ein Fehlerschlüssel.
 *                                   Ob ein Name schon vergeben ist, weiß nur
 *                                   der Wirt — er hat die Liste.
 * @param {string} [o.unterschrift]  "nicht-leer" | "wie-der-name"
 * @param {number} [o.nameMax]
 */
export function erzeugeEinrichtung(o) {
  o = o || {};
  /* Lokal, nicht UTC — sonst ist zwischen Mitternacht und zwei Uhr in Berlin
     "heute" noch gestern. Siehe datum.js. */
  const heute = o.heute || (() => heuteLokal());
  const ortVon = o.ort || (() => null);
  const pruefeName = o.pruefeName || (() => null);
  const strenge = o.unterschrift || UNTERSCHRIFT;
  const nameMax = o.nameMax || NAME_MAX;

  const felder = {name: "", unterschrift: ""};
  let index = 0;
  let abgeschlossen = false;

  const sauber = (s) => String(s === null || s === undefined ? "" : s).trim();

  /* Ein Schritt prüft nur sich selbst. Wer weiter will, muss ihn bestehen —
     und wer zurückgeht, verliert nichts. */
  function fehlerVon(schritt) {
    if (schritt === "name") {
      const n = sauber(felder.name);
      if (!n) return "name-leer";
      if (n.length > nameMax) return "name-zu-lang";
      return pruefeName(n) || null;
    }
    if (schritt === "vorsatz") {
      const u = sauber(felder.unterschrift);
      if (!u) return "unterschrift-leer";
      if (strenge === "wie-der-name" &&
          u.toLocaleLowerCase() !== sauber(felder.name).toLocaleLowerCase())
        return "unterschrift-passt-nicht";
      return null;
    }
    return null;
  }

  function schritt() { return abgeschlossen ? "fertig" : SCHRITTE[index]; }
  function fehler() { return abgeschlossen ? null : fehlerVon(SCHRITTE[index]); }

  /* Ein Feld setzen. Das darf jederzeit passieren, auch mit Unsinn — geprüft
     wird beim Weitergehen, nicht beim Tippen. Wer schon beim ersten Buchstaben
     „zu kurz" anzeigt, schimpft mit jemandem, der gerade erst anfängt. */
  function setzen(feld, wert) {
    if (!(feld in felder)) return false;
    if (abgeschlossen) return false;
    felder[feld] = wert === null || wert === undefined ? "" : String(wert);
    return true;
  }

  function weiter() {
    if (abgeschlossen) return false;
    if (fehlerVon(SCHRITTE[index])) return false;
    if (index + 1 < SCHRITTE.length) { index++; return true; }
    abgeschlossen = true;
    return true;
  }

  function zurueck() {
    if (abgeschlossen) { abgeschlossen = false; index = SCHRITTE.length - 1; return true; }
    if (index === 0) return false;
    index--;
    return true;
  }

  function fertig() { return abgeschlossen; }

  /**
   * Was geschrieben werden soll — nicht mehr und nicht weniger. Vor dem
   * letzten Schritt gibt es das nicht: ein halber Vorsatz ist keiner.
   *
   * `start` und `pledge` gelten **ab** dem Tag, an dem unterschrieben wurde.
   * Das ist keine Feinheit: die Unterschrift darf nicht mit dem Log
   * verfallen, sonst wird nach drei Monaten erneut danach gefragt, obwohl
   * das Startdatum noch steht.
   */
  function ergebnis() {
    if (!abgeschlossen) return null;
    const tag = heute();
    const ort = ortVon();
    const einstellungen = [
      {schluessel: "start", wert: tag, ab: tag},
      {schluessel: "pledge", wert: true, ab: tag}
    ];
    if (ort) einstellungen.push({schluessel: "ort", wert: ort, ab: tag});
    return {
      person: {name: sauber(felder.name)},
      unterschrift: sauber(felder.unterschrift),
      einstellungen
    };
  }

  /** Alles, was eine Ansicht braucht, in einem Stück. */
  function stand() {
    return {
      schritt: schritt(),
      nummer: abgeschlossen ? SCHRITTE.length : index + 1,
      von: SCHRITTE.length,
      fertig: abgeschlossen,
      fehler: fehler(),
      name: felder.name,
      unterschrift: felder.unterschrift
    };
  }

  return {schritte: SCHRITTE.slice(), schritt, stand, setzen, weiter, zurueck,
          fehler, fertig, ergebnis};
}

export default erzeugeEinrichtung;
