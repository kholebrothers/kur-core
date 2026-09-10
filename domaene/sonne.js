// Tageslichtdauer aus der NOAA-Näherung des lifetracker-Prototyps.
// Breitengrad gehört zur App-Konfiguration; keine Wetter-/Sonnenscheindaten.
export function tageslicht(datum, breite) {
  const [jahr, monat, tag] = datum.split('-').map(Number);
  const tagImJahr = (Date.UTC(jahr, monat - 1, tag) - Date.UTC(jahr, 0, 0)) / 86400000;
  const rad = Math.PI / 180;
  const gamma = 2 * Math.PI / 365 * (tagImJahr - 1);
  const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
    - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
    - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
  const cosH = Math.cos(90.833 * rad) / (Math.cos(breite * rad) * Math.cos(decl))
    - Math.tan(breite * rad) * Math.tan(decl);
  if (cosH >= 1) return 0;
  if (cosH <= -1) return 24;
  return 8 * Math.acos(cosH) / rad / 60;
}
