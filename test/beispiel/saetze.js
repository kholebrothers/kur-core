/* =====================================================================
   BEISPIELBELEGUNG — kein Kerninhalt.

   Was die Katze der Vier-Wochen-Kur sagen kann. Diese Sätze sind Belegung
   einer einzigen App und gehören ausdrücklich **nicht** in den Kern: sie
   nennen ihn beim Namen („Zweite Woche", „Offiziell vorbei"), sie hängen
   am 28-tägigen Bogen genau eines Programms, und sie sind auf Deutsch.
   Der Kern kennt nur die Mechanik dahinter — welcher Topf wann gezogen
   wird, was oft gehört wurde, und wie ein Platzhalter gefüllt wird.

   Sie stehen hier, weil die Konformitätssuite Text braucht, an dem sie
   diese Mechanik prüfen kann. Eine App reicht ihre eigenen Sätze bei der
   Konstruktion hinein.

   Jede Zeile hat ein `ab`: den Kurtag, ab dem sie überhaupt auftauchen
   darf. So lernt der Begleiter über die vier Wochen dazu, statt am ersten
   Tag schon alles gesagt zu haben. Was oft gehört wurde, kommt seltener.

   `wenn` bekommt den Tageskontext und entscheidet, ob der Satz passt.

   Platzhalter: {v} Vorschlag, {st} Tage am Stück, {tag} Kurtag,
   {name} Name, {best} bester Lauf. Der Kern füllt jedes {wort} aus dem
   Tageskontext — welche es gibt, bestimmt die App, nicht er.

   Herkunft: lifetracker/public/app.js, Zeilen 1300–1452, Stand 09.09.2026.
   ===================================================================== */

export const SAETZE = {
  /* Der Tag hat noch nichts. Einladen, nie mahnen. */
  leer: [
    {ab:1,  t:"Guten Morgen. Eine Kleinigkeit, und der Tag zählt schon.{v}", wenn:function(c){ return c.p === "morgen"; }},
    {ab:1,  t:"Der Tag ist noch ganz leer. Das Schöne daran: eine Sache reicht.{v}"},
    {ab:1,  t:"Mittendrin. Eine Kleinigkeit reicht für heute.{v}", wenn:function(c){ return c.p === "tag"; }},
    {ab:1,  t:"Der Abend ist ein guter Zeitpunkt für was Kleines.{v}", wenn:function(c){ return c.p === "abend"; }},
    {ab:2,  t:"Gestern hat gezählt. Heute reicht wieder eine Kleinigkeit.{v}", wenn:function(c){ return c.st === 1 && !c.gesternLeer; }},
    {ab:2,  t:"Gestern war nichts. Einmal auslassen ist nichts — zweimal wär schade.{v}", wenn:function(c){ return c.gesternLeer; }},
    {ab:5,  t:"Ein freier Tag gehört dazu. Heute wieder eine Kleinigkeit, dann läuft's weiter.{v}", wenn:function(c){ return c.gesternLeer; }},
    {ab:9,  t:"Die Kette hat ein Loch. Das ist normal — sie reißt erst, wenn zwei nebeneinander liegen.{v}", wenn:function(c){ return c.gesternLeer; }},
    {ab:3,  t:"{st} Tage am Stück. Eine Kleinigkeit hält die Kette.{v}", wenn:function(c){ return c.st >= 2; }},
    {ab:4,  t:"Ich hab mich schon hingesetzt. Fang du an, ich guck zu.{v}"},
    {ab:5,  t:"Wir müssen heute nichts reißen. Nur da sein.{v}"},
    {ab:6,  t:"Kleine Sachen, viele Tage. So war der Deal.{v}"},
    {ab:8,  t:"Zweite Woche. Ich kenn dich langsam.{v}"},
    {ab:8,  t:"Du hast das jetzt {tag} Tage lang gemacht. Heute wieder nur eine Sache.{v}"},
    {ab:10, t:"Manche Tage sind zäh. Für die gibt es die kleinen Sachen.{v}"},
    {ab:12, t:"Ich mach mir keine Sorgen. Du kommst immer wieder.{v}"},
    {ab:15, t:"Dritte Woche. Wir sind ein eingespieltes Team.{v}"},
    {ab:15, t:"Weißt du noch, Tag eins? Da hast du unterschrieben. Nicht perfekt, aber täglich.{v}"},
    {ab:18, t:"Dein bester Lauf waren {best} Tage. Heute ist wieder so einer möglich.{v}", wenn:function(c){ return c.best >= 3; }},
    {ab:22, t:"Letzte Woche. Nichts wird jetzt anders — eine Kleinigkeit reicht immer noch.{v}"},
    {ab:26, t:"Es sind nur noch ein paar Tage. Ich bleib trotzdem sitzen.{v}"},
    {ab:29, t:"Die vier Wochen sind rum. Ich bin noch da, falls du magst.{v}"}
  ],

  /* Der Tag ist gesichert. Ab hier ist alles freiwillig. */
  satt: [
    {ab:1,  t:"Der Tag zählt schon. Alles weitere ist Zugabe."},
    {ab:1,  t:"Heute steht was. Der Rest ist geschenkt."},
    {ab:1,  t:"Du warst da. Mehr war nie der Deal."},
    {ab:2,  t:"Nicht perfekt. Aber täglich. Läuft."},
    {ab:3,  t:"{st} Tage am Stück. Ich zähl die mit.", wenn:function(c){ return c.st >= 3; }},
    {ab:4,  t:"Ich hab nichts gemacht heute. Du schon. Passt so."},
    {ab:5,  t:"Wenn du magst, noch was.{v} Ganz ohne Druck.", wenn:function(c){ return !!c.v; }},
    {ab:7,  t:"Eine Woche. Und keine davon musste groß sein."},
    {ab:9,  t:"Ich mag, wie du das machst. Leise."},
    {ab:11, t:"Zwischenstand: {tag} Tage dabei. Kein einziger davon war Pflicht."},
    {ab:14, t:"Zwei Wochen. Wir könnten langsam Möbel zusammen kaufen."},
    {ab:16, t:"Du bist heute schon da gewesen. Ich leg mich wieder hin."},
    {ab:19, t:"So sieht das aus, wenn was zur Gewohnheit wird. Unspektakulär."},
    {ab:21, t:"Drei Wochen. Ich hätte das ehrlich gesagt nicht gewettet. (Doch, hätte ich.)"},
    {ab:24, t:"Kurz vor Schluss. Und immer noch dieselbe Regel: eine reicht."},
    {ab:28, t:"Tag {tag}. Das war die Kur. Du warst da, immer wieder."},
    {ab:29, t:"Offiziell vorbei. Inoffiziell mach ich weiter, wenn du willst."}
  ],

  /* Erster Haken des Tages. */
  erst: [
    {ab:1,  t:"Das war's schon. Der Tag zählt."},
    {ab:1,  t:"Fertig. Mehr war nie nötig."},
    {ab:3,  t:"Das war's schon. {st} Tage am Stück.", wenn:function(c){ return c.st >= 2; }},
    {ab:5,  t:"Kette gehalten. Ich hab's gesehen."},
    {ab:7,  t:"Eine Woche voll. Und es hat jedes Mal so wenig gebraucht."},
    {ab:9,  t:"Zack. Tag gesichert."},
    {ab:12, t:"Du machst das inzwischen fast nebenbei."},
    {ab:15, t:"{st} Tage. Ich fang an, das für normal zu halten.", wenn:function(c){ return c.st >= 7; }},
    {ab:20, t:"Immer noch da. Das ist das ganze Kunststück."},
    {ab:26, t:"Fast durch. Und heute wieder nur eine Kleinigkeit gebraucht."}
  ],

  /* Jeder weitere Haken. */
  mehr: [
    {ab:1,  t:"Zugabe."},
    {ab:1,  t:"Schau an."},
    {ab:2,  t:"Freiwillig ist das Schönste."},
    {ab:4,  t:"Nur zu, wenn du magst."},
    {ab:6,  t:"Heute hast du Lust, was?"},
    {ab:9,  t:"Ich mach mit. Also gedanklich."},
    {ab:13, t:"Du brauchst mich hier gar nicht mehr."},
    {ab:17, t:"Weiter so — aber wirklich nur, wenn's leicht geht."},
    {ab:23, t:"Der Endspurt sieht entspannt aus von hier."}
  ],

  /* Zum ersten Mal überhaupt gemacht. */
  neu: [
    {ab:1,  t:"Das war neu! Ich hab zugeschaut."},
    {ab:2,  t:"Noch nie dagewesen. Notiert."},
    {ab:6,  t:"Nach {tag} Tagen noch was Neues. Respekt."},
    {ab:12, t:"Ich dachte, ich kenne dein Repertoire."},
    {ab:20, t:"Premiere in Woche vier. Frech."}
  ],

  /* Nach langer Pause wieder aufgetaucht. */
  zurueck: [
    {ab:1,  t:"Die hattest du verlegt."},
    {ab:1,  t:"Wieder aufgetaucht!"},
    {ab:4,  t:"Ich dachte schon, die wär ausgezogen."},
    {ab:9,  t:"Hallo, alte Bekannte."},
    {ab:16, t:"Kommt alles wieder, wenn man wartet."}
  ],

  /* Streicheln: schnurren, rollen, jagen, wegflitzen. */
  schnurr: [
    {ab:1,  t:"Oh. Hallo."},
    {ab:1,  t:"Weiter. Nicht aufhören."},
    {ab:3,  t:"Genau da, ja."},
    {ab:7,  t:"Das ist jetzt unser Ding, oder?"},
    {ab:14, t:"Zwei Wochen Streicheleinheiten. Ich führ Buch."},
    {ab:21, t:"Du kannst gut kraulen. Musste mal gesagt werden."}
  ],
  roll: [
    {ab:1,  t:"Bauch. Aber nur kurz."},
    {ab:1,  t:"Ich rolle jetzt."},
    {ab:5,  t:"Das war knapp."},
    {ab:11, t:"Kein Bauch heute. Doch, Bauch."},
    {ab:18, t:"Ich mach das nur bei dir."}
  ],
  jagd: [
    {ab:1,  t:"Da war was!"},
    {ab:1,  t:"Mein Schwanz. Schon wieder."},
    {ab:4,  t:"Verfolgungsjagd."},
    {ab:10, t:"Diesmal krieg ich ihn."},
    {ab:17, t:"Wir sind beide dran an unseren Sachen."}
  ],
  weg: [
    {ab:1,  t:"Zu viel Nähe!"},
    {ab:1,  t:"Fang mich doch."},
    {ab:3,  t:"Hihi."},
    {ab:8,  t:"Ich bin gleich wieder da. Wie immer."},
    {ab:15, t:"Das ist ein Spiel. Du weißt das inzwischen."}
  ],

  /* Mitten in der Nacht. Nie mahnend, immer fragend. */
  nacht: [
    {ab:1,  t:"Es ist spät. Willst du wirklich noch was — oder eigentlich ins Bett?"},
    {ab:1,  t:"Ich schlaf schon halb. Du dürftest auch."},
    {ab:1,  t:"Was hält dich gerade wach?"},
    {ab:2,  t:"Morgen ist auch noch ein Tag. Der zählt dann wieder von vorn."},
    {ab:3,  t:"Bist du gerade gut zu dir? Ehrliche Frage."},
    {ab:4,  t:"Wenn dich was umtreibt: schreib's in den Satz zum Tag. Dann liegt es da und nicht in dir."},
    {ab:5,  t:"Der Tag ist gelaufen, so oder so. Schlaf ist auch eine Kleinigkeit für dich."},
    {ab:7,  t:"Wir zwei um diese Zeit. Wieder mal.", wenn:function(c){ return c.tiefe > 0.4; }},
    {ab:8,  t:"Noch wach wegen was Schönem oder wegen was Schwerem?"},
    {ab:10, t:"Ich frag nicht mehr, ob du müde bist. Ich frag, ob du gut zu dir bist."},
    {ab:12, t:"Es ist wirklich spät. Bett wäre jetzt die freundlichste Sache.", wenn:function(c){ return c.tiefe > 0.5; }},
    {ab:14, t:"Zwei Wochen kenn ich dich jetzt. Du wirst nachts nachdenklich, oder?"},
    {ab:16, t:"Was auch immer da noch offen ist — morgen sieht es kleiner aus."},
    {ab:19, t:"Leg dich hin. Ich pass auf die Kette auf."},
    {ab:22, t:"Kurz vor Ende der Kur, und du bist um diese Zeit noch wach. Alles okay bei dir?"}
  ],

  /* Wieder da nach dem Verstecken. */
  versteck: [
    {ab:1,  t:"Da bin ich wieder."},
    {ab:1,  t:"Hab nur kurz was erledigt."},
    {ab:2,  t:"Du hast mich gesucht, oder?"},
    {ab:6,  t:"Ich war die ganze Zeit hier. Ungefähr."},
    {ab:13, t:"Neues Versteck. Gutes Versteck."},
    {ab:20, t:"Irgendwann findest du alle."}
  ]
};

export default SAETZE;
