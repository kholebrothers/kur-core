/* =====================================================================
   Die Heldenkarte — BELEGUNG, kein Kerninhalt.

   Nach dem Vorbild der Heldenkarte in lifetracker: links die Zahl der
   Tage, rechts ein Satz, darunter die Kette — und darunter, wer sonst noch
   dabei ist.

   Wer neu ist, bekommt keinen Dialog davor. Die Einrichtung passiert in
   dieser Karte: sie fragt nach dem Namen, dann bittet sie um das eine Ja —
   und wird danach zu dem, was sie immer ist. Dasselbe Ja steht an jedem
   weiteren Tag wieder da, solange der Tag noch offen ist: dabei sein ist
   das tägliche Minimum.

   Den Ablauf führt `domaene/einrichtung.js`, die Zahlen kommen aus
   `domaene/lauf.js` und `domaene/stand.js`. Diese Datei besitzt nur die
   Worte und das Aussehen.
   ===================================================================== */

import { erzeugeEinrichtung } from "../domaene/einrichtung.js";

/* Das tägliche Minimum, in einem Satz. Er steht beim ersten Ja und bei
   jedem weiteren. */
const MINIMUM = "Dabei sein. Bereitschaft genügt.";

const WORTE = {
  "name-leer": "Nur ein Name, dann geht's los.",
  "name-zu-lang": "Etwas kürzer, bitte.",
  "name-vergeben": "Den Namen gibt es hier schon.",
  "zu-viele-personen": "Hier sind schon alle Plätze belegt.",
  "netz": "Keine Verbindung. Noch einmal?"
};

/* Kleine Helfer, damit das Folgende sich liest wie das Markup, das es baut. */
function el(tag, klasse, kinder) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  (kinder || []).forEach((k) => e.append(k));
  return e;
}
function zahl(n, an) {
  const u = el("span", "u");
  u.innerHTML = n === 1 ? "Tag<br>dabei" : "Tage<br>dabei";
  return el("div", "streak" + (an ? " an" : ""), [el("span", "n", [String(n)]), u]);
}
function knopf(text, klasse, tu) {
  const b = el("button", klasse, [text]);
  b.type = "button";
  b.addEventListener("click", tu);
  return b;
}

/**
 * Die Einrichtung, in der Heldenkarte.
 *
 * @param {object} o
 * @param {function} o.bekannt   (name) → Person oder null. Wer einen Namen
 *   tippt, den es schon gibt, ist einfach wieder da — so hält es auch die
 *   App, die ihre Leute zum Antippen auflistet. Kein Login ist eine
 *   Entscheidung, keine Lücke.
 * @param {function} o.absenden  (ergebnis) → Promise<Person>. Schreibt. Wirft
 *   einen Fehler mit `.schluessel`, wenn es nicht geht.
 * @returns {Promise<{person, neu}>}
 */
export function einrichten(held, o) {
  const ablauf = erzeugeEinrichtung({
    /* Der Ort wird gesetzt, nicht gefragt. Eine echte App fragte das
       Betriebssystem; das Schaufenster nimmt die Vorgabe der Kur. */
    ort: () => ({lat: 52.52, lon: 13.405})
  });

  return new Promise((fertig) => {
    let hinweis = "";

    function zeichne() {
      const s = ablauf.stand();
      held.classList.add("neu");
      held.replaceChildren(zahl(0, false), s.schritt === "name" ? frage(s) : ja(s));
      const i = held.querySelector("input");
      if (i) i.focus({preventScroll: true});
    }

    function melde(text, wo) {
      hinweis = text;
      const h = held.querySelector(".hinweis");
      if (h) h.textContent = text;
      if (wo) { wo.classList.remove("wackel"); void wo.offsetWidth; wo.classList.add("wackel"); }
    }

    /* Erst: wer bist du. Eine Zeile, abgeschickt mit Enter. */
    function frage(s) {
      const feld = el("input");
      feld.type = "text";
      feld.value = s.name;
      feld.placeholder = "Wie heißt du?";
      feld.setAttribute("aria-label", "Dein Name");
      /* Kein Autofill: Safari legt sonst eine Vorschlagsliste über die Karte,
         die stehen bleibt, wenn das Feld schon verschwunden ist. */
      feld.autocomplete = "off";
      feld.spellcheck = false;
      feld.enterKeyHint = "go";
      feld.addEventListener("input", () => ablauf.setzen("name", feld.value));

      const los = el("button", "los", ["→"]);
      los.type = "submit";
      los.setAttribute("aria-label", "Weiter");

      const form = el("form", "frage", [feld, los]);
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        ablauf.setzen("name", feld.value);
        const schon = o.bekannt(feld.value.trim());
        if (schon) { held.classList.remove("neu"); fertig({person: schon, neu: false}); return; }
        if (ablauf.weiter()) { hinweis = ""; zeichne(); return; }
        melde(WORTE[ablauf.fehler()] || "", form);
      });

      const h = el("span", "hinweis");
      h.setAttribute("role", "status");
      h.textContent = hinweis;
      return el("div", "txt", [el("span", "line", ["Schön, dass du da bist."]), form, h]);
    }

    /* Dann: das eine Ja. Ein Satz und ein Knopf. Wer ihn drückt, hat
       unterschrieben; der Ablauf im Kern bekommt den Namen als Unterschrift. */
    function ja(s) {
      const name = s.name.trim();
      const tun = el("div", "tun");
      const jaKnopf = knopf("Ich bin dabei", "ja", async () => {
        ablauf.setzen("unterschrift", name);
        if (!ablauf.weiter()) return;
        jaKnopf.disabled = true;
        let person;
        try {
          person = await o.absenden(ablauf.ergebnis());
        } catch (e) {
          ablauf.zurueck();                   // der Vorsatz gilt erst, wenn er steht
          jaKnopf.disabled = false;
          if (e && e.schluessel === "name-vergeben") {
            ablauf.zurueck();
            hinweis = WORTE["name-vergeben"];
            zeichne();
            return;
          }
          melde(WORTE[e && e.schluessel] || WORTE.netz, tun);
          return;
        }
        /* Nicht sofort umschalten. Erst geht der Knopf, dann füllt sich der
           Punkt — ein Ja soll einen Moment haben, keinen Seitenwechsel. */
        tun.classList.add("geht");
        setTimeout(() => { held.classList.remove("neu"); fertig({person, neu: true}); }, 320);
      });
      tun.append(jaKnopf, knopf("Nicht " + name + "?", "leise", () => { ablauf.zurueck(); zeichne(); }));

      const h = el("span", "hinweis");
      h.setAttribute("role", "status");
      return el("div", "txt", [
        el("span", "line", ["Jeden Tag ein bisschen, " + name + "."]),
        el("span", "sub", [el("span", "", [MINIMUM])]),
        tun, h
      ]);
    }

    zeichne();
  });
}

/* ---- Die Karte nach der Einrichtung ------------------------------------ */

function zeile(z) {
  if (z.heuteDabei) {
    if (z.tagNr === 1) return ["Der Tag zählt.", "Du bist dabei — alles weitere ist Zugabe."];
    if (z.lauf >= 2) return ["Der Tag zählt. " + z.lauf + " am Stück.", "Alles weitere ist Zugabe."];
    return ["Der Tag zählt.", "Alles weitere ist Zugabe."];
  }
  if (z.gesternLeer && z.lauf >= 1) return ["Gestern war frei. Heute bist du wieder da?", MINIMUM];
  if (z.lauf >= 1) return ["Bist du heute dabei?", MINIMUM];
  return ["Schön, dass du wieder da bist.", MINIMUM];
}

/* Die Punkte werden kleiner, je mehr es sind. Ein einzelner Tag ist kein
   Krümel in der Ecke, sondern eine klar erkennbare Marke mit Häkchen. */
function punktGroesse(n) {
  return n <= 3 ? 26 : n <= 5 ? 20 : n <= 8 ? 16 : 10;
}
const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="5 12.5 10 17.5 19 7"/></svg>';

function ketteVon(z) {
  const groesse = punktGroesse(z.kette.length);
  const k = el("div", "chain" + (z.kette.length > 8 ? " lang" : ""), z.kette.map((p) => {
    const d = el("span", "dot" + (p.dabei ? " voll" : "") + (p.heute ? " heute" : "")
      + (p.heute && z.frisch ? " pling" : ""));
    if (p.dabei) {
      d.style.background = z.farbe;
      if (groesse >= 16) d.innerHTML = HAKEN;
    }
    return d;
  }));
  k.style.setProperty("--punkt", groesse + "px");
  k.setAttribute("role", "img");
  k.setAttribute("aria-label", z.kette.length === 1
    ? "Heute: " + (z.kette[0].dabei ? "dabei" : "noch offen")
    : "Letzte " + z.kette.length + " Tage, heute zuerst: "
      + z.kette.map((p) => (p.dabei ? "dabei" : "nicht")).join(", "));
  return k;
}

/* Wer sonst noch da ist. Ein Kreis je Person: voll, wer heute dabei war,
   nur der Ring, wer noch nicht. Darunter ein halber Satz, nicht mehr. */
function gemeinsamVon(g) {
  if (!g || !g.leute.length) return null;
  const leute = el("div", "leute", g.leute.map((p) => {
    const k = el("span", "kopf" + (p.dabei ? " dabei" : "") + (p.ich ? " ich" : ""), [p.kurz]);
    k.style.color = p.farbe;
    if (p.dabei) k.style.background = p.farbe;
    k.title = p.name + (p.dabei ? " — heute dabei" : " — heute noch nicht");
    return k;
  }));
  const n = g.leute.length, heute = g.leute.filter((p) => p.dabei).length;
  let text;
  if (n === 1) text = "Teil den Link, dann seid ihr zu zweit.";
  else if (g.lauf >= 1) text = g.lauf + (g.lauf === 1 ? " Tag" : " Tage") + " gemeinsam"
    + (heute < n ? " · heute " + heute + " von " + n : "");
  else text = heute + " von " + n + " heute dabei";
  return el("div", "gemeinsam", [leute, el("span", "gtext", [text])]);
}

/**
 * @param {object} z  {lauf, tagNr, heuteDabei, gesternLeer, kette, farbe,
 *                     frisch, gemeinsam, dabeiSein}
 *   kette: aus domaene/lauf.js — [{tag, dabei, heute}], heute zuerst.
 *   frisch: gerade eben dabei geworden; der Punkt füllt sich sichtbar.
 *   gemeinsam: {lauf, leute: [{name, kurz, farbe, dabei, ich}]}
 *   dabeiSein: () → Promise. Das tägliche Ja.
 */
export function zeichneHeld(held, z) {
  const [line, text] = zeile(z);
  const sub = el("span", "sub", [el("span", "", [text])]);
  const dabei = z.kette.filter((p) => p.dabei).length;
  /* Die Zählung erst, wenn es etwas zu zählen gibt. "1 von 1 Tag" ist
     keine Auskunft. */
  if (z.heuteDabei && z.kette.length > 1)
    sub.append(el("span", "sieben", [dabei + " von " + z.kette.length + " Tagen"]));

  const txt = el("div", "txt", [el("span", "line", [line]), sub]);
  if (!z.heuteDabei && z.dabeiSein) {
    const tun = el("div", "tun");
    const h = el("span", "hinweis");
    const b = knopf("Ich bin dabei", "ja", async () => {
      b.disabled = true;
      try { await z.dabeiSein(); }
      catch (e) { b.disabled = false; h.textContent = WORTE.netz; }
    });
    tun.append(b);
    txt.append(tun, h);
  }

  const zahlEl = zahl(z.lauf, z.lauf > 0);
  if (z.frisch) zahlEl.classList.add("pling");
  held.replaceChildren(...[zahlEl, txt, ketteVon(z), gemeinsamVon(z.gemeinsam)].filter(Boolean));
}
