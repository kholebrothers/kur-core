/* =====================================================================
   Das Schaufenster — BELEGUNG, kein Kerninhalt.

   Eine kleine Wirtsanwendung nach dem Vorbild der Vier-Wochen-Kur. Sie
   steht hier, weil ein Kern ohne laufende Instanz eine Behauptung ist:
   `npm test` beweist die Mechanik, aber nicht, dass die Module im Browser
   ohne Bundler zusammenfinden.

   Was sie zeigt, ist genau die Naht:

     - Sie stempelt das Gelände (`data-katze`), statt dass der Kern ihre
       Klassennamen kennt.
     - Sie reicht Silhouette, Sätze und Tageskontext hinein.
     - Sie führt die Einrichtung über den Ablauf aus `domaene/`, aber mit
       ihren eigenen Worten, in ihrer eigenen Heldenkarte.

   Der Kern importiert von hier nichts. Diese Datei importiert ihn.
   ===================================================================== */

import { erzeugeBegleiter } from "../begleiter/begleiter.js";
import { KATZE } from "../test/beispiel/katze.js";
import { SAETZE } from "../test/beispiel/saetze.js";
import { einrichten, zeichneHeld } from "./held.js";

window.__gestartet = true;

const $ = (id) => document.getElementById(id);

/* ---- Die Belegung dieser Seite ----------------------------------- */

const KLEINIGKEITEN = [
  {id: "wasser",  name: "Ein Glas warmes Wasser", wann: "morgen"},
  {id: "luft",    name: "Kurz vor die Tür",       wann: "tag"},
  {id: "strecke", name: "Einmal strecken",        wann: "tag"},
  {id: "lesen",   name: "Zehn Seiten lesen",      wann: "abend"},
  {id: "satz",    name: "Ein Satz zum Tag",       wann: "abend"},
  {id: "licht",   name: "Bildschirm aus",         wann: "nacht"}
];
const FARBE = "#43724D";                 // die eine Person dieser Seite

const zustand = {tag: 1, phase: "tag", erledigt: new Set(), ich: null};
const SPEICHER = "schaufenster.einrichtung";

/* Der Begleiter entsteht erst nach dem Ja — so hält es auch die App. Alles,
   was vorher schon auf ihn zeigt, muss mit "noch nicht da" leben können. */
let begleiter = null;

/* ---- Der Tageskontext, den der Kern bekommt ----------------------- */
function kontext() {
  if (!zustand.ich) return null;
  const offen = KLEINIGKEITEN.filter((h) => !zustand.erledigt.has(h.id));
  const passend = offen.filter((h) => h.wann === zustand.phase);
  const v = (passend.length ? passend : offen)[0] || null;
  const n = zustand.erledigt.size;
  return {
    tag: Math.max(1, zustand.tag),
    st: n ? 1 : 0,
    n,
    best: 1,
    name: zustand.ich.person.name,
    p: zustand.phase,
    gesternLeer: false,
    tiefe: zustand.phase === "nacht" ? 0.6 : 0,
    v,
    vtext: v ? " Wie wär's mit „" + v.name + "“?" : ""
  };
}

/* ---- Wirkung, die dem Wirt gehört --------------------------------- */
const wirt = {
  css: (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#333",
  buzz: (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} },
  burst: (el, was) => funken(el, was.stufe >= 3 ? "♥" : "✦"),
  rain: () => { for (let i = 0; i < 5; i++) setTimeout(() => funken($("hero"), "✦"), i * 130); }
};

function funken(el, zeichen) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const f = document.createElement("span");
    f.className = "funke";
    f.textContent = zeichen;
    f.style.left = (r.left + r.width * (0.2 + Math.random() * 0.6)) + "px";
    f.style.top = (r.top + r.height / 2) + "px";
    f.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
    f.style.setProperty("--dy", (-30 - Math.random() * 70).toFixed(0) + "px");
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 900);
  }
}

/* ---- Die Liste ------------------------------------------------------ */
/* Hier fällt die Pflicht an, die der README beim Namen nennt: wer den
   Renderer stellt, stempelt das Gelände. */
KLEINIGKEITEN.forEach((h) => {
  const zeile = document.createElement("label");
  zeile.className = "row";
  zeile.dataset.katze = "weg stups";       // Oberkante ist Weg, und antippbar
  zeile.dataset.stups = "tippen";

  const box = document.createElement("input");
  box.type = "checkbox";
  box.className = "check";
  box.dataset.katze = "punkt";             // hierhin tippt die Pfote
  box.addEventListener("change", () => {
    if (box.checked) zustand.erledigt.add(h.id); else zustand.erledigt.delete(h.id);
    zeile.classList.toggle("done", box.checked);
    stand();
    if (box.checked && begleiter) begleiter.cheer(zustand.erledigt.size, zeile);
  });

  const text = document.createElement("span");
  text.className = "nm";
  text.textContent = h.name;

  zeile.append(box, text);
  $("kleinigkeiten").appendChild(zeile);
});

/* ---- Kopf und Held nachziehen ------------------------------------- */
function initialen(name) {
  const t = name.trim().split(/\s+/);
  return (t[0][0] + (t[1] ? t[1][0] : "")).toUpperCase();
}

function stand() {
  $("tag-kopf").textContent = "Tag " + zustand.tag;
  if (!zustand.ich) return;
  const n = zustand.erledigt.size, st = n ? 1 : 0;

  $("flamme").hidden = !st;
  $("flamme-n").textContent = st;
  const av = $("avatar");
  av.hidden = false;
  /* Der Ring nimmt die Farbe über currentColor; die Initialen stehen deshalb
     in einem eigenen Element, sonst hätten sie dieselbe Farbe wie der Grund. */
  const ini = document.createElement("span");
  ini.textContent = initialen(zustand.ich.person.name);
  av.replaceChildren(ini);
  av.style.background = FARBE;
  av.style.color = FARBE;

  const kette = Array.from({length: 7}, (_, i) => i === 0 && n > 0);
  zeichneHeld($("hero"), {st, done: n, kette, farbe: FARBE});
  $("stufe").textContent = begleiter ? begleiter.stufe() : 0;
}

/* ---- Die Regler ------------------------------------------------------ */
$("tag").addEventListener("input", (ev) => { zustand.tag = +ev.target.value; stand(); });
$("phase").addEventListener("change", (ev) => {
  zustand.phase = ev.target.value;
  document.documentElement.dataset.phase = zustand.phase;
  stand();
});

/* ---- Gemerkt, was die Einrichtung ergab ---------------------------- */
/* Der Ablauf im Kern schreibt nichts, er sagt nur, was zu schreiben wäre.
   Hier ist "schreiben" der localStorage; in einer echten App wäre es D1. */
function speicherOderNichts() {
  try { const s = window.localStorage; s.getItem("x"); return s; } catch (e) { return null; }
}
function gemerkt() {
  const s = speicherOderNichts();
  try { return s ? JSON.parse(s.getItem(SPEICHER) || "null") : null; } catch (e) { return null; }
}
function merken(ergebnis) {
  const abgelegt = {person: ergebnis.person, einstellungen: {}};
  for (const e of ergebnis.einstellungen) abgelegt.einstellungen[e.schluessel] = {wert: e.wert, ab: e.ab};
  const s = speicherOderNichts();
  try { if (s) s.setItem(SPEICHER, JSON.stringify(abgelegt)); } catch (e) {}
  return abgelegt;
}

function begleiterBauen() {
  begleiter = erzeugeBegleiter({
    id: "cat",                    // damit das Stylesheet dieser Seite greift
    silhouette: KATZE,
    texte: SAETZE,
    kontext,
    wirt,
    praefix: "schaufenster.",     // eigener Speicher, nicht der einer App
    speicher: speicherOderNichts(),
    beobachten: $("seite")
  });
  /* Der Knopf im Begleiter trägt kein Etikett, weil der Kern keinen Text
     besitzt. Also gibt der Wirt ihm eines. */
  begleiter.element.querySelector(".cat-btn")
    .setAttribute("aria-label", "Die Katze streicheln");
}

/* ---- Und los ------------------------------------------------------- */
(async function los() {
  stand();
  zustand.ich = gemerkt();
  const neu = !zustand.ich;
  if (neu) {
    zustand.ich = merken(await einrichten($("hero")));
    wirt.rain();
  }
  $("rest").hidden = false;
  stand();
  try {
    begleiterBauen();
    begleiter.start();
    stand();
    const name = zustand.ich.person.name;
    setTimeout(() => begleiter.say(neu ? "Hallo, " + name + ". Ich bin auch dabei." : "Da bist du ja, " + name + ".", 4200), 2200);
  } catch (e) {
    /* Ohne Begleiter ist die Seite ärmer, aber nicht kaputt. */
    window.__fehlerZeigen && window.__fehlerZeigen(e);
  }
})().catch((e) => window.__fehlerZeigen && window.__fehlerZeigen(e));

/* Noch einmal neu — sonst wäre die Einrichtung nach dem ersten Besuch nicht
   mehr zu sehen, und genau die soll dieses Schaufenster ja zeigen. */
$("neu").addEventListener("click", () => {
  const s = speicherOderNichts();
  try { if (s) s.removeItem(SPEICHER); } catch (e) {}
  location.reload();
});

/* Zum Zusehen: die Landschaft einblenden, wie der Begleiter sie liest.
   Das SVG kennt kein .hidden — also über das Attribut. */
const sicht = $("sicht");
let zeigen = false;
$("brille").addEventListener("click", (ev) => {
  zeigen = !zeigen;
  ev.currentTarget.setAttribute("aria-pressed", String(zeigen));
  sicht.toggleAttribute("hidden", !zeigen);
});
(function zeichneLandschaft() {
  requestAnimationFrame(zeichneLandschaft);
  if (!zeigen || !begleiter) return;
  const {kanten, waende} = begleiter.welt.landschaft();
  sicht.setAttribute("viewBox", "0 0 " + innerWidth + " " + innerHeight);
  sicht.innerHTML =
    kanten.map((k) => `<line x1="${k.x1}" y1="${k.y}" x2="${k.x2}" y2="${k.y}" class="weg"/>`).join("") +
    waende.map((w) => `<line x1="${w.x}" y1="${w.y1}" x2="${w.x}" y2="${w.y2}" class="wand"/>`).join("");
})();

/* Der Kopf bekommt beim Scrollen eine Linie, wie in der App. */
addEventListener("scroll", () => $("top").classList.toggle("stuck", scrollY > 4), {passive: true});
