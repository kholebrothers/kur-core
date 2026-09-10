/* =====================================================================
   Die Meldung

   Eine Zeile am unteren Rand, die kurz hochfährt und wieder geht. Durch sie
   spricht die Feier ("Der Tag zählt. 3 am Stück."), und durch sie melden
   sich Fehler, die niemand übersehen soll (`warn`).

   Das Element stellt der Wirt; es trägt die Klasse `fx-meldung` und wird
   von fest/fest.css bedient. Eine neue Meldung ersetzt die alte.

   Herkunft: flash() in lifetracker/public/app.js.
   ===================================================================== */

export function erzeugeMeldung(o) {
  const el = o.element;
  const fenster = o.fenster || globalThis;
  let uhr = null;
  el.classList.add("fx-meldung");

  function zeigen(text, ms, warn) {
    el.textContent = text;
    el.classList.add("fx-zeigt");
    el.classList.toggle("fx-warn", !!warn);
    fenster.clearTimeout(uhr);
    uhr = fenster.setTimeout(() => el.classList.remove("fx-zeigt"), ms || 2500);
  }
  return {zeigen};
}

export default erzeugeMeldung;
