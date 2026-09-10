/* =====================================================================
   Der Tageskontext

   Was der Begleiter und die Effekt-Auswahl vom Tag wissen:

       tag          Kurtag, ab 1. Die Schwelle für jedes `ab`.
       st           Tage am Stück (lauf.js, ein Leertag beendet nichts).
       n            Wie viel heute schon steht. Der Schwung des Tages.
       best         Der längste Lauf ohne Lücke.
       name         Wie die Person heißt.
       p            "nacht" | "morgen" | "tag" | "abend" (sonne.js).
       tiefe        Wie tief in der Nacht, 0..1.
       gesternLeer  Gestern war nichts — aber nur, wenn es gestern schon
                    jemanden gab, der etwas hätte eintragen können.
       v, vtext     Der Vorschlag des Wirts, als Schlüssel und als Satz.

   ## Was hier nicht steht

   Der Kern schlägt nichts vor. Welche Kleinigkeit gerade passt, weiß nur
   die App — sie reicht `vorschlag()` hinein. Und was eine App darüber
   hinaus braucht (die Vier-Wochen-Kur zählte `sieben`), hängt sie über
   `mehr()` an. Die Sätze greifen per Platzhalter darauf zu; der Kern
   kennt die Namen nicht.

   Herkunft: ctx() im `cat`-Controller in lifetracker/public/app.js.
   ===================================================================== */

import { heute, verschiebe, tagNummer } from "./datum.js";
import { lauf, besterLauf } from "./lauf.js";
import { phase, nachtTiefe } from "./sonne.js";

/**
 * @param {object} o
 * @param {function} o.dabei       (tag) → bool. Mit Unterschrift, siehe lauf.js.
 * @param {function} [o.anzahl]    (tag) → Zahl der Einträge. Voreingestellt:
 *                                 1, wenn dabei, sonst 0.
 * @param {string} [o.start]       Kurstart "JJJJ-MM-TT" — Tag 1. Ohne: heute.
 * @param {string} [o.seit]        Seit wann es die Person gibt. Voreingestellt: start.
 * @param {string} [o.name]
 * @param {number} [o.jetzt]       Zeitstempel. Voreingestellt: jetzt.
 * @param {object} [o.ort]         {lat, lon}. Voreingestellt: Berlin.
 * @param {function} [o.vorschlag] () → {v, vtext} oder null.
 * @param {function} [o.mehr]      (kontext) → weitere Felder der App.
 */
export function tageskontext(o) {
  const jetzt = o.jetzt === undefined ? Date.now() : o.jetzt;
  const t = heute(jetzt);
  const gestern = verschiebe(t, -1);
  const seit = o.seit || o.start;
  const anzahl = o.anzahl || ((tag) => (o.dabei(tag) ? 1 : 0));
  const vor = (o.vorschlag && o.vorschlag()) || null;
  const c = {
    tag: Math.max(1, tagNummer(o.start || t, t)),
    st: lauf(o.dabei, t),
    n: anzahl(t),
    best: besterLauf(o.dabei, t),
    name: o.name || "",
    p: phase(jetzt, o.ort),
    tiefe: nachtTiefe(jetzt, o.ort),
    gesternLeer: (!seit || seit <= gestern) && !o.dabei(gestern),
    v: vor ? vor.v : null,
    vtext: vor ? vor.vtext || "" : ""
  };
  return o.mehr ? Object.assign(c, o.mehr(c)) : c;
}
