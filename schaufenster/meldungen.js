/* =====================================================================
   Was die Meldung im Schaufenster sagt — BELEGUNG, kein Kerninhalt.

   Dieselben Anlässe wie in der Vier-Wochen-Kur (test/beispiel/meldungen.js),
   aber ohne ihren Bogen: hier gibt es keine vier Wochen, also sagt auch
   keine Meldung "Vier Wochen am Stück". Wer lange dabei ist, bekommt
   trotzdem Regen.

   Das Schaufenster kennt nur einen Eintrag am Tag ("Ich bin dabei"). Die
   Meilensteine bei 5, 10 und 20 Einträgen kommen hier also nie — sie
   stehen trotzdem da, für den Tag, an dem es mehr gibt.
   ===================================================================== */

export const MELDUNGEN = {
  erstmals: [{ab: 1, t: "Zum ersten Mal. 🌱", ms: 3400, regen: 1}],
  zurueck: [
    {ab: 7, t: "Schön, dass du wieder da bist. 🍃", ms: 3400},
    {ab: 21, t: "Nach {tage} Tagen wieder da. Einfach so. 👋", ms: 3400}
  ],
  erster: [
    {ab: 1, t: "Der Tag zählt.", ms: 3200},
    {ab: 2, t: "Der Tag zählt. {st} am Stück.", ms: 3400},
    {ab: 7, t: "{st} Tage am Stück. 🔥", ms: 3600, regen: 1},
    {ab: 14, t: "{st} Tage am Stück. Da ist ein Weg entstanden. 🔥", ms: 3600, regen: 1},
    {ab: 30, t: "{st} Tage am Stück. Das ist jetzt einfach, was du tust. 🔥", ms: 3800, regen: 2}
  ],
  meilenstein: [
    {bei: 5, t: "Fünf. Heute hast du Lust. 🌤", ms: 3000},
    {bei: 10, t: "Zehn. Alles Zugabe. 🎊", ms: 3800, regen: 1},
    {bei: 20, t: "Zwanzig. Was für ein Übermut. 🎪", ms: 4200, regen: 2}
  ]
};

export default MELDUNGEN;
