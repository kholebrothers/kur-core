/* =====================================================================
   Die Feier eines Hakens

   Was passiert, wenn etwas eingetragen wird — in dieser Reihenfolge:

       1. Anlass       Zum ersten Mal? Nach langer Pause? Der erste des
                       Tages? Das gibt eine Meldung und etwas obendrauf.
       2. Stoß         Konfetti aus dem Haken, stärker je mehr heute steht
                       (konfetti.zing), plus das, was der Anlass drauflegt.
       3. Auswahl      Was die Effekt-Auswahl heute bereithält (effekte.js).
       4. Begleiter    Er freut sich mit.
       5. Meilenstein  Runde Zahlen am Tag, einmal je Tag und Zahl.

   Diese Datei ist die **Mechanik**: wann welcher Anlass greift und wie viel
   er wiegt. Die Worte, die Stufen und wie viel Regen dazugehört, reicht die
   App als `meldungen` herein — siehe test/beispiel/meldungen.js. Alles
   Sichtbare macht der Wirt: `melden`, `buzz`, `blitz`.

   Herkunft: change(), bonus(), zing(), dayMilestone() in
   lifetracker/public/app.js.
   ===================================================================== */

/* Ab wie vielen Tagen Pause ein Wiederkommen gefeiert wird. */
const PAUSE = 7;
/* Wie viel ein Anlass auf den Stoß legt. */
const EXTRA = {erstmals: 6, zurueck: 4};

/* Vibrationsmuster. Vibriert wird einmal je Haken: mit dem Muster des
   Anlasses, wenn es einen gab, sonst nach der Stärke des Stoßes. In der
   App riefen beide nacheinander, und der zweite Aufruf ersetzte den ersten. */
const BUZZ = {
  erstmals: [12, 50, 12, 50, 20],
  zurueck: [10, 50, 18],
  erster: [10, 50, 14],
  ersterRegen: [15, 60, 15, 60, 25],
  meilenstein: [[], [15, 60, 15, 60, 30], [20, 60, 20, 60, 20, 60, 40]]
};
const stoss = (k) => (k < 0.25 ? 8 : k < 0.6 ? [10, 40, 14] : [12, 40, 16, 40, 24]);

/** Der Eintrag mit dem größten `ab`, das `wert` noch erreicht — oder null. */
export function stufe(liste, wert) {
  let treffer = null;
  for (const e of liste || []) if ((e.ab || 0) <= wert && (!treffer || e.ab >= treffer.ab)) treffer = e;
  return treffer;
}

function fuelle(t, werte) {
  return String(t).replace(/\{(\w+)\}/g, (ganz, k) => (werte[k] === undefined ? ganz : String(werte[k])));
}

/**
 * @param {object} o
 * @param {object} o.konfetti     fest/konfetti.js — zing, rain.
 * @param {object} [o.effekte]    fest/effekte.js — zeremonie.
 * @param {object} [o.begleiter]  begleiter/begleiter.js — cheer, say, satz.
 * @param {object} [o.meldungen]  Die Worte der App, siehe oben.
 * @param {function} [o.melden]   (text, ms) → zeigt eine Meldung.
 * @param {function} [o.buzz]     (muster) → vibriert.
 * @param {function} [o.blitz]    () → die Karte blitzt beim ersten Haken.
 * @param {object} [o.fenster]
 */
export function erzeugeFeier(o) {
  const fenster = o.fenster || globalThis;
  const M = o.meldungen || {};
  const gefeiert = new Set();

  function sage(eintrag, werte) {
    if (eintrag && o.melden) o.melden(fuelle(eintrag.t, werte), eintrag.ms || 3400);
  }
  function regnen(mal) {
    for (let i = 0; i < (mal || 0); i++) {
      if (i === 0) o.konfetti.rain();
      else fenster.setTimeout(() => o.konfetti.rain(), i * 500);
    }
  }
  function begleiterSagt(topf, ms) {
    if (o.begleiter && o.begleiter.say && o.begleiter.satz) o.begleiter.say(o.begleiter.satz(topf), ms);
  }

  /* Zum ersten Mal, nach langer Pause, der erste des Tages. `seit` sind die
     Tage seit dem letzten Mal (-1: nie), `vorher` sagt, ob es überhaupt
     frühere Einträge gibt — wer ganz neu ist, macht alles zum ersten Mal,
     und das ist dann kein Anlass. */
  function anlass(a) {
    let extra = 0, muster = null;
    const st = (a.kontext && a.kontext.st) || 0;
    if (a.seit === -1 && a.vorher) {
      extra += EXTRA.erstmals;
      const e = stufe(M.erstmals, 1);
      sage(e, {});
      begleiterSagt("neu", 4000);
      regnen(e ? e.regen : 1);
      muster = BUZZ.erstmals;
    } else if (a.seit >= PAUSE) {
      extra += EXTRA.zurueck;
      sage(stufe(M.zurueck, a.seit), {tage: a.seit});
      begleiterSagt("zurueck", 3800);
      muster = BUZZ.zurueck;
    }
    /* Der erste Eintrag des Tages ist der wichtige: er hält die Kette.
       Hat schon ein Anlass gesprochen, schweigt dieser — das Seltenere hat
       Vorrang. In der App ersetzte "Der Tag zählt." jedes Willkommen, das
       mit dem ersten Haken des Tages kam, und das war fast jedes. */
    if (a.n === 1) {
      if (o.blitz) o.blitz();
      extra += st >= 2 ? Math.min(6, st / 2) : 2;
      if (!muster) {
        const e = stufe(M.erster, st);
        sage(e, {st});
        regnen(e && e.regen);
        muster = e && e.regen ? BUZZ.ersterRegen : BUZZ.erster;
      }
    }
    return {extra, muster};
  }

  /* Runde Zahlen am Tag kriegen ihren eigenen Moment — einmal. */
  function meilenstein(n, heute) {
    const e = (M.meilenstein || []).find((x) => x.bei === n);
    const schluessel = heute + ":" + n;
    if (!e || gefeiert.has(schluessel)) return null;
    gefeiert.add(schluessel);
    sage(e, {n});
    regnen(e.regen);
    return BUZZ.meilenstein[Math.min(2, e.regen || 0)];
  }

  /**
   * Ein Haken ist gesetzt.
   * @param {object} el  Wo es passiert ist — der Haken, die Zeile.
   * @param {object} a   {n, kontext, heute, seit?, vorher?}
   *   n: wie viel heute jetzt steht; kontext: der Tageskontext;
   *   heute: "JJJJ-MM-TT", damit Meilensteine einmal je Tag kommen.
   */
  function haken(el, a) {
    const {extra, muster} = anlass(a);
    const k = o.konfetti.zing(el, a.n, extra);
    const effekte = o.effekte ? o.effekte.zeremonie(el, a.n === 1, a.kontext) : [];
    if (o.begleiter && o.begleiter.cheer) o.begleiter.cheer(a.n, el);
    const mm = meilenstein(a.n, a.heute);
    const zuVibrieren = (mm && mm.length && mm) || muster || stoss(k);
    if (o.buzz) o.buzz(zuVibrieren);
    return {extra, k, effekte};
  }

  return {haken};
}

export default erzeugeFeier;
