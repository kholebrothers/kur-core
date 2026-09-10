/* =====================================================================
   Das Repertoire der Vier-Wochen-Kur — mitgelieferte Voreinstellung.

   Elf Effekte, gestaffelt über den Bogen der vier Wochen: so ist auch in
   Woche drei noch etwas dabei, das man vorher nie gesehen hat. Welcher
   wann kommt, entscheidet fest/effekte.js; hier steht, was sie tun.

   Das Repertoire war einmal ganz Sache der App. Es liegt jetzt als Modul im
   Kern, so wie die Katze das ausführbare Vorbild für den Begleiter ist:
   eine App kann es übernehmen, einzelne Effekte herausfiltern, eigene
   dazulegen — oder ein ganz eigenes mitbringen. Die Schwellen (`ab`) sind
   Kurtage; eine App ohne diesen Bogen setzt eigene.

   ## Was hineingereicht wird

       konfetti    fest/konfetti.js — burst, burstAt, rain.
       css(name)   Farbe einer CSS-Variable des Wirts.
       begleiter   Für den einen Effekt, der ihn vorbeischickt (komm).
       punkte()    Die vollen Punkte der Kette, für den Kettenlauf.
       melden      (text, ms) — für die Stille.
       dokument, fenster

   Fehlt ein Werkzeug, bleibt der betreffende Effekt still.
   Klassen: fx-welle, fx-pling, fx-glimm — bedient von fest/fest.css.

   Herkunft: EFFEKTE in lifetracker/public/app.js.
   ===================================================================== */

export function repertoireDerKur(w) {
  const dok = w.dokument || globalThis.document;
  const fenster = w.fenster || globalThis;
  const k = w.konfetti;
  const css = w.css || (() => undefined);
  const nach = (ms, fn) => fenster.setTimeout(fn, ms);
  const mitte = (el) => {
    const r = el.getBoundingClientRect();
    return {x: r.left + r.width / 2, y: r.top + r.height / 2, r};
  };

  return [
    /* Ein Ring breitet sich vom Haken aus. Auch nachts — er ist leise. */
    {id: "welle", ab: 1, nachts: true, tu(el) {
      const m = mitte(el);
      const ring = dok.createElement("div");
      ring.className = "fx-welle";
      ring.style.left = m.x + "px";
      ring.style.top = m.y + "px";
      dok.body.appendChild(ring);
      nach(900, () => ring.remove());
    }},
    /* Konfetti von oben, ab drei Tagen am Stück. */
    {id: "regen", ab: 3, lauf: 3, tu() { k.rain(); }},
    /* Die Kette pliegt, Punkt für Punkt. */
    {id: "kette", ab: 5, tu() {
      const punkte = w.punkte ? [...w.punkte()] : [];
      punkte.forEach((p, i) => {
        nach(i * 90, () => p.classList.add("fx-pling"));
        nach(i * 90 + 600, () => p.classList.remove("fx-pling"));
      });
    }},
    {id: "sterne", ab: 8, tu(el) {
      k.burstAt(el, {count: 20, power: 8, form: "stern", scale: 1.5, life: 1.5,
        colors: [css("--yolk"), "#F2D07A", css("--flame")], spread: "all"});
    }},
    /* Der Begleiter kommt vorbei und setzt sich kurz dazu. */
    {id: "katze", ab: 10, tu(el) { if (w.begleiter && w.begleiter.komm) w.begleiter.komm(el); }},
    /* Glühwürmchen, die von oben hereinschweben. */
    {id: "funken", ab: 12, tu() {
      for (let i = 0; i < 3; i++) nach(i * 260, () => {
        k.burst(fenster.innerWidth * Math.random(), -10,
          {count: 14, power: 1.5, g: 0.05, drift: 1.4, form: "rund", scale: 0.7, life: 3,
           colors: [css("--yolk"), "#F4E2B0"], spread: "all"});
      });
    }},
    {id: "feuerwerk", ab: 14, lauf: 7, tu(el) {
      const {r} = mitte(el);
      [0, 220, 440].forEach((ms, i) => nach(ms, () => {
        k.burst(r.left + r.width * (0.2 + 0.3 * i), r.top - i * 30,
          {count: 22, power: 10, spread: "all", scale: 1.2, life: 1.4});
      }));
    }},
    {id: "spirale", ab: 18, tu(el) {
      const {x, y} = mitte(el);
      for (let i = 0; i < 26; i++) nach(i * 22, () => {
        const wi = i / 26 * Math.PI * 4;
        k.burst(x + Math.cos(wi) * i * 2.2, y + Math.sin(wi) * i * 2.2,
          {count: 1, power: 2, form: "rund", scale: 1.1, life: 1.6, spread: "all"});
      });
    }},
    {id: "herzen", ab: 21, tu(el) {
      k.burstAt(el, {count: 16, power: 5, form: "rund", scale: 1.3, life: 2, spread: "all",
        colors: [css("--berry"), "#E8A0B8"]});
    }},
    /* Nachts wird nicht gefeiert. Die Stelle glimmt kurz auf. */
    {id: "nachtlicht", ab: 1, nur: "nacht", tu(el) {
      el.classList.add("fx-glimm");
      nach(1600, () => el.classList.remove("fx-glimm"));
    }},
    /* Absicht: gar nichts. Manchmal ist das die schönste Antwort. */
    {id: "stille", ab: 6, nachts: true, tu() { if (w.melden) w.melden("…", 900); }}
  ];
}

export default repertoireDerKur;
