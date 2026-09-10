/* =====================================================================
   Das Schaufenster — BELEGUNG, kein Kerninhalt.

   Eine Wirtsanwendung nach dem Vorbild der Vier-Wochen-Kur, die mit dem
   Kern mitwächst. Im Moment ist das: ein Kopf und eine Heldenkarte. Wer
   neu ist, wird in der Karte eingerichtet; danach zeigt sie den Lauf.

   Die Zahlen sind echt — gerechnet aus dem, was gespeichert ist, mit
   `domaene/lauf.js`, nicht ausgedacht. Gespeichert wird vorerst in diesem
   Browser; einen Server hat der Kern noch nicht (Fahrplan-Schritt 5).

   Der Kern importiert von hier nichts. Diese Datei importiert ihn.
   ===================================================================== */

import { heute, verschiebe, tagNummer } from "../domaene/datum.js";
import { lauf, kette, mitUnterschrift } from "../domaene/lauf.js";
import { einrichten, zeichneHeld } from "./held.js";

window.__gestartet = true;

const $ = (id) => document.getElementById(id);
const FARBE = "#43724D";                 // die eine Person dieser Seite
const SPEICHER = "schaufenster.kur";

/* ---- Speicher ----------------------------------------------------- */
/* Er kann schon beim Hinsehen werfen — in einem privaten Fenster oder wenn
   der Browser Websitedaten sperrt. Dann eben nur für diesen Besuch. */
function speicher() {
  try { const s = window.localStorage; s.getItem("x"); return s; } catch (e) { return null; }
}
function laden() {
  try { const s = speicher(); return s ? JSON.parse(s.getItem(SPEICHER) || "null") : null; }
  catch (e) { return null; }
}
function sichern(daten) {
  try { const s = speicher(); if (s) s.setItem(SPEICHER, JSON.stringify(daten)); } catch (e) {}
}

/* Was die Einrichtung ergab, so abgelegt, wie D1 es ablegen würde:
   Einstellungen mit Wert und `ab`, dazu ein Log je Tag. */
function ablegen(ergebnis) {
  const daten = {person: ergebnis.person, einstellungen: {}, log: {}};
  for (const e of ergebnis.einstellungen) daten.einstellungen[e.schluessel] = {wert: e.wert, ab: e.ab};
  sichern(daten);
  return daten;
}

/* ---- Was die Karte zeigt ------------------------------------------ */
function zahlen(daten, frisch) {
  const t = heute();
  const pledge = daten.einstellungen.pledge;
  /* Dabei ist, wer an dem Tag etwas im Log hat — und der Tag der
     Unterschrift zählt immer. Die Regel steht im Kern, nicht hier. */
  const dabei = mitUnterschrift((tag) => !!daten.log[tag], pledge && pledge.ab);
  return {
    lauf: lauf(dabei, t),
    tagNr: tagNummer(daten.einstellungen.start.wert, t),
    heuteDabei: dabei(t),
    gesternLeer: !dabei(verschiebe(t, -1)),
    kette: kette(dabei, t),
    farbe: FARBE,
    frisch
  };
}

function initialen(name) {
  const t = name.trim().split(/\s+/);
  return (t[0][0] + (t[1] ? t[1][0] : "")).toUpperCase();
}

function kopf(daten, z) {
  $("tag-kopf").textContent = "Tag " + z.tagNr;
  $("flamme").hidden = !z.lauf;
  $("flamme-n").textContent = z.lauf;
  const av = $("avatar");
  /* Der Ring nimmt die Farbe über currentColor; die Initialen stehen deshalb
     in einem eigenen Element, sonst hätten sie dieselbe Farbe wie der Grund. */
  const ini = document.createElement("span");
  ini.textContent = initialen(daten.person.name);
  av.replaceChildren(ini);
  av.style.background = FARBE;
  av.style.color = FARBE;
  av.setAttribute("aria-label", daten.person.name);
  av.hidden = false;
}

/* ---- Und los ------------------------------------------------------ */
(async function los() {
  let daten = laden();
  if (!daten) {
    daten = ablegen(await einrichten($("hero")));
    const z = zahlen(daten, true);
    zeichneHeld($("hero"), z);
    /* Der Kopf kommt einen Moment später. Erst füllt sich der Punkt, dann
       steht oben, wer da ist — nacheinander, nicht alles auf einmal. */
    setTimeout(() => kopf(daten, z), 900);
    return;
  }
  const z = zahlen(daten, false);
  zeichneHeld($("hero"), z);
  kopf(daten, z);
})().catch((e) => window.__fehlerZeigen && window.__fehlerZeigen(e));

/* Neu anfangen versteckt sich hinter dem eigenen Kreis: einmal tippen
   zeigt es, ein zweites Mal auf den Knopf löscht. Kein Dialog. */
$("avatar").addEventListener("click", () => {
  const offen = $("neu").hidden;
  $("neu").hidden = !offen;
  $("avatar").setAttribute("aria-expanded", String(offen));
});
$("neu").addEventListener("click", () => {
  try { const s = speicher(); if (s) s.removeItem(SPEICHER); } catch (e) {}
  location.reload();
});

/* Der Kopf bekommt beim Scrollen eine Linie, wie in der App. */
addEventListener("scroll", () => $("top").classList.toggle("stuck", scrollY > 4), {passive: true});
