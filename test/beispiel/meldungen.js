/* =====================================================================
   BEISPIELBELEGUNG — kein Kerninhalt.

   Was die Vier-Wochen-Kur in der Statusleiste sagt, wenn ein Haken etwas
   Besonderes ist. Die Mechanik dahinter (wann welcher Anlass greift) steht
   in fest/feier.js; die Worte, die Stufen und wie viel Regen dazugehört,
   sind Sache der App.

   Jede Liste ist nach `ab` gestuft: gewählt wird der Eintrag mit dem
   größten `ab`, das der Wert noch erreicht — bei `erster` sind das Tage am
   Stück, bei `zurueck` Tage Pause. Meilensteine stehen bei ihrer Zahl
   (`bei`). `regen` sagt, wie oft es dazu Konfetti von oben gibt.

   Platzhalter: {st} Tage am Stück, {tage} Tage Pause.

   Herkunft: bonus() und dayMilestone() in lifetracker/public/app.js.
   ===================================================================== */

export const MELDUNGEN = {
  erstmals: [{ab: 1, t: "Zum ersten Mal. 🌱", ms: 3400, regen: 1}],
  zurueck: [
    {ab: 7, t: "Lange nicht mehr. Schön. 🍃", ms: 3400},
    {ab: 21, t: "Nach {tage} Tagen wieder da. 👋", ms: 3400}
  ],
  erster: [
    {ab: 1, t: "Der Tag zählt.", ms: 3600},
    {ab: 2, t: "Der Tag zählt. {st} am Stück.", ms: 3600},
    {ab: 7, t: "{st} Tage am Stück. Eine ganze Woche. 🔥", ms: 3600, regen: 1},
    {ab: 14, t: "{st} Tage am Stück. Zwei Wochen ohne Lücke. 🔥", ms: 3600, regen: 1},
    {ab: 28, t: "Vier Wochen am Stück. Jeden einzelnen Tag. 🏵", ms: 3600, regen: 1}
  ],
  meilenstein: [
    {bei: 5, t: "Fünf. Heute hast du Lust. 🌤", ms: 3000},
    {bei: 10, t: "Zehn. Alles Zugabe. 🎊", ms: 3800, regen: 1},
    {bei: 20, t: "Zwanzig. Was für ein Übermut. 🎪", ms: 4200, regen: 2}
  ]
};

export default MELDUNGEN;
