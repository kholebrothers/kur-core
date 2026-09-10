/* =====================================================================
   Das Schaufenster — BELEGUNG, kein Kerninhalt.

   Eine kleine Wirtsanwendung, die nichts kann außer den Begleiter
   auszustellen. Sie steht hier, weil ein Kern ohne laufende Instanz eine
   Behauptung ist: `npm test` beweist die Mechanik, aber nicht, dass die
   Module im Browser ohne Bundler zusammenfinden.

   Was sie zeigt, ist genau die Naht:

     - Sie stempelt das Gelände (`data-katze`), statt dass der Kern ihre
       Klassennamen kennt.
     - Sie reicht Silhouette, Sätze und Tageskontext hinein.
     - Sie besitzt jeden Text und jede Farbe auf dieser Seite.

   Der Kern importiert von hier nichts. Diese Datei importiert ihn.
   ===================================================================== */

import { erzeugeBegleiter } from "../begleiter/begleiter.js";
import { zeigeEinrichtung } from "./einrichtung-ansicht.js";
import { KATZE } from "../test/beispiel/katze.js";
import { SAETZE } from "../test/beispiel/saetze.js";

/* ---- Die Belegung dieser Seite ---------------------------------- */

const KLEINIGKEITEN = [
  {id: "wasser",  name: "Ein Glas Wasser",     wann: "morgen"},
  {id: "luft",    name: "Kurz vor die Tür",    wann: "tag"},
  {id: "strecke", name: "Einmal strecken",     wann: "tag"},
  {id: "lesen",   name: "Zehn Seiten lesen",   wann: "abend"},
  {id: "satz",    name: "Ein Satz zum Tag",    wann: "abend"},
  {id: "licht",  name: "Bildschirm aus",       wann: "nacht"}
];

const zustand = {
  tag: 1,
  phase: "tag",
  erledigt: new Set(),
  ich: null                    // was die Einrichtung ergeben hat
};

const SPEICHER = "schaufenster.einrichtung";

/* Der Begleiter entsteht erst, wenn die Einrichtung durch ist. Alles, was
   vorher schon auf ihn zeigt, muss mit "noch nicht da" leben können. */
let begleiter = null;

/* ---- Der Tageskontext, den der Kern bekommt --------------------- */
/* Genau das Wertobjekt aus der App: {tag, st, n, best, name, p, ...}. Der
   Begleiter liest davon `tag`, `n`, `p` und `tiefe`; alles andere reicht er
   nur an die Sätze durch. */
function kontext() {
  const offen = KLEINIGKEITEN.filter((h) => !zustand.erledigt.has(h.id));
  const passend = offen.filter((h) => h.wann === zustand.phase);
  const v = (passend.length ? passend : offen)[0] || null;
  return {
    tag: Math.max(1, zustand.tag),
    st: Math.min(zustand.tag, 5),
    n: zustand.erledigt.size,
    best: 7,
    name: (zustand.ich && zustand.ich.person.name) || "du",
    p: zustand.phase,
    gesternLeer: false,
    tiefe: zustand.phase === "nacht" ? 0.6 : 0,
    v: v,
    vtext: v ? " Wie wär's mit „" + v.name + "“?" : ""
  };
}

/* ---- Wirkung, die dem Wirt gehört ------------------------------- */
const wirt = {
  css: (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#333",
  buzz: (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} },
  burst: (el, was) => funken(el, was.stufe >= 3 ? "♥" : "✦"),
  rain: () => { for (let i = 0; i < 5; i++) setTimeout(() => funken(document.body, "✦"), i * 130); }
};

function funken(el, zeichen) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const f = document.createElement("span");
    f.className = "funke";
    f.textContent = zeichen;
    f.style.left = (r.left + r.width / 2) + "px";
    f.style.top = (r.top + r.height / 2) + "px";
    f.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
    f.style.setProperty("--dy", (-30 - Math.random() * 70).toFixed(0) + "px");
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 900);
  }
}

/* ---- Die Seite bauen -------------------------------------------- */
/* Hier fällt die Pflicht an, die der README beim Namen nennt: wer den
   Renderer stellt, stempelt das Gelände. Ohne diese Attribute steht das
   Tier im Nichts. */
const liste = document.getElementById("kleinigkeiten");
KLEINIGKEITEN.forEach((h) => {
  const zeile = document.createElement("label");
  zeile.className = "zeile";
  zeile.dataset.katze = "weg stups";       // Oberkante ist Weg, und antippbar
  zeile.dataset.stups = "tippen";

  const kasten = document.createElement("span");
  kasten.className = "kasten";
  kasten.dataset.katze = "punkt";          // hierhin tippt die Pfote

  const box = document.createElement("input");
  box.type = "checkbox";
  box.addEventListener("change", () => {
    if (box.checked) zustand.erledigt.add(h.id); else zustand.erledigt.delete(h.id);
    zeile.classList.toggle("erledigt", box.checked);
    stand();
    if (box.checked && begleiter) begleiter.cheer(zustand.erledigt.size, zeile);
  });

  const text = document.createElement("span");
  text.textContent = h.name;

  kasten.appendChild(box);
  zeile.appendChild(kasten);
  zeile.appendChild(text);
  liste.appendChild(zeile);
});

/* Die Regler. Sie füttern nur den Tageskontext — der Kern erfährt davon
   nichts weiter, als was in `kontext()` steht. */
const tagRegler = document.getElementById("tag");
const tagZahl = document.getElementById("tag-zahl");
tagRegler.addEventListener("input", () => {
  zustand.tag = +tagRegler.value;
  tagZahl.textContent = zustand.tag;
  stand();
});
document.getElementById("phase").addEventListener("change", (ev) => {
  zustand.phase = ev.target.value;
  document.documentElement.dataset.phase = zustand.phase;
  stand();
});

function stand() {
  const k = kontext();
  document.getElementById("stufe").textContent = begleiter ? begleiter.stufe() : 0;
  document.getElementById("erledigt").textContent = k.n;
}

/* ---- Und los ----------------------------------------------------- */
/* Beim ersten Besuch fragt die Einrichtung zwei Dinge, und nur das zweite
   zählt. Was sie ergibt, schreibt der Wirt — der Ablauf im Kern schreibt
   nichts, er sagt nur, was zu schreiben wäre. Hier ist "schreiben" der
   localStorage; in einer echten App wäre es D1. */
function gemerkt() {
  try { return JSON.parse(localStorage.getItem(SPEICHER) || "null"); } catch (e) { return null; }
}
function merken(ergebnis) {
  const abgelegt = {person: ergebnis.person, einstellungen: {}};
  for (const e of ergebnis.einstellungen) abgelegt.einstellungen[e.schluessel] = {wert: e.wert, ab: e.ab};
  try { localStorage.setItem(SPEICHER, JSON.stringify(abgelegt)); } catch (e) {}
  return abgelegt;
}

/* Der Speicher kann schon beim Hinsehen werfen — in einem privaten Fenster
   oder wenn der Browser Websitedaten sperrt. Dann eben ohne. */
function speicherOderNichts() {
  try { const s = window.localStorage; s.getItem("x"); return s; } catch (e) { return null; }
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
    beobachten: document.getElementById("seite")
  });
  /* Der Knopf im Begleiter trägt kein Etikett, weil der Kern keinen Text
     besitzt. Also gibt der Wirt ihm eines. Anfassbar bleibt er trotzdem
     nicht: getroffen wird pixelgenau über den Klick auf dem Dokument. */
  begleiter.element.querySelector(".cat-btn")
    .setAttribute("aria-label", "Die Katze streicheln");
}

/* Der Vorhang geht erst auf, wenn klar ist, wer da ist.

   Die Reihenfolge ist Absicht: erst die Einrichtung, dann der Begleiter.
   Stand er davor, riss jeder Fehler beim Bauen des Begleiters die
   Einrichtung mit — und übrig blieb eine leere Karte. */
(async function los() {
  window.__gestartet = true;
  zustand.ich = gemerkt();
  if (!zustand.ich) {
    const ergebnis = await zeigeEinrichtung({
      /* Ob ein Name vergeben ist, weiß nur der Wirt. Hier ist niemand sonst
         da, also ist auch nie einer vergeben. */
      pruefeName: () => null
    });
    zustand.ich = merken(ergebnis);
    wirt.rain();
  }
  document.getElementById("seite").hidden = false;
  document.getElementById("wer").textContent = zustand.ich.person.name;
  try {
    begleiterBauen();
    begleiter.start();
    setTimeout(() => begleiter.say("Da bist du ja, " + zustand.ich.person.name + ".", 4200), 2200);
  } catch (e) {
    /* Ohne Begleiter ist die Seite ärmer, aber nicht kaputt. */
    window.__fehlerZeigen && window.__fehlerZeigen(e);
  }
  stand();
})().catch((e) => window.__fehlerZeigen && window.__fehlerZeigen(e));

/* Noch einmal von vorn — sonst wäre die Einrichtung nach dem ersten Besuch
   nicht mehr zu sehen, und genau die soll dieses Schaufenster ja zeigen. */
document.getElementById("neu").addEventListener("click", () => {
  try { localStorage.removeItem(SPEICHER); } catch (e) {}
  location.reload();
});

/* Zum Zusehen: die Landschaft einblenden, wie der Begleiter sie liest.
   Das SVG kennt kein .hidden — das ist eine Eigenschaft von HTML-Elementen.
   Also über das Attribut. */
const sicht = document.getElementById("sicht");
const brille = document.getElementById("brille");
let zeigen = false;
brille.addEventListener("click", () => {
  zeigen = !zeigen;
  brille.setAttribute("aria-pressed", String(zeigen));
  sicht.toggleAttribute("hidden", !zeigen);
});
(function zeichneLandschaft() {
  requestAnimationFrame(zeichneLandschaft);
  if (!zeigen || !begleiter) return;
  const {kanten, waende} = begleiter.welt.landschaft();
  sicht.setAttribute("viewBox", "0 0 " + innerWidth + " " + innerHeight);
  sicht.innerHTML =
    kanten.map((k) =>
      `<line x1="${k.x1}" y1="${k.y}" x2="${k.x2}" y2="${k.y}" class="weg"/>`).join("") +
    waende.map((w) =>
      `<line x1="${w.x}" y1="${w.y1}" x2="${w.x}" y2="${w.y2}" class="wand"/>`).join("");
})();
