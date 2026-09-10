/* =====================================================================
   Der Worker

   Vorläufig tut er genau eine Sache: er liefert das Repo als statische
   Dateien aus, unverändert, mit den richtigen Kopfzeilen. Kein Bundler,
   kein Build-Schritt — was hier ankommt, ist Zeile für Zeile das, was im
   Git steht.

   Was hier später hingehört — Schema, Wertevertrag, /api/state, ETag —
   ist Fahrplan-Schritt 5 und steht noch aus.
   ===================================================================== */

export default {
  async fetch(anfrage, umgebung) {
    const pfad = new URL(anfrage.url).pathname;

    /* Ein Lebenszeichen, damit von außen prüfbar ist, was läuft. */
    if (pfad === "/gesundheit") {
      return Response.json({
        paket: "@kur/core",
        stand: "begleiter",
        module: ["begleiter/bild.js", "begleiter/welt.js", "begleiter/begleiter.js"],
        hinweis: "Kein Bundler, kein Build-Schritt. Der Quelltext ist die Auslieferung."
      });
    }

    /* Hier stand einmal eigene Cache-Kopfzeilen-Logik. Sie lief nie: jede
       Anfrage, zu der es eine Datei gibt, beantwortet die Asset-Schicht,
       bevor der Worker gefragt wird. Er sieht nur, was sonst 404 wäre. */
    return umgebung.ASSETS.fetch(anfrage);
  }
};
