// Aufgaben und Rückfragen aus dem lifetracker-Prototyp, unveränderte IDs.
export const GROUPS = [
    {id:"morgen", title:"Morgens", when:"morgen", habits:[
      {id:"wasser",     name:"Warmes Wasser nach dem Aufstehen", when:"morgen", ziel:2, fenster:3},
      {id:"eier",       name:"Zwei Eier", type:"count", target:2, when:"morgen"},
      {id:"aepfel",     name:"Geköchelte Äpfel mit Zimt", hint:"weckt den Verdauungstrakt", when:"morgen"},
      {id:"meditation", name:"Meditation", when:"morgen"},
      {id:"spaz-m",     name:"Morgens spazieren", when:"morgen"}
    ]},
    {id:"tag", title:"Tagsüber", when:"tag", habits:[
      {id:"walnuesse",  name:"Walnüsse", hint:"eine Handvoll", when:"tag"},
      {id:"sprossen",   name:"Brokkoli-Sprossen", when:"tag"},
      {id:"beeren",     name:"Beeren", when:"tag"},
      {id:"fermentiert",name:"Fermentiertes", hint:"Sauerkraut, Kimchi, Kefir, Joghurt", when:"tag"},
      {id:"schoko",     name:"Dunkle Schokolade", hint:"ein, zwei Stücke", when:"tag"},
      {id:"bewegen",    name:"Etwas Bewegung", when:"tag"},
      {id:"leere",      name:"An nichts denken", type:"count", target:4, hint:"2–3 Minuten, alle 2–3 Stunden", when:"tag"},
      {id:"furz",       name:"Ab und zu furzen", when:"tag"},
      {id:"finanzen",   name:"Finanzberater sprechen & Ziel klarmachen", when:"tag"},
      {id:"verrueckt",  name:"Etwas machen, „das man nicht macht“", hint:"ruhig ein bisschen peinlich", when:"tag"}
    ]},
    {id:"abend", title:"Abends", when:"abend", habits:[
      {id:"spaz-a",     name:"Abends spazieren", when:"abend"},
      {id:"kuscheln",   name:"Kuscheln und umarmen", when:"abend"},
      {id:"liebe",      name:"Liebe rein- und rauslassen", when:"abend"},
      {id:"revue",      name:"Den Tag Revue passieren lassen", when:"abend"},
      {id:"emotionen",  name:"Emotionen verarbeiten", when:"abend"},
      {id:"erinnerung", name:"Positive Erinnerungen erinnern", when:"abend"},
      {id:"lesen",      name:"Lesen", when:"abend"},
      {id:"outlook",    name:"Positiver Outlook", hint:"eine kleine Sache für morgen, auf die du dich freust", when:"abend"},
      {id:"chia",       name:"Chia + Flohsamen + Ballaststoffe", hint:"für morgen früh einlegen", when:"abend"},
      {id:"pause",      name:"10–12 Stunden Verdauungspause", hint:"jetzt nichts mehr essen", when:"abend"}
    ]},
    /* type:"weekly" heisst nur: gehoert nicht zum einzelnen Tag, zaehlt also
       nicht in dailyHabits(). Das Fensterziel selbst haengt an "ziel" +
       "fenster" und kann an jedem Haekchen stehen — auch an einem
       Tagesvorsatz wie dem warmen Wasser oben, das ein Tageshaekchen bleibt
       und trotzdem seinen Takt zeigt. */
    {id:"woche", title:"Immer wieder", habits:[
      {id:"sport",      name:"Sport", type:"weekly", ziel:2, fenster:3, takt:"mond"},
      {id:"hiit",       name:"HIIT-Training", type:"weekly", ziel:2, fenster:9, hint:"kurz und knackig"},
      {id:"kreativ",    name:"Etwas Kreatives, 1+ Stunde", type:"weekly", ziel:2, fenster:9}
    ]}
  ];

export const RUECK = [
    {id:"v-was",   frage:"Was ist dazwischengekommen?",
                   platz:"Ein Termin, keine Zeit, schlicht vergessen …"},
    {id:"v-statt", frage:"Was hast du stattdessen gemacht oder vorgezogen?",
                   platz:"Was hat den Platz bekommen?"},
    {id:"v-wie",   frage:"Wie fühlst du dich damit?",
                   platz:"Ehrlich, nicht richtig."},
    {id:"v-plan",  frage:"Wie möchtest du morgen an die Sache gehen?",
                   platz:"Der nächste Anlauf …"}
  ];
