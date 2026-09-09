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

    const antwort = await umgebung.ASSETS.fetch(anfrage);
    if (antwort.status === 404) return antwort;

    /* Die Module sollen lesbar bleiben, aber nicht ewig im Cache hängen. */
    const kopf = new Headers(antwort.headers);
    kopf.set("Cache-Control", pfad.endsWith(".js") || pfad.endsWith(".css")
      ? "public, max-age=300" : "public, max-age=60");
    kopf.set("X-Content-Type-Options", "nosniff");
    return new Response(antwort.body, {status: antwort.status, headers: kopf});
  }
};
