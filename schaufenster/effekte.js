/* =====================================================================
   Das Effekt-Repertoire des Schaufensters — BELEGUNG, kein Kerninhalt.

   Die Auswahl macht der Kern (fest/effekte.js), was passiert, steht hier.
   Das sind die drei Effekte, die es in der Vier-Wochen-Kur an den ersten
   drei Tagen gibt:

       welle       ab Tag 1        ein Ring breitet sich vom Haken aus
       nachtlicht  ab Tag 1, nachts  die Karte glimmt kurz, statt zu feiern
       regen       ab Tag 3, drei Tage am Stück   Konfetti von oben

   Was ab Tag 5 dazukommt (Kette, Sterne, der Begleiter selbst, ...), zieht
   ein, wenn das Schaufenster so weit ist.

   Herkunft: EFFEKTE in lifetracker/public/app.js.
   ===================================================================== */

/**
 * @param {object} wirt  {konfetti, dokument}
 */
export function repertoire(wirt) {
  const dok = wirt.dokument || document;
  return [
    {id: "welle", ab: 1, nachts: true, tu(el) {
      const r = el.getBoundingClientRect();
      const w = dok.createElement("div");
      w.className = "fx-welle";
      w.style.left = (r.left + r.width / 2) + "px";
      w.style.top = (r.top + r.height / 2) + "px";
      dok.body.appendChild(w);
      setTimeout(() => w.remove(), 900);
    }},
    {id: "regen", ab: 3, lauf: 3, tu() { wirt.konfetti.rain(); }},
    {id: "nachtlicht", ab: 1, nur: "nacht", tu(el) {
      /* Die Karte, nicht der Knopf: der ist nach dem Klick schon weg. */
      const karte = el.closest ? el.closest(".hero") || el : el;
      karte.classList.add("fx-glimm");
      setTimeout(() => karte.classList.remove("fx-glimm"), 1600);
    }}
  ];
}

export default repertoire;
