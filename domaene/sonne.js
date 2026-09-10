/* =====================================================================
   Sonnenstand

   Grobe Sonnenzeiten (NOAA-Näherung, auf ein paar Minuten genau genug).
   Danach richtet sich, was "morgens" heißt und wann Nacht ist — nicht
   nach festen Stunden. Im Dezember ist um halb drei schon Abend.

   ## Der Ort ist Konfiguration

   In der App standen `LAT`/`LON` fest auf Berlin. Hier wird der Ort
   hineingereicht (`{lat, lon}`, so wie `einrichtung.js` ihn schreibt);
   ohne Ort gilt Berlin, damit die Vier-Wochen-Kur beim Umstieg nichts
   merkt. Die Näherung selbst ist Mechanik.

   Alle Minutenangaben sind Minuten seit Mitternacht in **lokaler** Zeit,
   wie überall in `domaene/`.

   Herkunft: sonne(), phase(), nachtTiefe() in lifetracker/public/app.js.
   ===================================================================== */

import { alsDatum, heute } from "./datum.js";

export const BERLIN = {lat: 52.52, lon: 13.405};

/* Ab hier ist Nacht, egal wie hell es noch ist — im Juni geht die Sonne in
   Berlin erst um halb zehn unter. */
const NACHT_AB = 22 * 60;

/** Sonnenauf- und -untergang an einem Tag, in Minuten lokaler Zeit. */
export function sonne(tag, ort) {
  const o = ort || BERLIN;
  const d = alsDatum(tag);
  // Runden, nicht abschneiden: über die Zeitumstellung fehlt bzw. kommt
  // eine Stunde dazu, und floor macht daraus einen ganzen Tag Fehler.
  const tagImJahr = Math.round((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const rad = Math.PI / 180;
  const gamma = 2 * Math.PI / 365 * (tagImJahr - 1);
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
               - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
             - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
             - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const cosH = Math.cos(90.833 * rad) / (Math.cos(o.lat * rad) * Math.cos(decl))
             - Math.tan(o.lat * rad) * Math.tan(decl);
  if (cosH > 1 || cosH < -1) return {auf: 6 * 60, unter: 20 * 60};   // Polartag/-nacht
  const ha = Math.acos(cosH) / rad;
  // Minuten in UTC, danach in die lokale Zone schieben.
  const aufUTC = 720 + 4 * (-o.lon - ha) - eqtime;
  const unterUTC = 720 + 4 * (-o.lon + ha) - eqtime;
  const versatz = -d.getTimezoneOffset();
  return {auf: Math.round(aufUTC + versatz), unter: Math.round(unterUTC + versatz)};
}

function minuteVon(jetzt) {
  const d = new Date(jetzt);
  return d.getHours() * 60 + d.getMinutes();
}

/**
 * Die Tageszeit: "nacht" | "morgen" | "tag" | "abend".
 * @param {number} [jetzt]  Zeitstempel; voreingestellt: jetzt.
 */
export function phase(jetzt, ort) {
  const t = jetzt === undefined ? Date.now() : jetzt;
  const m = minuteVon(t), s = sonne(heute(t), ort);
  if (m < s.auf - 45 || m >= NACHT_AB) return "nacht";
  if (m < s.auf + 240) return "morgen";
  if (m < s.unter - 120) return "tag";
  return "abend";
}

/**
 * Wie tief in der Nacht: 0 = gerade erst oder schon fast Morgen,
 * 1 = mitten drin. Am Tag 0.
 *
 * Sie steigt ab 22 Uhr über drei Stunden an und flacht in den vier Stunden
 * vor Sonnenaufgang wieder ab. In der App fiel sie um Mitternacht auf null
 * und stieg danach bis zum Aufgang — siehe docs/HERKUNFT.md.
 */
export function nachtTiefe(jetzt, ort) {
  const t = jetzt === undefined ? Date.now() : jetzt;
  const m = minuteVon(t);
  if (m >= NACHT_AB) return Math.min(1, (m - NACHT_AB) / 180);
  const s = sonne(heute(t), ort);
  if (m >= s.auf) return 0;
  const seit22 = m + 24 * 60 - NACHT_AB;
  return Math.max(0, Math.min(1, seit22 / 180, (s.auf - m) / 240));
}

/**
 * Tageslichtdauer in Stunden, für die Anzeige. Dieselbe Näherung wie
 * sonne(), aber nur nach Breitengrad: am Polartag 24, in der Polarnacht 0
 * (sonne() fällt dort auf feste Zeiten zurück).
 * @param {string} datum  "JJJJ-MM-TT"
 * @param {number} breite Breitengrad in Grad
 */
export function tageslicht(datum, breite) {
  const [jahr, monat, tag] = datum.split("-").map(Number);
  const tagImJahr = (Date.UTC(jahr, monat - 1, tag) - Date.UTC(jahr, 0, 0)) / 86400000;
  const rad = Math.PI / 180;
  const gamma = 2 * Math.PI / 365 * (tagImJahr - 1);
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
             - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
             - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const cosH = Math.cos(90.833 * rad) / (Math.cos(breite * rad) * Math.cos(decl))
             - Math.tan(breite * rad) * Math.tan(decl);
  if (cosH >= 1) return 0;
  if (cosH <= -1) return 24;
  return 8 * Math.acos(cosH) / rad / 60;
}
