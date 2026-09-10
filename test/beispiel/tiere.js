/* =====================================================================
   Alle Tiere, gegen die die Konformitätssuite läuft.

   Die Katze ist die Belegung der Vier-Wochen-Kur, das Schwein die des
   Schaufensters. Ein Kern, der nur gegen ein Tier geprüft ist, prüft
   dieses Tier — erst das zweite zeigt, was wirklich Mechanik ist.

   `farben` ist für die Tests: welche Zeichen die Silhouette auf welche
   CSS-Variable legt, steht in der Silhouette selbst.
   ===================================================================== */

import { KATZE } from "./katze.js";
import { SAETZE } from "./saetze.js";
import { SCHWEIN } from "../../schaufenster/schwein.js";
import { SCHWEINSAETZE } from "../../schaufenster/schwein-saetze.js";

export const TIERE = [
  {name: "Katze", silhouette: KATZE, texte: SAETZE},
  {name: "Schwein", silhouette: SCHWEIN, texte: SCHWEINSAETZE}
];

export default TIERE;
