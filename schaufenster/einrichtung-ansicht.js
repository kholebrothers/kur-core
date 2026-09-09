/* =====================================================================
   Die Einrichtung, sichtbar — BELEGUNG, kein Kerninhalt.

   Der Ablauf steht in `domaene/einrichtung.js` und weiß von dieser Datei
   nichts. Er kennt zwei Schritte und ein paar Fehlerschlüssel; jeder Satz,
   den ein Mensch hier liest, steht in dieser Datei.

   Das ist die Probe aufs Exempel: derselbe Ablauf, andere Worte, anderes
   Programm — und nichts im Kern muss sich rühren.
   ===================================================================== */

import { erzeugeEinrichtung } from "../domaene/einrichtung.js";

/* Alles, was gesagt wird. Auch die Fehler: der Kern liefert Schlüssel, die
   App liefert den Ton. */
const WORTE = {
  "name-leer": "Ein Name fehlt noch.",
  "name-zu-lang": "Etwas kürzer, bitte.",
  "name-vergeben": "Den gibt es hier schon. Nimm einen anderen.",
  "unterschrift-leer": "Schreib deinen Namen darunter.",
  "unterschrift-passt-nicht": "Das ist nicht dein Name."
};

export function zeigeEinrichtung(o) {
  const ablauf = erzeugeEinrichtung({
    /* Beides wird gesetzt, nicht gefragt. Der Ort ist hier eine Vorgabe —
       eine echte App fragte das Betriebssystem. */
    heute: () => new Date().toISOString().slice(0, 10),
    ort: () => ({lat: 52.52, lon: 13.405, name: "Berlin"}),
    pruefeName: o && o.pruefeName
  });

  const buehne = document.getElementById("einrichtung");
  const inhalt = document.getElementById("einrichtung-inhalt");
  buehne.hidden = false;

  return new Promise((fertig) => {
    function zeichne() {
      const s = ablauf.stand();
      inhalt.replaceChildren(s.schritt === "name" ? nameSchritt(s) : vorsatzSchritt(s));
      const erstes = inhalt.querySelector("input");
      if (erstes) erstes.focus();
    }

    function meldung(s) {
      const p = document.createElement("p");
      p.className = "e-fehler";
      p.setAttribute("role", "status");
      p.textContent = s.gezeigt && s.fehler ? (WORTE[s.fehler] || s.fehler) : "";
      return p;
    }

    let gezeigt = false;
    function weiter() {
      if (ablauf.weiter()) {
        gezeigt = false;
        if (ablauf.fertig()) {
          buehne.hidden = true;
          fertig(ablauf.ergebnis());
          return;
        }
      } else {
        gezeigt = true;
      }
      zeichne();
    }

    function feld(art, wert, platzhalter, etikett) {
      const l = document.createElement("label");
      l.className = "e-feld";
      const t = document.createElement("span");
      t.textContent = etikett;
      const i = document.createElement("input");
      i.type = "text";
      i.value = wert;
      i.placeholder = platzhalter;
      i.autocomplete = "off";
      i.spellcheck = false;
      i.addEventListener("input", () => ablauf.setzen(art, i.value));
      i.addEventListener("keydown", (ev) => { if (ev.key === "Enter") weiter(); });
      l.appendChild(t);
      l.appendChild(i);
      return l;
    }

    function knopf(text, tuwas, art) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "e-knopf" + (art ? " " + art : "");
      b.textContent = text;
      b.addEventListener("click", tuwas);
      return b;
    }

    function huelle(kinder) {
      const f = document.createDocumentFragment();
      kinder.forEach((k) => k && f.appendChild(k));
      return f;
    }

    function ueberschrift(klein, gross) {
      const f = document.createDocumentFragment();
      const a = document.createElement("p");
      a.className = "e-klein";
      a.textContent = klein;
      const b = document.createElement("h2");
      b.textContent = gross;
      f.appendChild(a);
      f.appendChild(b);
      return f;
    }

    function absatz(text, klasse) {
      const p = document.createElement("p");
      if (klasse) p.className = klasse;
      p.textContent = text;
      return p;
    }

    /* ---- Schritt 1: der Name ------------------------------------- */
    function nameSchritt(s) {
      return huelle([
        ueberschrift("Schritt 1 von 2", "Wie sollen wir dich nennen?"),
        absatz("Kein Konto, kein Passwort. Nur ein Name, damit du dich "
             + "wiederfindest.", "e-lead"),
        feld("name", s.name, "Kim", "Dein Name"),
        meldung({...s, gezeigt}),
        knopf("Weiter", weiter, "e-haupt")
      ]);
    }

    /* ---- Schritt 2: das Commitment ------------------------------- */
    /* Hier liegt das Gewicht. Der Schritt davor ist eine Formalität; dieser
       ist der Grund, warum es den Dialog überhaupt gibt. Deshalb steht hier
       auch der Hinweis zum Link: wer ihn hat, ist dabei — das gehört gesagt,
       bevor jemand unterschreibt, nicht danach. */
    function vorsatzSchritt(s) {
      const name = s.name.trim() || "du";
      const liste = document.createElement("ul");
      liste.className = "e-liste";
      [
        ["Es zählt das Antippen, nicht die Leistung.", "Ein leerer Tag ist auch ein Tag."],
        ["Ihr macht das gemeinsam.", "Alle mit diesem Link sehen, wie es den anderen geht — und können als jede Person schreiben. Das ist Absicht, keine Lücke."],
        ["Kein Anspruch, kein Erwartungsdruck.", "Das ist keine Regel, das ist der Punkt."]
      ].forEach(([fett, rest]) => {
        const li = document.createElement("li");
        const b = document.createElement("b");
        b.textContent = fett + " ";
        li.appendChild(b);
        li.appendChild(document.createTextNode(rest));
        liste.appendChild(li);
      });

      const schwur = document.createElement("p");
      schwur.className = "e-schwur";
      schwur.appendChild(document.createTextNode("Ich, "));
      const n = document.createElement("b");
      n.textContent = name;
      schwur.appendChild(n);
      schwur.appendChild(document.createTextNode(
        ", nehme mir vor, mich jeden Tag kurz dafür hinzusetzen. "
        + "Nicht perfekt. Aber täglich."));

      return huelle([
        ueberschrift("Schritt 2 von 2", "Jeden Tag ein bisschen."),
        absatz("Ein paar kleine Sachen — ein Glas Wasser, kurz vor die Tür, "
             + "zwei Minuten an nichts denken. Nichts davon ist groß. "
             + "Zusammen sind sie es.", "e-lead"),
        liste,
        schwur,
        feld("unterschrift", s.unterschrift, name, "Unterschrift"),
        meldung({...s, gezeigt}),
        knopf("Ich bin dabei", weiter, "e-haupt"),
        knopf("Zurück", () => { gezeigt = false; ablauf.zurueck(); zeichne(); }, "e-leise")
      ]);
    }

    zeichne();
  });
}
