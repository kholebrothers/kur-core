// Aus lifetracker: Fibonacci-Fenster, ein Leertag wird toleriert.
export const LEITER = Object.freeze([5, 8, 13, 21, 34]);
/** Teilnahme von heute rückwärts, einschließlich leerer Kalendertage. */
export function kettenFenster(tage) {
  let luecke = 0;
  let weit = 0;
  const max = LEITER.at(-1);
  for (let i = 0; i < Math.min(tage.length, max); i++) {
    if (tage[i]) { luecke = 0; weit = i + 1; }
    else if (++luecke >= 2) break;
  }
  return LEITER.find(stufe => stufe >= weit) ?? max;
}
