/* =====================================================================
   Das Schaufenster — BELEGUNG, kein Kerninhalt.

   Eine Wirtsanwendung nach dem Vorbild der Vier-Wochen-Kur, die mit dem
   Kern mitwächst. Im Moment ist das: ein Kopf und eine Heldenkarte, auf
   echten Daten aus der D1 hinter diesem Worker — und was die ersten drei
   Tage ausmacht: ein Begleiter (hier ein Schwein), der mit dem Tag mitgeht,
   und die Effekte, die ein "Ich bin dabei" an diesen Tagen auslösen kann.

   Wer den Link hat, ist dabei — wie in der App. Welche Person man auf
   diesem Gerät ist, merkt sich der Browser; alles andere steht auf dem
   Server und ist für alle gleich.

   Der Kern importiert von hier nichts. Diese Datei importiert ihn.
   ===================================================================== */

import { heute, verschiebe, tagNummer } from "../domaene/datum.js";
import { lauf, kette } from "../domaene/lauf.js";
import { personenAus, gemeinsamerLauf } from "../domaene/stand.js";
import { tageskontext } from "../domaene/tageskontext.js";
import { optionenAus, neueOption } from "../domaene/optionen.js";
import { erzeugeBegleiter } from "../begleiter/begleiter.js";
import { erzeugeKonfetti } from "../fest/konfetti.js";
import { erzeugeEffekte } from "../fest/effekte.js";
import { repertoireDerKur } from "../fest/repertoire.js";
import { erzeugeFeier } from "../fest/feier.js";
import { erzeugeMeldung } from "../fest/meldung.js";
import { einrichten, zeichneHeld } from "./held.js";
import { MELDUNGEN } from "./meldungen.js";
import { zeichneKleinigkeiten, WORTE as KLEIN_WORTE } from "./kleinigkeiten.js";
import { SCHWEIN } from "./schwein.js";
import { SCHWEINSAETZE } from "./schwein-saetze.js";

window.__gestartet = true;

const $ = (id) => document.getElementById(id);
/* Die Farben der App, eine je Person, nach Reihenfolge der Anmeldung. */
const FARBEN = ["#43724D", "#B9761A", "#8E4A63", "#3E6E86", "#7A5CA8", "#8A6D3B"];
const ICH = "schaufenster.ich";
/* Das tägliche Minimum ist ein ganz gewöhnlicher Eintrag. Die id ist die der
   App für Stufe 0 des Vorsatzes — "nichts muss", dabei sein genügt. Wird
   das Commitment später als Modus wählbar, kommt es als Stufe 1 und 2 dazu;
   dieser Eintrag bleibt, was er ist. */
const MINIMUM = "kein-druck";
/* Der Ort des Schaufensters, wie ihn die Einrichtung schreibt. Er steht auch
   in den Einstellungen jeder Person; bis jemand da ist, gilt dieser. */
const ORT = {lat: 52.52, lon: 13.405};

/* ---- Speicher für "wer bin ich" ------------------------------------ */
function speicher() {
  try { const s = window.localStorage; s.getItem("x"); return s; } catch (e) { return null; }
}
const ich = {
  lesen() { try { return speicher() && speicher().getItem(ICH); } catch (e) { return null; } },
  setzen(id) { try { const s = speicher(); if (s) s.setItem(ICH, id); } catch (e) {} },
  vergessen() { try { const s = speicher(); if (s) s.removeItem(ICH); } catch (e) {} }
};

/* ---- Netz ------------------------------------------------------------ */
/* Die Warteschlange und der richtige ETag-Poll sind Fahrplan-Schritt 5
   (netz/). Bis dahin: holen, mit ETag nachfragen, und beim Schreiben
   ehrlich scheitern, statt still zu verlieren. */
let stand = null, etag = null;

async function holen() {
  const r = await fetch("/api/state", {headers: etag ? {"if-none-match": etag} : {}});
  if (r.status === 304) return false;
  if (!r.ok) throw Object.assign(new Error("state " + r.status), {schluessel: "netz"});
  etag = r.headers.get("etag");
  stand = await r.json();
  return true;
}

async function schicken(pfad, body) {
  let r;
  try {
    r = await fetch(pfad, {method: "POST", headers: {"content-type": "application/json"},
                           body: JSON.stringify(body)});
  } catch (e) { throw Object.assign(new Error("netz"), {schluessel: "netz"}); }
  const antwort = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(antwort.fehler || "netz"), {schluessel: antwort.fehler || "netz"});
  return antwort;
}

/* ---- Der Tag, wie Begleiter und Effekte ihn sehen -------------------- */
let meineId = null;

function kontext() {
  if (!stand || !meineId) return null;                // niemand da
  const person = personenAus(stand).find((p) => p.id === meineId);
  if (!person) return null;
  const einst = stand.settings[meineId] || {};
  const start = (einst.start && einst.start.wert) || person.seit;
  /* Wie viel heute steht: die Einträge — und der Tag der Unterschrift
     zählt als einer, sonst lädt das Tier am ersten Tag zu etwas ein, das
     die Karte schon als erledigt zeigt. */
  const eintraege = (t) => Object.keys((stand.log[t] && stand.log[t][meineId]) || {}).length;
  return tageskontext({
    dabei: person.dabei, start, seit: person.seit, name: person.name,
    ort: (einst.ort && einst.ort.wert) || ORT,
    anzahl: (t) => Math.max(eintraege(t), person.dabei(t) ? 1 : 0),
    vorschlag: () => {
      if (!person.dabei(heute())) return {v: MINIMUM, vtext: " Ein Tipp auf „Ich bin dabei“ reicht."};
      /* Der Tag zählt schon. Wenn es noch eine offene Kleinigkeit gibt,
         schlägt der Begleiter genau eine vor — nie eine Liste. */
      const offen = meineOptionen().find((o) => !o.an);
      return offen ? {v: offen.id, vtext: " Vielleicht: " + offen.name + "?"} : null;
    }
  });
}

/* Die eigenen Kleinigkeiten, mit dem, was heute abgehakt ist. */
function meineOptionen() {
  const t = heute();
  const eintraege = (stand.log[t] && stand.log[t][meineId]) || {};
  return optionenAus(stand.settings[meineId], t).map((o) => ({...o, an: !!eintraege[o.id]}));
}

/* Wie viele Tage seit dem letzten Mal dabei, vor heute? -1: nie. Daran
   hängt, ob ein Wiederkommen gefeiert wird. */
function pause() {
  const person = personenAus(stand).find((p) => p.id === meineId);
  const t = heute();
  for (let i = 1; i <= 90; i++) if (person && person.dabei(verschiebe(t, -i))) return i;
  return -1;
}

/* Was dem Wirt gehört: Farben aus dem Stylesheet, Vibration, die Leinwand,
   die Meldung. Alles Übrige kommt als Modul aus dem Kern. */
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#B9761A";
const buzz = (m) => { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) {} };
const meldung = erzeugeMeldung({element: $("meldung")});
const konfetti = erzeugeKonfetti({
  leinwand: $("fx"),
  farben: () => ["--yolk", "--sage", "--flame", "--berry"].map(css)
});
const begleiter = erzeugeBegleiter({
  silhouette: SCHWEIN, texte: SCHWEINSAETZE, kontext,
  speicher: speicher(), praefix: "schaufenster.",
  wirt: {
    css, buzz,
    burst: (el) => konfetti.burstAt(el, {count: 10, power: 5}),
    rain: () => konfetti.rain()
  }
});
/* Das ganze Repertoire der Kur, alle elf Effekte. Welche heute in Frage
   kommen, sagt der Kurtag: an Tag 1 und 2 die Welle, ab Tag 3 Regen, ab
   Tag 5 der Kettenlauf, und so weiter bis zu den Herzen an Tag 21. */
const effekte = erzeugeEffekte({
  repertoire: repertoireDerKur({
    konfetti, css, begleiter, dokument: document,
    punkte: () => $("hero").querySelectorAll(".dot.voll"),
    melden: (t, ms) => meldung.zeigen(t, ms)
  }),
  speicher: speicher(), praefix: "schaufenster."
});
const feier = erzeugeFeier({
  konfetti, effekte, begleiter, buzz,
  meldungen: MELDUNGEN,
  melden: (t, ms) => meldung.zeigen(t, ms),
  blitz: () => {
    const held = $("hero");
    held.classList.remove("fx-blitz"); void held.offsetWidth; held.classList.add("fx-blitz");
  }
});

/* Das Fest zu einem Haken. `seit`: Tage seit dem letzten Mal (-1: nie). */
function feiernAn(el, seit, vorher) {
  const c = kontext();
  if (c) feier.haken(el, {n: c.n, kontext: c, heute: heute(), seit, vorher});
}
/* Das Fest zum Ja: am heutigen Punkt der Kette, der sich gerade füllt. */
function feiern(vorher) {
  const held = $("hero");
  feiernAn(held.querySelector(".dot.heute") || held, vorher, vorher !== -1);
}

/* ---- Was die Karte zeigt ------------------------------------------- */
function kurz(name) {
  const t = name.trim().split(/\s+/);
  return (t[0][0] + (t[1] ? t[1][0] : "")).toUpperCase();
}

function zahlen(meineId, frisch) {
  const t = heute();
  const personen = personenAus(stand);
  const farbeVon = (id) => FARBEN[Math.max(0, stand.people.findIndex((p) => p.id === id)) % FARBEN.length];
  const ich_ = personen.find((p) => p.id === meineId);
  const start = stand.settings[meineId] && stand.settings[meineId].start;
  return {
    lauf: lauf(ich_.dabei, t),
    tagNr: tagNummer((start && start.wert) || ich_.seit || t, t),
    heuteDabei: ich_.dabei(t),
    gesternLeer: !ich_.dabei(verschiebe(t, -1)),
    kette: kette(ich_.dabei, t),
    farbe: farbeVon(meineId),
    frisch,
    gemeinsam: {
      lauf: gemeinsamerLauf(personen, t),
      /* Man selbst zuerst, dann die anderen in der Reihenfolge der Anmeldung. */
      leute: personen
        .map((p) => ({name: p.name, kurz: kurz(p.name), farbe: farbeVon(p.id),
                      dabei: p.dabei(t), ich: p.id === meineId}))
        .sort((a, b) => b.ich - a.ich)
    },
    dabeiSein: () => dabeiSein(meineId)
  };
}

function zeichnen(meineId, frisch) {
  const z = zahlen(meineId, frisch);
  zeichneHeld($("hero"), z);
  klein.zeichnen();
  return z;
}

/* ---- Die Kleinigkeiten --------------------------------------------- */
/* Ab dem ersten Tag: anlegen, abhaken, wegnehmen. Die Regeln kommen aus
   domaene/optionen.js, die Worte aus kleinigkeiten.js. */
const klein = {
  bearbeiten: false,
  hinweis: "",
  zeichnen() {
    const karte = $("klein");
    if (!meineId) { karte.hidden = true; return; }
    karte.hidden = false;
    zeichneKleinigkeiten(karte, {
      optionen: meineOptionen(), bearbeiten: klein.bearbeiten, hinweis: klein.hinweis,
      tun: {haken: klein.haken, anlegen: klein.anlegen, entfernen: klein.entfernen,
            umschalten: () => { klein.bearbeiten = !klein.bearbeiten; klein.hinweis = ""; klein.zeichnen(); }}
    });
  },
  melde(text, wo) {
    klein.hinweis = text;
    klein.zeichnen();
    const h = $("klein").querySelector(".k-hinweis");
    if (h) h.textContent = text;
    if (wo) { const f = $("klein").querySelector(".k-eigen"); if (f) { f.classList.remove("wackel"); void f.offsetWidth; f.classList.add("wackel"); } }
  },
  /* Wie viele Tage seit diese Kleinigkeit zuletzt stand, vor heute. */
  seit(id) {
    const t = heute();
    for (let i = 1; i <= 90; i++) {
      const d = verschiebe(t, -i);
      if (stand.log[d] && stand.log[d][meineId] && stand.log[d][meineId][id]) return i;
    }
    return -1;
  },
  async haken(id, an) {
    const seit = klein.seit(id), vorher = pause() !== -1;
    try {
      await schicken("/api/entry", {date: heute(), person: meineId, habit: id, value: an ? true : null});
    } catch (e) { klein.melde(KLEIN_WORTE.netz); return; }
    await holen();
    const z = zeichnen(meineId, false);
    kopf(meineId, z);
    if (!an) return;
    const kasten = $("klein").querySelector('.k-kasten[data-id="' + id + '"]');
    const zeile = kasten && kasten.closest(".k-zeile");
    if (zeile) { zeile.classList.remove("fx-glow"); void zeile.offsetWidth; zeile.classList.add("fx-glow"); }
    if (kasten) kasten.classList.add("fx-pop");
    feiernAn(kasten || $("klein"), seit, vorher);
  },
  async anlegen(name, wo) {
    const r = neueOption(name, optionenAus(stand.settings[meineId]), heute());
    if (r.fehler) { klein.melde(KLEIN_WORTE[r.fehler] || "", wo); return; }
    try {
      await schicken("/api/setting", {person: meineId, key: r.id, value: r.name, ab: r.ab});
    } catch (e) { klein.melde(KLEIN_WORTE[e.schluessel] || KLEIN_WORTE.netz, wo); return; }
    await holen();
    klein.hinweis = "";
    /* Wer gerade anlegt, legt oft gleich noch eine an: das Anlegen bleibt
       offen, bis "fertig" gedrückt wird. Sonst verschwände es mit der
       ersten Kleinigkeit, weil die Karte dann nicht mehr leer ist. */
    klein.bearbeiten = true;
    klein.zeichnen();
    const neu = [...$("klein").querySelectorAll(".k-name")].find((n) => n.textContent === r.name);
    if (neu) konfetti.burstAt(neu, {count: 8, power: 4, scale: 0.8});
    const feld = $("klein").querySelector(".k-eigen input");
    if (feld && wo && wo.tagName === "FORM") feld.focus({preventScroll: true});
  },
  async entfernen(id) {
    try {
      await schicken("/api/setting", {person: meineId, key: id, value: null, ab: heute()});
    } catch (e) { klein.melde(KLEIN_WORTE.netz); return; }
    await holen();
    if (!optionenAus(stand.settings[meineId]).length) klein.bearbeiten = false;
    klein.zeichnen();
  }
};

/* Die Flamme der App: ein Lauf, sobald es einen gibt — ab Tag 1. */
const FLAMME = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
  '<path d="M12 2s1.2 3.2-1.4 5.9C8 10.6 6 12.4 6 15a6 6 0 0 0 12 0c0-2.2-1.1-3.7-2-5-.5 1-1.2 1.6-2 1.6 1-3.6-1-8-2-9.6z"/></svg>';

/* Der Kopf: welcher Tag, wie viele am Stück, und wer man ist. */
function kopf(meineId, z) {
  $("tag-kopf").textContent = "Tag " + z.tagNr;
  const flamme = $("flamme");
  flamme.hidden = z.lauf < 1;
  flamme.innerHTML = FLAMME + z.lauf;
  flamme.setAttribute("aria-label", z.lauf + (z.lauf === 1 ? " Tag" : " Tage") + " am Stück");
  tageszeit();
  const p = stand.people.find((x) => x.id === meineId);
  const av = $("avatar");
  /* Der Ring nimmt die Farbe über currentColor; die Initialen stehen deshalb
     in einem eigenen Element, sonst hätten sie dieselbe Farbe wie der Grund. */
  const ini = document.createElement("span");
  ini.textContent = kurz(p.name);
  av.replaceChildren(ini);
  av.style.background = z.farbe;
  av.style.color = z.farbe;
  av.setAttribute("aria-label", p.name);
  av.hidden = false;
}

/* Das tägliche Ja: ein Eintrag für heute. */
async function dabeiSein(meineId) {
  const vorher = pause();
  await schicken("/api/entry", {date: heute(), person: meineId, habit: MINIMUM, value: true});
  await holen();
  const z = zeichnen(meineId, true);
  kopf(meineId, z);
  feiern(vorher);
}

/* Nachts wird die Seite ruhiger — das Stylesheet hängt an data-phase. */
function tageszeit() {
  const c = kontext();
  if (c) document.documentElement.dataset.phase = c.p;
}

/* ---- Und los ------------------------------------------------------- */
(async function los() {
  await holen();
  /* Das Tier kommt sofort, auch zur Einrichtung: es läuft von der Seite
     herein und sagt nichts, solange niemand da ist. */
  begleiter.start();
  meineId = ich.lesen();
  if (!stand.people.some((p) => p.id === meineId)) {
    meineId = null;
    const {person, neu} = await einrichten($("hero"), {
      bekannt: (name) => stand.people.find((p) => p.name.toLocaleLowerCase() === name.toLocaleLowerCase()) || null,
      absenden: (ergebnis) => schicken("/api/einrichtung", {
        name: ergebnis.person.name, einstellungen: ergebnis.einstellungen
      })
    });
    meineId = person.id;
    ich.setzen(meineId);
    await holen();
    const z = zeichnen(meineId, neu);
    /* Der Kopf kommt einen Moment später. Erst füllt sich der Punkt, dann
       steht oben, wer da ist — nacheinander, nicht alles auf einmal. */
    setTimeout(() => kopf(meineId, z), neu ? 900 : 0);
    if (neu) setTimeout(() => feiern(-1), 500);
  } else {
    kopf(meineId, zeichnen(meineId, false));
  }

  /* Alle fünfzehn Sekunden nachsehen, ob jemand anderes etwas getan hat. Ein
     304 kostet fast nichts. */
  const nachsehen = async () => {
    if (document.hidden || !meineId) return;
    try { if (await holen()) kopf(meineId, zeichnen(meineId, false)); } catch (e) {}
  };
  setInterval(nachsehen, 15000);
  setInterval(tageszeit, 60000);
  document.addEventListener("visibilitychange", nachsehen);
})().catch((e) => window.__fehlerZeigen && window.__fehlerZeigen(e));

/* Abmelden versteckt sich hinter dem eigenen Kreis: einmal tippen zeigt es,
   ein zweites Mal auf den Knopf. Die Person bleibt auf dem Server — dieses
   Gerät vergisst nur, wer es war. */
$("avatar").addEventListener("click", () => {
  const offen = $("neu").hidden;
  $("neu").hidden = !offen;
  $("avatar").setAttribute("aria-expanded", String(offen));
});
$("neu").addEventListener("click", () => { ich.vergessen(); location.reload(); });

addEventListener("scroll", () => $("top").classList.toggle("stuck", scrollY > 4), {passive: true});
