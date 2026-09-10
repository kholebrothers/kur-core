/* =====================================================================
   Das Schwein — BELEGUNG, kein Kerninhalt.

   Der Begleiter des Schaufensters. Die Katze gehört der Vier-Wochen-Kur;
   ein Klon bekommt ein anderes Tier, ohne `begleiter/bild.js` anzufassen.
   Das hier ist die Probe darauf.

   Dieselbe Form wie test/beispiel/katze.js: Umrisse ('X' = Fell), die
   Zeichentabellen für Kopf, Ohren, Augen und Rüssel, die Maße von Schwanz
   und Beinen, die Posen und der Schmuck. Die Kontur rechnet der Kern.

   Was das Schwein anders macht als die Katze:

   - **Der Rüssel ist das Maul.** Der Kern kennt nur `maul`; was darunter
     gezeichnet wird, entscheidet die Silhouette. Hier: eine rosa Scheibe
     mit zwei Nasenlöchern, die beim Kopfdrehen mitwandert.
   - **Der Ringelschwanz.** Dieselbe Kurve, die bei der Katze einen langen
     Bogen macht — nur kurz, dünn und stark gekrümmt.
   - **Klappohren statt Spitzohren.** Aufgestellt sind sie Dreiecke, müde
     hängen sie über die Augen.
   - **Ein Halstuch statt eines Halsbands**, ab Stufe 1; ab Stufe 3 mit
     einem Knoten. Rote Wangen ab Stufe 2, eine Schleife am Ohr nach zehn
     Streicheleinheiten — derselbe Bogen wie bei der Katze, anderer Schmuck.

   Farbnamen: --schwein-o (Kontur), --schwein-k (Schattenkontur),
   --schwein-s (Mittelton), --schwein-f (Fell), --schwein-r (Rüssel),
   --schwein-b (Wangen, Schleife), --schwein-c / --schwein-c2 (Halstuch).
   ===================================================================== */

/* ---- Kopf ------------------------------------------------------- */
/* Elf breit wie bei der Katze, aber runder, und das Gesicht sitzt tief:
   oben die Augen, darunter nimmt der Rüssel fast die ganze Breite. */
const KOPF = [
  "DD.....DD..",
  "DgD...DgD..",
  ".DgDDDDgD..",
  "DmgggggggD.",
  "KmDgggDggD.",
  "KgggrrrrgDD",
  "KggrDrDrggD",
  "KgggrrrrgD."
];
const OHREN = {
  auf:      ["DD.....DD..", "DgD...DgD..", ".DgDDDDgD.."],
  zucken:   [".DD....DD..", "DgD...DggD.", ".DgDDDDgD.."],
  gespitzt: [".D.....D...", "DgD...DgD..", ".DgDDDDgD.."],
  angelegt: ["...........", "DDD...DDD..", "DggDDDDggD."],
  haengend: ["...........", "...........", "DDDDDDDDDDD"]
};
/* Kleine Knopfaugen. Jede Tabelle deckt zwei Zeilen ganz, damit sie das
   alte Gesicht übermalt statt nur darüber zu tupfen. */
const AUGEN = {
  offen:   ["gDgggDg", "ggggggg"],
  weit:    ["gDgggDg", "gDgggDg"],
  halb:    ["ggggggg", "gDgggDg"],
  zu:      ["ggggggg", "DDgggDD"],
  schlitz: ["ggggggg", "gDDgDDg"],
  boese:   ["DgggggD", "gDgggDg"],
  traurig: ["gDgggDg", "DgggggD"]
};
/* Der Rüssel. Zwei Zeilen bleiben im Schädel; eine dritte hinge darunter,
   wie das Gähnen der Katze. */
const MAUL = {
  zu:    [".rrrr", "rDrDr", ".rrrr"],
  offen: [".rrrr", "rDrDr", ".rDDr"]
};
const WISCH = ["ggggggg", "ggggggg", "ggggggg", "ggggggg"];

/* ---- Rumpf, sitzend --------------------------------------------- */
/* Rund und breit, das Hinterteil fest auf dem Boden, vorn zwei kurze
   Beine mit Klauen. */
const SITZ = [
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "........XXXXXXXXX.....",
  "......XXXXXXXXXXXX....",
  "....XXXXXXXXXXXXXXX...",
  "...XXXXXXXXXXXXXXXX...",
  "..XXXXXXXXXXXXXXXXX...",
  "..XXXXXXXXXXXXXXXXX...",
  "..XXXXXXXXXXXXXXXXX...",
  "..XXXXXXXXXXXXXXXXX...",
  "..XXXXXXXXXXXXXXXXXX..",
  "...XXXXXX...XXX.XXX..."
];

/* Der liegende Ringel, drei Fassungen: er zuckt, statt zu wedeln. */
const LEER14 = [];
for (let i = 0; i < 14; i++) LEER14.push("......................");
const SCHWANZ_GELEGT = [
  LEER14.concat([".XX...................", "X..X..................", "X.XX..................", ".X...................."]),
  LEER14.concat(["XX....................", "X.X...................", ".XXX..................", "......................"]),
  LEER14.concat(["......................", ".XX...................", "X..X..................", ".XXX.................."])
];

/* ---- Rumpf, stehend --------------------------------------------- */
/* Ein Fass auf vier kurzen Beinen. */
const RUMPF = [
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  "......................",
  ".....XXXXXXXX.........",
  "...XXXXXXXXXXXX.......",
  "..XXXXXXXXXXXXXX......",
  "..XXXXXXXXXXXXXXX.....",
  "..XXXXXXXXXXXXXXX.....",
  "..XXXXXXXXXXXXXXX.....",
  "...XXXXXXXXXXXXX......",
  "....XXXXXXXXXXX.......",
  "......................",
  "......................",
  "......................"
];

/* Im Sprung, fertig gefärbt: Beine angezogen, Ohren nach hinten, der Ringel
   steht ab. Gerechnet mit derselben Regel wie alles andere — nur einmal, beim
   Zeichnen dieser Datei, nicht bei jedem Bild. */
const LUFT = [
  "......................",
  "......................",
  "......................",
  "..........DD.....DD...",
  "..........DgD...DgD...",
  "..........KDgDDDDgD...",
  ".........KmgggggggD...",
  ".KD......KmDgggDggD...",
  "K.K...DDDKgggrrrrgDD..",
  "KDK.DDmgggKggrDrDrggD.",
  ".KDDmggggggKgggrrrrgD.",
  "..KmgggggggggggggggD..",
  "..KmgggggggggggggggD..",
  "..KmgggggggggggggmD...",
  "...KmggmmmmmggmmKD....",
  "....KDDKKKKKDDKKD.....",
  "......................",
  "......................",
  "......................"
];

/* ---- An der Wand ------------------------------------------------- */
const KANTE = {
  w: 16, h: 25, x: 12, kopfAn: [2, 0],
  rumpf: [
    "................", "................", "................", "................",
    "................", "................", "................", "................",
    "...XXXXXXXXX....", "...XXXXXXXXX....", "..XXXXXXXXXX....", "..XXXXXXXXXX....",
    "..XXXXXXXXXX....", "..XXXXXXXXXX....", "..XXXXXXXXXX....", "..XXXXXXXXXX....",
    "..XXXXXXXXXX....", "...XXXXXXXXX....", "...XXXXXXXX.....", "....XXXXXX......",
    "....XX..XX......", "................", "................", "................",
    "................"
  ],
  griff: [[9, 15], [9, 14], [10, 13], [11, 13], [11, 14], [10, 15]],
  schwanz: {ax: 4, ay: 18, len: 7, curl: 52, thick: 0.9}
};

/* ---- Schmuck ----------------------------------------------------- */
const ZZZ = ["DDD", "..D", ".D.", "D..", "DDD"];
const SCHLEIFE = ["B.B", ".B.", "B.B"];

/* Das Halstuch hängt als Dreieck unter dem Kinn. Seine Spitze folgt dem
   Blick, wie die Kehle beim Halsband der Katze — sonst sieht es aus, als
   drehe sich der Kopf über einem festgenagelten Tuch. Linker Rand im
   Schatten (c), dieselbe Regel wie beim Fell. */
function halstuch(dreh, knoten) {
  const spitze = 4 + (dreh > 1 ? 1 : dreh < -1 ? -1 : 0);
  const rows = ["cCCCCCCCC".split(""), ".........".split(""), ".........".split("")];
  for (let x = spitze - 2; x <= spitze + 2; x++) rows[1][x] = x === spitze - 2 ? "c" : "C";
  rows[2][spitze] = knoten ? "B" : "c";
  return rows.map((z) => z.join(""));
}

function aufsatz(lage) {
  const auf = [];
  const oy = lage.oy, k = lage.kopf;
  if (lage.art === "sitz") {
    if (lage.stufe >= 1) auf.push({form: halstuch(k.dreh, lage.stufe >= 3), x: 8, y: oy + 8 + k.dy});
    /* Wangen neben dem Rüssel; sie gehen mit, wenn er beim Drehen wandert. */
    if (lage.stufe >= 2) {
      const d = Math.round((k.dreh || 0) / 2);
      auf.push({form: ["B.....B"], x: 8 + d, y: oy + 5 + k.dy});
    }
    if (lage.schleife) auf.push({form: SCHLEIFE, x: 6, y: oy + 1 + k.dy});
  }
  if (lage.zzz) {
    for (let i = 0; i < 2; i++) {
      const ph = (lage.t * 0.35 + i * 0.5) % 1;
      if (ph < 0.06) continue;
      auf.push({form: ZZZ, x: 18 + Math.round(ph * 2), y: Math.round(3 - ph * 3)});
    }
  }
  return auf;
}

/* ---- Posen ------------------------------------------------------- */
/* Dasselbe Vokabular wie bei der Katze. Was es beim Schwein bedeutet:
   `knead` ist Wühlen, `purr` ist zufriedenes Grunzen, `tailplay` ist die
   Jagd nach dem eigenen Ringel. */
const POSEN = {
  sit:        {art: "sitz"},
  roll:       {art: "sitz", augen: "schlitz"},
  belly:      {art: "sitz", augen: "schlitz", schwanz: "tief"},
  purr:       {art: "sitz", augen: "schlitz"},
  knead:      {art: "sitz", augen: "halb", ohren: "angelegt"},
  loaf:       {art: "sitz", augen: "schlitz", gelegt: true, atmung: 2},
  sleep:      {art: "sitz", augen: "zu", ohren: "haengend", gelegt: true, zzz: true, atmung: 3},
  tailplay:   {art: "sitz", augen: "weit", ohren: "gespitzt", wedeln: 0.7, weite: 40},
  pounce:     {art: "luft"},
  hop:        {art: "luft"},
  walk:       {art: "lauf"},
  chase:      {art: "lauf", schnell: 2.2},
  luft:       {art: "luft"},
  duck:       {art: "duck"},
  kante:      {art: "kante"},
  abgang:     {art: "lauf"},
  "peek-l":   {art: "sitz", dreh: -2},
  "peek-r":   {art: "sitz", dreh: 2}
};

export const SCHWEIN = {
  name: "Schwein",
  raster: {breit: 24, hoch: 19, links: 1},
  farben: {D: "--schwein-o", m: "--schwein-s", g: "--schwein-f", K: "--schwein-k",
           r: "--schwein-r", B: "--schwein-b", C: "--schwein-c", c: "--schwein-c2"},
  kopf: {
    form: KOPF, ohren: OHREN, augen: AUGEN, maul: MAUL, wisch: WISCH,
    gesicht: {x0: 1, x1: 8},
    wischAn: [1, 4], augenAn: [1, 4], maulAn: [3, 5]
  },
  sitz: {
    feld: [22, 19], form: SITZ, kopfAn: [7, 0],
    schwanz: {ax: 2, ay: 11, len: 9, curl: 46, thick: 1.15},
    gelegt: SCHWANZ_GELEGT
  },
  lauf: {
    form: RUMPF, kopfAn: [10, 3],
    schwanz: {ax: 2, ay: 10, len: 8, curl: 50, thick: 1.1},
    beine: {x: [3, 6, 10, 13], phase: [0, Math.PI, Math.PI / 2, Math.PI * 1.5],
            von: 16, bis: 19}
  },
  luft: LUFT,
  kante: KANTE,
  /* Ein Ringel steht nie steil: selbst "hoch" zeigt schräg nach hinten. */
  schwanzWinkel: {steil: 120, hoch: 140, schraeg: 160, halb: 180, tief: 205},
  posen: POSEN,
  aufsatz: aufsatz
};

export default SCHWEIN;
