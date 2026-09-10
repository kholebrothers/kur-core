/* =====================================================================
   Konfetti

   Eine Leinwand über der ganzen Seite. Teilchen mit Schwerkraft, Drall und
   Lebensdauer; wenn keines mehr fliegt, hört auch die Schleife auf.

   Das ist Mechanik — welche Stöße wann kommen, entscheidet das Repertoire
   der App (siehe effekte.js). Die Farben kommen vom Wirt, als Funktion,
   damit ein Nachtmodus sie umfärben kann, ohne dass hier jemand davon weiß.

       const k = erzeugeKonfetti({leinwand, fenster, farben});
       k.burst(x, y, {count, power, spread: "all", form: "stern", ...});
       k.burstAt(element, opts);
       k.rain();
       k.zing(element, n);      // der n-te Haken des Tages

   Herkunft: burst(), tick(), rain(), burstAt(), zing(), stern(), herz() in
   lifetracker/public/app.js.
   ===================================================================== */

function herz(c, r) {
  const s = r / 9;
  c.beginPath();
  c.moveTo(0, 3.2 * s);
  c.bezierCurveTo(-5 * s, -1.4 * s, -3 * s, -5.2 * s, 0, -2.1 * s);
  c.bezierCurveTo(3 * s, -5.2 * s, 5 * s, -1.4 * s, 0, 3.2 * s);
  c.closePath(); c.fill();
}

function stern(c, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.42 : r;
    const w = Math.PI / 5 * i - Math.PI / 2;
    c[i ? "lineTo" : "moveTo"](Math.cos(w) * rad, Math.sin(w) * rad);
  }
  c.closePath(); c.fill();
}

/**
 * @param {object} o
 * @param {object} o.leinwand   Das <canvas>, über der Seite.
 * @param {object} [o.fenster]
 * @param {function} o.farben  () → Liste von Farben. Wirtsfunktion — die
 *                              Palette ist Belegung, der Kern hat keine.
 */
export function erzeugeKonfetti(o) {
  const fenster = o.fenster || globalThis;
  const leinwand = o.leinwand;
  if (typeof o.farben !== "function") throw new Error("erzeugeKonfetti: farben fehlt");
  const farben = o.farben;
  const ctx = leinwand.getContext("2d");
  const teile = [];
  let laeuft = false, zuletzt = null;

  function groesse() {
    const dpr = Math.min(fenster.devicePixelRatio || 1, 2);
    leinwand.width = fenster.innerWidth * dpr;
    leinwand.height = fenster.innerHeight * dpr;
    leinwand.style.width = fenster.innerWidth + "px";
    leinwand.style.height = fenster.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  groesse();
  fenster.addEventListener("resize", groesse);

  function burst(x, y, opts) {
    opts = opts || {};
    const count = opts.count || 18;
    const power = opts.power || 7;
    const colors = opts.colors || farben();
    const sc = opts.scale || 1;
    zuletzt = {x, y};
    for (let i = 0; i < count; i++) {
      const a = opts.spread === "all"
        ? Math.random() * Math.PI * 2
        : -Math.PI / 2 + (Math.random() - 0.5) * 2.0;
      const v = power * (0.55 + Math.random() * 0.75);
      teile.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        form: opts.form || "eck",
        drift: opts.drift ? (Math.random() - 0.5) * opts.drift : 0,
        g: opts.g === undefined ? 0.24 + Math.random() * 0.12 : opts.g,
        w: (4 + Math.random() * 5) * sc, h: (3 + Math.random() * 5) * sc,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        life: 1, fade: (0.012 + Math.random() * 0.012) / (opts.life || 1),
        c: colors[(Math.random() * colors.length) | 0]
      });
    }
    if (!laeuft) { laeuft = true; fenster.requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, fenster.innerWidth, fenster.innerHeight);
    for (let i = teile.length - 1; i >= 0; i--) {
      const p = teile[i];
      p.vy += p.g; p.vx *= 0.995;
      p.x += p.vx; p.y += p.vy;
      p.rot += p.vr; p.life -= p.fade;
      if (p.life <= 0 || p.y > fenster.innerHeight + 40) { teile.splice(i, 1); continue; }
      if (p.drift) p.x += Math.sin(p.life * 9) * p.drift;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      if (p.form === "stern") stern(ctx, p.w);
      else if (p.form === "herz") herz(ctx, p.w);
      else if (p.form === "rund") { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (teile.length) fenster.requestAnimationFrame(tick);
    else { ctx.clearRect(0, 0, fenster.innerWidth, fenster.innerHeight); laeuft = false; }
  }

  function burstAt(el, opts) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, opts);
  }

  /* Fünf Stöße kurz nacheinander, übers obere Drittel verteilt. */
  function rain() {
    for (let k = 0; k < 5; k++) {
      fenster.setTimeout(() => {
        burst(fenster.innerWidth * (0.15 + 0.7 * Math.random()), fenster.innerHeight * 0.28,
          {count: 26, power: 11, spread: "all"});
      }, k * 130);
    }
  }

  /* Der erste Haken am Tag ist ein Pieks, der zwölfte ein Fest. `n` ist, wie
     viele Sachen heute schon stehen; `extra` legt etwas obendrauf (erstes
     Mal, Rückkehr). Gibt die Stärke 0..1 zurück — damit vibriert der Wirt. */
  function zing(el, n, extra) {
    const k = Math.min(1, Math.max(0, (n - 1 + (extra || 0)) / 11));
    burstAt(el, {
      count: Math.round(7 + k * 30),
      power: 4.5 + k * 8,
      scale: 1 + k * 0.9,
      life: 1 + k * 0.8,
      spread: k > 0.5 ? "all" : null
    });
    /* Ab der Hälfte kommt Nachschlag von den Seiten dazu. */
    const nachschlag = Math.floor(k * 3);
    for (let j = 0; j < nachschlag; j++) {
      fenster.setTimeout(() => {
        const r = el.getBoundingClientRect();
        burst(r.left + r.width * (j % 2 ? 0.1 : 0.9), r.top + r.height / 2,
          {count: 8 + Math.round(k * 14), power: 6 + k * 7, scale: 1 + k * 0.6, spread: "all"});
      }, 90 + j * 110);
    }
    return k;
  }

  return {
    burst, burstAt, rain, zing, groesse,
    teilchen: () => teile.length,
    ursprung: () => zuletzt
  };
}

export default erzeugeKonfetti;
