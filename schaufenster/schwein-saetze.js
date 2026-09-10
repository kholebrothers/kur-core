/* =====================================================================
   Was das Schwein sagt — BELEGUNG, kein Kerninhalt.

   Dieselben Töpfe wie bei der Katze (test/beispiel/saetze.js), dieselbe
   Haltung: einladen, nie mahnen; eine Kleinigkeit reicht. Aber ein anderes
   Tier und eine andere App: das Schaufenster hat keinen 28-tägigen Bogen,
   also sagt hier kein Satz "zweite Woche" oder "offiziell vorbei". Das
   `ab` bleibt trotzdem die Schwelle — der Kern kennt nichts anderes —,
   nur bedeutet Tag 29 hier nichts Besonderes.

   Der Schwerpunkt liegt auf den ersten drei Tagen: Tag 1 ist die
   Unterschrift, Tag 2 das erste Wiederkommen, Tag 3 der erste kleine Lauf.
   Wer einen bestimmten Tag beim Namen nennt, braucht dafür ein `wenn` —
   `ab` ist nur die Untergrenze, sonst hieße es an Tag 40 noch "Dritter Tag".

   Platzhalter: {v} Vorschlag, {st} Tage am Stück, {tag} Tag seit Start,
   {name} Name, {best} bester Lauf.
   ===================================================================== */

const morgen = (c) => c.p === "morgen";
const abend = (c) => c.p === "abend";

export const SCHWEINSAETZE = {
  /* Der Tag hat noch nichts. */
  leer: [
    {ab: 1, t: "Grunz. Heute ist noch alles offen.{v}"},
    {ab: 1, t: "Morgen, {name}. Eine Kleinigkeit, und der Tag gehört uns.{v}", wenn: morgen},
    {ab: 1, t: "Ich hab mir schon eine gemütliche Ecke gesucht. Du bist dran.{v}"},
    {ab: 1, t: "Abends schmeckt eine kleine Sache besonders gut.{v}", wenn: abend},
    {ab: 2, t: "Du bist wiedergekommen. Das ist schon die halbe Miete.{v}", wenn: (c) => !c.gesternLeer},
    {ab: 2, t: "Gestern war nichts. Macht nichts — ich wälz mich auch mal einen Tag nur rum.{v}", wenn: (c) => c.gesternLeer},
    {ab: 3, t: "{st} Tage am Stück. Ein Tag mehr, und es ist ein Trampelpfad.{v}", wenn: (c) => c.st >= 2},
    {ab: 3, t: "Dritter Tag. Ich merk mir langsam, wann du vorbeischaust.{v}", wenn: (c) => c.tag === 3},
    {ab: 5, t: "Kein Druck. Ich bin ein Schwein, ich kenn mich mit Gemütlichkeit aus.{v}"},
    {ab: 8, t: "Schon {tag} Tage. Heute reicht wieder eine Sache.{v}"},
    {ab: 12, t: "Dein bester Lauf waren {best} Tage. Nur so zum Angeben.{v}", wenn: (c) => c.best >= 3}
  ],

  /* Der Tag ist gesichert. */
  satt: [
    {ab: 1, t: "Der Tag zählt. Ich bin sehr zufrieden. Grunz."},
    {ab: 1, t: "Du warst da. Mehr hat keiner verlangt."},
    {ab: 1, t: "Erster Tag, und schon was drin. Ich richte mich hier ein.", wenn: (c) => c.tag === 1},
    {ab: 2, t: "Zweiter Tag, wieder dabei. Man könnte meinen, wir hätten einen Plan.", wenn: (c) => c.tag === 2},
    {ab: 2, t: "Alles weitere ist Nachtisch."},
    {ab: 3, t: "{st} Tage am Stück. Ich zähl mit, auf allen vier Klauen.", wenn: (c) => c.st >= 3},
    {ab: 3, t: "Wenn du magst, noch was.{v} Aber nur, wenn's leicht geht.", wenn: (c) => !!c.v},
    {ab: 6, t: "So sieht Gewohnheit aus: unspektakulär und ein bisschen matschig."},
    {ab: 10, t: "{tag} Tage. Kein einziger davon war Pflicht."}
  ],

  /* Erster Eintrag des Tages. */
  erst: [
    {ab: 1, t: "Da! Der Tag zählt."},
    {ab: 1, t: "Das war's schon. Ich hab's gesehen."},
    {ab: 2, t: "Wieder da. Zwei Tage, zwei Punkte.", wenn: (c) => c.tag === 2 && c.st === 2},
    {ab: 3, t: "{st} am Stück. Das wird langsam ein Trampelpfad.", wenn: (c) => c.st >= 3},
    {ab: 7, t: "Zack. Tag gesichert. Ich leg mich wieder hin."}
  ],

  /* Jeder weitere Eintrag. */
  mehr: [
    {ab: 1, t: "Nachschlag!"},
    {ab: 1, t: "Oha."},
    {ab: 3, t: "Du hast heute Schwung, was?"},
    {ab: 9, t: "Ich mach mit. Also gedanklich. Vom Sofa aus."}
  ],

  neu: [
    {ab: 1, t: "Das war neu! Ich hab zugeschaut."},
    {ab: 6, t: "Nach {tag} Tagen noch was Neues. Respekt."}
  ],

  zurueck: [
    {ab: 1, t: "Wieder aufgetaucht!"},
    {ab: 4, t: "Ich dachte schon, das wär ausgezogen."}
  ],

  /* Streicheln: grunzen, wälzen, dem Ringel nach, wegflitzen. */
  schnurr: [
    {ab: 1, t: "Grunz."},
    {ab: 1, t: "Hinterm Ohr. Ja. Genau da."},
    {ab: 3, t: "Du hast das im Griff mit dem Kraulen."},
    {ab: 10, t: "Das ist jetzt unser Ding, oder?"}
  ],
  roll: [
    {ab: 1, t: "Ich wälz mich jetzt. Bitte nicht stören."},
    {ab: 1, t: "Bauch. Aber nur kurz."},
    {ab: 5, t: "Schlamm wäre besser. Aber das hier geht auch."}
  ],
  jagd: [
    {ab: 1, t: "Da ist er wieder, der Ringel!"},
    {ab: 1, t: "Mein Schwanz. Er ist so lockig."},
    {ab: 4, t: "Diesmal krieg ich ihn."}
  ],
  weg: [
    {ab: 1, t: "Quiek!"},
    {ab: 1, t: "Fang mich doch."},
    {ab: 3, t: "Hihi. Ich bin gleich wieder da."}
  ],

  /* Mitten in der Nacht. Nie mahnend, immer fragend. */
  nacht: [
    {ab: 1, t: "Es ist spät. Ich schnarch schon halb. Du dürftest auch."},
    {ab: 1, t: "Was hält dich wach?"},
    {ab: 2, t: "Morgen ist auch noch ein Tag. Der zählt dann wieder von vorn."},
    {ab: 3, t: "Bist du gerade gut zu dir? Ehrliche Frage.", wenn: (c) => c.tiefe > 0.4},
    {ab: 5, t: "Schlaf ist auch eine Kleinigkeit. Eine sehr gute sogar."}
  ],

  versteck: [
    {ab: 1, t: "Da bin ich wieder."},
    {ab: 1, t: "Hab nur kurz im Laub gewühlt."},
    {ab: 2, t: "Du hast mich gesucht, oder?"}
  ],

  /* Zwei Wegmarken beim Streicheln: die Schleife, und jedes fünfundzwanzigste Mal. */
  schleife: [
    {ab: 1, t: "Eine Schleife! Für mich? Ich bin gerührt."}
  ],
  bund: [
    {ab: 1, t: "Fünfundzwanzigmal gekrault. Das ist praktisch ein Vertrag."}
  ]
};

export default SCHWEINSAETZE;
