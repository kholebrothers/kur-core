/* =====================================================================
   Der Worker

   Dateien liefert die Asset-Schicht von selbst aus; der Worker bekommt nur,
   was darunter nicht passt. Das sind /api/* und /gesundheit.

   Kein Bundler: wrangler löst den einen relativen Import auf, sonst nichts.
   ===================================================================== */

import { beantworte } from "./api.js";
import { jetztFuer } from "./dev-uhr.js";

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

    /* Lokal darf die Dev-Uhr die Zeit verschieben, ausgeliefert nie —
       siehe dev-uhr.js. */
    const antwort = await beantworte(anfrage, umgebung.DB, {jetzt: jetztFuer(anfrage, umgebung)});
    if (antwort) return antwort;

    return umgebung.ASSETS.fetch(anfrage);
  }
};
