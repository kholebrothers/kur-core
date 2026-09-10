/* =====================================================================
   Das Schaufenster — BELEGUNG, kein Kerninhalt.

   Eine Wirtsanwendung nach dem Vorbild der Vier-Wochen-Kur, die mit dem
   Kern mitwächst. Im Moment ist das: ein Kopf und eine Heldenkarte, auf
   echten Daten aus der D1 hinter diesem Worker.

   Wer den Link hat, ist dabei — wie in der App. Welche Person man auf
   diesem Gerät ist, merkt sich der Browser; alles andere steht auf dem
   Server und ist für alle gleich.

   Der Kern importiert von hier nichts. Diese Datei importiert ihn.
   ===================================================================== */

import { heute, verschiebe, tagNummer } from "../domaene/datum.js";
import { lauf, kette } from "../domaene/lauf.js";
import { personenAus, gemeinsamerLauf } from "../domaene/stand.js";
import { einrichten, zeichneHeld } from "./held.js";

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
  return z;
}

/* Der Kopf: welcher Tag, und wer man ist. Die Flamme kommt später. */
function kopf(meineId, z) {
  $("tag-kopf").textContent = "Tag " + z.tagNr;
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
  await schicken("/api/entry", {date: heute(), person: meineId, habit: MINIMUM, value: true});
  await holen();
  const z = zeichnen(meineId, true);
  kopf(meineId, z);
}

/* ---- Und los ------------------------------------------------------- */
let meineId = null;

(async function los() {
  await holen();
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
