/* =====================================================================
   Der Worker

   Dateien liefert die Asset-Schicht von selbst aus; der Worker bekommt nur,
   was darunter nicht passt. Das sind /api/* und /gesundheit.

   Kein Bundler: wrangler löst den einen relativen Import auf, sonst nichts.
   ===================================================================== */

import { beantworte } from "./api.js";

export default {
  async fetch(anfrage, umgebung) {
    const pfad = new URL(anfrage.url).pathname;

    /* Ein Lebenszeichen, damit von außen prüfbar ist, was läuft. */
    if (pfad === "/gesundheit") {
      return Response.json({
        paket: "@kur/core",
        stand: "begleiter, domaene (teilweise), server",
        datenbank: !!umgebung.DB,
        hinweis: "Kein Bundler, kein Build-Schritt. Der Quelltext ist die Auslieferung."
      });
    }

    const antwort = await beantworte(anfrage, umgebung.DB);
    if (antwort) return antwort;

    return umgebung.ASSETS.fetch(anfrage);
  }
};
