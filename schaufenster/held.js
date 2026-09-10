/* =====================================================================
   Die Heldenkarte — BELEGUNG, kein Kerninhalt.

   Nach dem Vorbild der Heldenkarte in lifetracker: links die Zahl der
   Tage, rechts ein Satz, darunter die Kette.

   Wer neu ist, bekommt keinen Dialog davor. Die Einrichtung passiert
   **in dieser Karte**: sie fragt nach dem Namen, dann bittet sie um das
   eine Ja — und wird danach zu dem, was sie immer ist. Die Frage steht
   genau dort, wo später die Antwort steht.

   Den Ablauf führt `domaene/einrichtung.js`. Diese Datei besitzt nur die
   Worte und das Aussehen.
   ===================================================================== */

import { erzeugeEinrichtung } from "../domaene/einrichtung.js";

const WORTE = {
  "name-leer": "Nur ein Name, dann geht's los.",
  "name-zu-lang": "Etwas kürzer, bitte.",
  "name-vergeben": "Den gibt es hier schon."
};

/* Kleine Helfer, damit das Folgende sich liest wie das Markup, das es baut. */
function el(tag, klasse, kinder) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  (kinder || []).forEach((k) => e.append(k));
  return e;
}
function zahl(n, an) {
  const n0 = el("span", "n", [String(n)]);
  const u = el("span", "u");
  u.innerHTML = n === 1 ? "Tag<br>dabei" : "Tage<br>dabei";
  return el("div", "streak" + (an ? " an" : ""), [n0, u]);
}

/**
 * Die Einrichtung, in der Heldenkarte. Löst auf mit dem Ergebnis des
 * Ablaufs — was geschrieben werden soll. Geschrieben wird beim Aufrufer.
 */
export function einrichten(held) {
  const ablauf = erzeugeEinrichtung({
    heute: () => new Date().toISOString().slice(0, 10),
    /* Der Ort wird gesetzt, nicht gefragt. Eine echte App fragte das
       Betriebssystem; das Schaufenster nimmt die Vorgabe der Kur. */
    ort: () => ({lat: 52.52, lon: 13.405, name: "Berlin"})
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

    /* Erst: wer bist du. Eine Zeile, abgeschickt mit Enter. */
    function frage(s) {
      const feld = el("input");
      feld.type = "text";
      feld.value = s.name;
      feld.placeholder = "Wie heißt du?";
      feld.setAttribute("aria-label", "Dein Name");
      feld.autocomplete = "given-name";
      feld.enterKeyHint = "go";
      feld.addEventListener("input", () => { ablauf.setzen("name", feld.value); });

      const los = el("button", "los", ["→"]);
      los.type = "submit";
      los.setAttribute("aria-label", "Weiter");

      const form = el("form", "frage", [feld, los]);
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        ablauf.setzen("name", feld.value);
        if (ablauf.weiter()) { hinweis = ""; zeichne(); return; }
        hinweis = WORTE[ablauf.fehler()] || "";
        held.querySelector(".hinweis").textContent = hinweis;
        form.classList.remove("wackel");
        void form.offsetWidth;                  // Animation neu anstoßen
        form.classList.add("wackel");
      });

      const h = el("span", "hinweis");
      h.setAttribute("role", "status");
      h.textContent = hinweis;

      return el("div", "txt", [
        el("span", "line", ["Schön, dass du da bist."]),
        form,
        h
      ]);
    }

    /* Dann: das eine Ja. Kein Formular, kein Kleingedrucktes — ein Satz und
       ein Knopf. Wer ihn drückt, hat unterschrieben; der Ablauf im Kern
       bekommt den Namen als Unterschrift. */
    function ja(s) {
      const name = s.name.trim();
      const knopf = el("button", "ja", ["Ich bin dabei"]);
      knopf.type = "button";
      knopf.addEventListener("click", () => {
        ablauf.setzen("unterschrift", name);
        if (!ablauf.weiter()) return;
        held.classList.remove("neu");
        fertig(ablauf.ergebnis());
      });
      const zurueck = el("button", "leise", ["Nicht " + name + "?"]);
      zurueck.type = "button";
      zurueck.addEventListener("click", () => { ablauf.zurueck(); zeichne(); });

      return el("div", "txt", [
        el("span", "line", ["Jeden Tag ein bisschen, " + name + "."]),
        el("span", "sub", [el("span", "", ["Nicht perfekt. Aber täglich. "
          + "Alle mit diesem Link sehen, wie es den anderen geht."])]),
        el("div", "tun", [knopf, zurueck])
      ]);
    }

    zeichne();
  });
}

/* Es geht um Dranbleiben, nicht um Menge: ab der ersten Kleinigkeit zählt
   der Tag, alles weitere ist Zugabe. (Die Sätze stammen aus lifetracker.) */
function tagLine(done, st) {
  if (!done) return st >= 1 ? "Eine Kleinigkeit hält die Kette." : "Eine Kleinigkeit, und der Tag zählt.";
  if (st >= 2) return "Der Tag zählt. " + st + " am Stück.";
  return "Der Tag zählt.";
}
function tagSub(done) {
  if (!done) return "Alles freiwillig. Nichts muss.";
  const wort = done === 1 ? "eine Kleinigkeit" : done + " Kleinigkeiten";
  return "Heute " + wort + " — alles weitere ist Zugabe.";
}

/**
 * Die Heldenkarte, wie sie nach der Einrichtung immer aussieht.
 * @param {object} z  {st, done, kette: [bool], farbe}
 */
export function zeichneHeld(held, z) {
  const dabei = z.kette.filter(Boolean).length;
  const sub = el("span", "sub", [
    el("span", "", [tagSub(z.done)]),
    el("span", "sieben", [dabei + " von " + z.kette.length + " Tagen"])
  ]);
  /* Heute steht vorn, die Kette läuft von dort rückwärts — der Punkt, der
     sich heute füllt, ist immer an derselben Stelle. */
  const kette = el("div", "chain", z.kette.map((voll, i) => {
    const d = el("span", "dot" + (voll ? " voll" : "") + (i === 0 ? " heute" : ""));
    if (voll) d.style.background = z.farbe;
    return d;
  }));
  kette.setAttribute("role", "img");
  kette.setAttribute("aria-label", "Letzte " + z.kette.length + " Tage, heute zuerst: "
    + z.kette.map((v) => (v ? "dabei" : "nicht")).join(", "));

  held.replaceChildren(
    zahl(z.st, z.st > 0),
    el("div", "txt", [el("span", "line", [tagLine(z.done, z.st)]), sub]),
    kette
  );
}
