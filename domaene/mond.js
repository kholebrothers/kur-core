// Aus lifetracker: mittlerer Neumond und synodischer Monat.
// Näherung, keine astronomisch exakten Neumondzeiten.
export const MOND = 29.530588861;
export const MOND0 = Date.UTC(2000, 0, 6, 14, 20);
const periode = MOND * 86400000;
export function lokalesDatum(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function mondzyklus(jetzt = new Date()) {
  const nummer = Math.floor((jetzt.getTime() - MOND0) / periode);
  const start = new Date(MOND0 + nummer * periode);
  const ende = new Date(MOND0 + (nummer + 1) * periode);
  const heute = lokalesDatum(jetzt);
  const tage = [];
  // Lokale Kalendertage statt 24-Stunden-Schritte: bleibt bei Zeitumstellung korrekt.
  const tag = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (tag < ende) {
    const datum = lokalesDatum(tag);
    tage.push({ datum, heute: datum === heute, zukunft: datum > heute });
    tag.setDate(tag.getDate() + 1);
  }
  return { nummer, start, ende, heute, tage, fortschritt: (jetzt - start) / periode };
}
