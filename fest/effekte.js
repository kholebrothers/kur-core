/* =====================================================================
   Die Effekt-Auswahl

   Nicht jeder Haken löst etwas aus, und nie immer dasselbe. Jeder Effekt
   hat ein `ab` (Kurtag) und teils einen Mindest-Lauf — so ist auch in
   Woche drei noch etwas dabei, das man vorher nie gesehen hat. Was oft
   kam, wird seltener; was noch nie kam, wird bevorzugt.

   Diese Datei ist die **Mechanik**. Das Repertoire gehört der App:

       {id, ab, lauf?, nur?: "nacht", nachts?: true, tu(el)}

       ab       Ab welchem Kurtag (Tageskontext `tag`).
       lauf     Ab wie vielen Tagen am Stück (`st`).
       nur      "nacht": nur nachts.
       nachts   Darf auch nachts. Alles andere schweigt, wenn es dunkel ist.
       tu(el)   Was passiert, am Element des Hakens. Die Wirkung gehört
                ganz dem Wirt — Konfetti, Klassen, der Begleiter.

   In der App standen die beiden nachts erlaubten Effekte hier namentlich
   drin (`welle`, `stille`). Jetzt sagt es jeder Effekt selbst.

   Herkunft: EFFEKTE, effektWahl(), zeremonie() in lifetracker/public/app.js.
   ===================================================================== */

/* Unbekanntes wiegt so viel wie vier Bekannte. */
const NEU = 4;
/* Zwischen zwei Effekten derselben Zeremonie. */
const ABSTAND = 180;

/**
 * @param {object} o
 * @param {Array} o.repertoire  Die Effekte der App, siehe oben.
 * @param {object} [o.speicher] localStorage oder etwas, das so tut.
 * @param {string} [o.praefix]  Voreingestellt "kur.", wie in der App.
 * @param {object} [o.fenster]  Für setTimeout.
 */
export function erzeugeEffekte(o) {
  o = o || {};
  const repertoire = o.repertoire || [];
  const speicher = o.speicher || null;
  const schluessel = (o.praefix === undefined ? "kur." : o.praefix) + "fx";
  const fenster = o.fenster || globalThis;

  let gesehen = {};
  try { gesehen = JSON.parse((speicher && speicher.getItem(schluessel)) || "{}") || {}; } catch (e) { gesehen = {}; }
  const merken = () => { try { if (speicher) speicher.setItem(schluessel, JSON.stringify(gesehen)); } catch (e) {} };

  function erlaubt(e, c) {
    if ((e.ab || 1) > c.tag) return false;
    if (e.lauf && c.st < e.lauf) return false;
    if (e.nur === "nacht") return c.p === "nacht";
    if (c.p === "nacht") return !!e.nachts;
    return true;
  }

  /** Bis zu `wieViele` verschiedene Effekte, die gerade erlaubt sind. */
  function wahl(wieViele, c) {
    const kand = repertoire.filter((e) => erlaubt(e, c));
    const raus = [];
    for (let k = 0; k < wieViele && kand.length; k++) {
      const gew = kand.map((e) => {
        const n = gesehen[e.id] || 0;
        return n === 0 ? NEU : 1 / Math.pow(1 + n, 0.9);
      });
      const summe = gew.reduce((a, b) => a + b, 0);
      const r = Math.random() * summe;
      let acc = 0, treffer = kand.length - 1;
      for (let j = 0; j < kand.length; j++) { acc += gew[j]; if (r <= acc) { treffer = j; break; } }
      const e = kand.splice(treffer, 1)[0];
      gesehen[e.id] = (gesehen[e.id] || 0) + 1;
      raus.push(e);
    }
    if (raus.length) merken();
    return raus;
  }

  /* Der erste Haken des Tages: je länger der Lauf, desto mehr passiert.
     Jeder weitere Haken: manchmal was, meistens nichts extra. */
  function anzahl(erst, c) {
    return erst ? 1 + Math.min(2, Math.floor((c.st || 0) / 6)) : (Math.random() < 0.3 ? 1 : 0);
  }

  /** Wählen und nacheinander abspielen. Gibt die ids zurück. */
  function zeremonie(el, erst, c) {
    if (!el) return [];
    const gewaehlt = wahl(anzahl(erst, c), c);
    gewaehlt.forEach((e, i) => {
      fenster.setTimeout(() => { try { e.tu(el); } catch (fehler) {} }, i * ABSTAND);
    });
    return gewaehlt.map((e) => e.id);
  }

  return {wahl, anzahl, zeremonie};
}

export default erzeugeEffekte;
