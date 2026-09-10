/* =====================================================================
   Lauf und Kette

   Wie viele Tage jemand dabei ist, und wie viele davon die Kette zeigt.

   ## Was "dabei" heißt, entscheidet der Aufrufer

   Jede Funktion hier bekommt `dabei(tag) → bool`. Ob dafür ein Häkchen
   reicht, eine bestimmte Menge oder eine Unterschrift, ist nicht Sache
   dieser Datei. Sie rechnet nur, was daraus folgt.

   ## Die Anmeldung zählt

   Der Tag, an dem jemand unterschreibt, **ist** ein Tag dabei. Wer sich
   anmeldet, hat an diesem Tag schon mehr getan als nichts — und die Kette
   soll mit einem vollen Punkt anfangen, nicht mit einem leeren, der ab dem
   ersten Morgen vorwurfsvoll dasteht. `mitUnterschrift()` baut das in ein
   bestehendes `dabei` ein. Dafür braucht es keinen neuen Datenschlüssel:
   `pledge` steht mit seinem `ab` schon in D1.

   ## Ein Leertag beendet nichts

   Ein einzelner ausgelassener Tag beendet den Lauf nicht, zwei
   hintereinander schon. Ein Aussetzer stört die Gewohnheit kaum; was
   schadet, ist das Gefühl, die Kette sei sowieso hin. Und der laufende Tag
   zählt erst, wenn etwas drin steht — sonst stünde der Lauf jeden Morgen um
   null Uhr auf null.

   ## Die Kette rastet auf der Fibonacci-Leiter ein

   Sie zeigt den ganzen Lauf, wächst aber nicht Tag für Tag, sondern springt
   eine Stufe, sobald der Lauf die alte sprengt: 1, 2, 3, 5, 8, 13, 21, 34.
   Die leeren Punkte hinten sind der Weg bis zur nächsten Stufe. Am ersten
   Tag ist es genau ein Punkt, und der ist voll.

   In der App begann die Leiter bei 5 — am ersten Tag standen vier leere
   Punkte neben einem vollen, bevor überhaupt etwas war. Hier beginnt sie
   bei 1.

   Herkunft: personStreak(), kettenFenster(), dabeiIn() in
   lifetracker/public/app.js.
   ===================================================================== */

import { verschiebe } from "./datum.js";

/** Die Fibonacci-Leiter bis einschließlich `max`, ohne die doppelte 1. */
export function fibonacciBis(max) {
  const out = [];
  let a = 1, b = 2;
  while (a <= max) { out.push(a); [a, b] = [b, a + b]; }
  return out;
}

/* 34 ist eine Stufe über den 28 Tagen der Kur: sie passt ganz hinein, und
   die letzte Stufe überlebt ihr Ende. Eine App ohne diesen Bogen reicht
   eine eigene Leiter hinein. */
export const LEITER = fibonacciBis(34);

/** Der Tag der Unterschrift zählt als dabei — siehe oben. */
export function mitUnterschrift(dabei, unterschriebenAm) {
  return (tag) => (!!unterschriebenAm && tag === unterschriebenAm) || !!dabei(tag);
}

/**
 * Wie viele Tage am Stück, bis heute. Heute zählt nur, wenn heute schon
 * etwas steht; ein einzelner Leertag unterbricht nicht.
 */
export function lauf(dabei, heute, grenze) {
  let d = heute;
  if (!dabei(d)) d = verschiebe(d, -1);        // heute ist noch offen
  let n = 0, luecke = 0;
  for (let i = 0; i < (grenze || 400); i++) {
    if (dabei(d)) { n++; luecke = 0; }
    else { luecke++; if (luecke >= 2) break; }
    d = verschiebe(d, -1);
  }
  return n;
}

/**
 * Der längste Lauf in den letzten `tage` Tagen (voreingestellt 90, wie die
 * Heatmap der App). Anders als `lauf()` ohne Lücke: ein bester Lauf, der
 * Leertage schluckt, wäre nur ein bester Zeitraum.
 */
export function besterLauf(dabei, heute, tage) {
  const n = tage || 90;
  let best = 0, jetzt = 0, d = verschiebe(heute, -(n - 1));
  for (let i = 0; i < n; i++) {
    jetzt = dabei(d) ? jetzt + 1 : 0;
    if (jetzt > best) best = jetzt;
    d = verschiebe(d, 1);
  }
  return best;
}

/** An wie vielen der letzten `tage` Tage war jemand dabei? */
export function dabeiIn(dabei, bis, tage) {
  let n = 0;
  for (let i = 0; i < tage; i++) if (dabei(verschiebe(bis, -i))) n++;
  return n;
}

/**
 * Wie viele Punkte die Kette zeigt: die kleinste Stufe der Leiter, die den
 * Lauf ganz fasst. Der Lauf toleriert einen Leertag — der ist dann als leerer
 * Punkt zu sehen, statt die Kette zu beenden.
 */
export function kettenFenster(dabei, heute, leiter) {
  const L = leiter || LEITER, max = L[L.length - 1];
  let d = heute, luecke = 0, weit = 0;
  for (let i = 0; i < max; i++) {
    if (dabei(d)) { luecke = 0; weit = i + 1; }
    else { luecke++; if (luecke >= 2) break; }
    d = verschiebe(d, -1);
  }
  for (const stufe of L) if (stufe >= weit) return stufe;
  return max;
}

/**
 * Die Kette selbst: heute zuerst, dann rückwärts, so lang wie ihr Fenster.
 * Heute steht vorn, damit der Punkt, der sich heute füllt, immer an
 * derselben Stelle ist.
 */
export function kette(dabei, heute, leiter) {
  const n = kettenFenster(dabei, heute, leiter);
  const out = [];
  for (let i = 0; i < n; i++) {
    const tag = verschiebe(heute, -i);
    out.push({tag, dabei: !!dabei(tag), heute: i === 0});
  }
  return out;
}
