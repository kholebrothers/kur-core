/* =====================================================================
   Die Kleinigkeiten — BELEGUNG, kein Kerninhalt.

   Eine Karte unter der Heldenkarte: was außer "dabei sein" noch zu diesem
   Tag gehören darf. Ab dem ersten Tag. Wer noch nichts angelegt hat,
   bekommt Vorschläge zum Antippen und eine Zeile für Eigenes; wer schon
   etwas hat, hakt es ab — und kann über "ändern" weitere anlegen oder
   welche wegnehmen.

   Die Regeln (id, wie viele, doppelt, zu lang) stehen in
   domaene/optionen.js. Diese Datei besitzt die Worte, die Vorschläge und
   das Aussehen.
   ===================================================================== */

/* Die Wahlmöglichkeiten. Klein genug, dass jede an einem schlechten Tag
   geht. */
export const VORSCHLAEGE = [
  "Ein Glas Wasser", "Kurz rausgehen", "Drei tiefe Atemzüge", "Etwas lesen",
  "Jemandem schreiben", "Etwas Obst", "Fünf Minuten aufräumen", "Früh ins Bett"
];

export const WORTE = {
  "name-leer": "Wie soll sie heißen?",
  "name-zu-lang": "Etwas kürzer, bitte.",
  "gibt-es-schon": "Die gibt es schon.",
  "zu-viele": "Das sind genug. Nimm erst eine weg.",
  "netz": "Keine Verbindung. Noch einmal?"
};

const HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="4 12.5 9.5 18 20 6.5"/></svg>';

function el(tag, klasse, kinder) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  (kinder || []).forEach((k) => e.append(k));
  return e;
}
function knopf(text, klasse, tu) {
  const b = el("button", klasse, [text]);
  b.type = "button";
  b.addEventListener("click", tu);
  return b;
}

/**
 * @param {object} karte  Das <section>, in das gezeichnet wird.
 * @param {object} z
 *   optionen:   [{id, name, an}] — an: heute abgehakt.
 *   bearbeiten: ob Anlegen und Wegnehmen offen sind.
 *   hinweis:    ein Satz unter dem Feld, oder "".
 *   tun:        {haken(id, an, element), anlegen(name, element), entfernen(id), umschalten()}
 */
export function zeichneKleinigkeiten(karte, z) {
  const leer = !z.optionen.length;
  const offen = leer || z.bearbeiten;
  const getan = z.optionen.filter((o) => o.an).length;

  const kopf = el("div", "k-kopf", [
    el("h2", "", [leer ? "Was gehört noch dazu?" : "Kleinigkeiten"]),
    leer ? "" : el("span", "k-zahl", [getan + "/" + z.optionen.length])
  ]);
  if (!leer) kopf.append(knopf(z.bearbeiten ? "fertig" : "ändern", "k-aendern", z.tun.umschalten));
  const teile = [kopf];

  if (leer) teile.push(el("p", "k-lead", [
    "Nichts davon muss. Aber wenn du magst, leg dir an, was für dich zu einem guten Tag gehört — " +
    "zum Antippen, jeden Tag aufs Neue."
  ]));

  /* Die eigenen, zum Abhaken. Im Bearbeiten mit einem Knopf zum Wegnehmen. */
  if (!leer) {
    const liste = el("div", "k-liste", z.optionen.map((o) => {
      const zeile = el("div", "k-zeile" + (o.an ? " an" : ""));
      zeile.dataset.katze = "stups";
      zeile.dataset.stups = "tippen";
      const kasten = knopf("", "k-kasten", () => z.tun.haken(o.id, !o.an, kasten));
      kasten.innerHTML = HAKEN;
      kasten.dataset.katze = "punkt";
      kasten.dataset.id = o.id;
      kasten.setAttribute("role", "checkbox");
      kasten.setAttribute("aria-checked", String(o.an));
      kasten.setAttribute("aria-label", o.name);
      const name = el("span", "k-name", [o.name]);
      name.addEventListener("click", () => kasten.click());
      zeile.append(kasten, name);
      if (z.bearbeiten) {
        const weg = knopf("×", "k-weg", () => z.tun.entfernen(o.id));
        weg.setAttribute("aria-label", o.name + " wegnehmen");
        zeile.append(weg);
      }
      return zeile;
    }));
    teile.push(liste);
  }

  /* Anlegen: die Vorschläge, die noch nicht gewählt sind, und eine Zeile. */
  if (offen) {
    const namen = new Set(z.optionen.map((o) => o.name.toLocaleLowerCase("de")));
    const frei = VORSCHLAEGE.filter((v) => !namen.has(v.toLocaleLowerCase("de")));
    if (frei.length) teile.push(el("div", "k-vorschlaege", frei.map((v) => {
      const b = knopf("+ " + v, "k-vorschlag", () => z.tun.anlegen(v, b));
      return b;
    })));

    const feld = el("input");
    feld.type = "text";
    feld.placeholder = "Eigene Kleinigkeit …";
    feld.setAttribute("aria-label", "Eigene Kleinigkeit");
    feld.autocomplete = "off";
    feld.enterKeyHint = "done";
    const los = el("button", "k-los", ["+"]);
    los.type = "submit";
    los.setAttribute("aria-label", "Anlegen");
    const form = el("form", "k-eigen", [feld, los]);
    form.addEventListener("submit", (ev) => { ev.preventDefault(); z.tun.anlegen(feld.value, form); });
    teile.push(form);
  }

  const h = el("span", "k-hinweis", [z.hinweis || ""]);
  h.setAttribute("role", "status");
  teile.push(h);

  karte.replaceChildren(...teile.filter(Boolean));
}
