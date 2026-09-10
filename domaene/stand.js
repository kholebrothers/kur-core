/* =====================================================================
   Der Stand

   Was /api/state liefert, in das übersetzt, womit `lauf.js` rechnet: eine
   Liste von Personen, jede mit ihrem `dabei(tag)` und dem Tag, seit dem
   sie überhaupt da ist.

   ## Was hier "dabei" heißt

   Irgendein Eintrag an dem Tag — oder der Tag der Unterschrift. Die App
   zählte nur Tageshabits, weil sie wusste, welche Einträge Habits sind und
   welche nicht. Der Kern weiß das nicht; eine App, die mehr unterscheiden
   will, reicht ihr eigenes `zaehlt(eintraege)` hinein.

   ## Gemeinsam

   Ein Tag ist gemeinsam, wenn alle, die an dem Tag schon da waren, dabei
   sind. Wer später dazukommt, macht die Tage davor nicht nachträglich
   unvollständig.

   Herkunft: dabei(), activePeople(), teamDay(), teamStreak() in
   lifetracker/public/app.js.
   ===================================================================== */

import { tagVon, verschiebe } from "./datum.js";
import { mitUnterschrift } from "./lauf.js";

/** Voreinstellung: an einem Tag dabei ist, wer irgendetwas eingetragen hat. */
function irgendwas(eintraege) {
  return !!eintraege && Object.keys(eintraege).length > 0;
}

/**
 * @param {object} stand   {people, log, settings} wie von /api/state.
 * @param {function} [zaehlt]  (eintraege einer Person an einem Tag) → bool
 * @returns {Array<{id, name, seit, dabei}>}
 */
export function personenAus(stand, zaehlt) {
  const z = zaehlt || irgendwas;
  const log = (stand && stand.log) || {};
  const einst = (stand && stand.settings) || {};
  return ((stand && stand.people) || []).map((p) => {
    const pledge = einst[p.id] && einst[p.id].pledge;
    const ab = pledge && pledge.ab;
    /* Seit wann jemand da ist: der Tag der Unterschrift, sonst der Tag, an
       dem die Person angelegt wurde — lokal, nicht in UTC. */
    const seit = ab || (p.created_at ? tagVon(new Date(p.created_at)) : null);
    const dabei = mitUnterschrift((tag) => z(log[tag] && log[tag][p.id]), ab);
    return {id: p.id, name: p.name, seit, dabei};
  });
}

/** Wer an diesem Tag schon da war. */
export function daAm(personen, tag) {
  return personen.filter((p) => !p.seit || p.seit <= tag);
}

/** War an diesem Tag jeder dabei, der schon da war? Ohne Leute: nein. */
export function gemeinsamAm(personen, tag) {
  const da = daAm(personen, tag);
  return da.length > 0 && da.every((p) => p.dabei(tag));
}

/**
 * Wie viele Tage am Stück alle dabei waren. Heute zählt erst, wenn heute alle
 * dabei sind. Anders als der eigene Lauf verzeiht dieser keinen Leertag —
 * so hält es die App, und ein gemeinsamer Lauf, der Lücken schluckt, sagt
 * nicht mehr, dass es gemeinsam war.
 */
export function gemeinsamerLauf(personen, heute, grenze) {
  let d = heute;
  if (!gemeinsamAm(personen, d)) d = verschiebe(d, -1);
  let n = 0;
  while (gemeinsamAm(personen, d) && n < (grenze || 400)) { n++; d = verschiebe(d, -1); }
  return n;
}
