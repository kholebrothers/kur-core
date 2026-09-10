/* =====================================================================
   Attrappen für die Konformitätssuite

   Der Kern besteht aus echten ES-Modulen, also werden sie hier auch echt
   importiert. Was fehlt, ist die Umgebung: ein Fenster, ein Dokument, eine
   Leinwand, eine Uhr. Die stehen hier — klein genug, um sie zu überblicken,
   groß genug, dass Begleiter, Welt und Bild darin laufen.

   Es gibt hier keine Textchirurgie an Quelldateien. Wer eine Quelle
   umschreiben muss, um sie zu prüfen, prüft nicht die Quelle.
   ===================================================================== */

/* ---- Ein Element ------------------------------------------------- */

/** Ein sehr kleiner Selektor: `[data-x]`, `[data-x~="wert"]`, `#id`, `.klasse`,
    und der nackte Elementname. */
function passt(el, sel) {
  let m = /^\[data-([\w-]+)(?:~?=["']?([^"'\]]*)["']?)?\]$/.exec(sel.trim());
  if (m) {
    const k = m[1].replace(/-(\w)/g, (_, c) => c.toUpperCase());
    const wert = el.dataset[k];
    if (wert === undefined) return false;
    if (m[2] === undefined) return true;
    return String(wert).trim().split(/\s+/).indexOf(m[2]) >= 0;
  }
  m = /^#(\S+)$/.exec(sel.trim());
  if (m) return el.id === m[1];
  m = /^\.(\S+)$/.exec(sel.trim());
  if (m) return el.classList.contains(m[1]);
  m = /^([a-zA-Z][\w-]*)$/.exec(sel.trim());
  if (m) return el.tag === m[1].toLowerCase();
  return false;
}

export function element(opt) {
  opt = opt || {};
  const horcher = new Map();
  const el = {
    id: opt.id || "",
    tag: (opt.tag || "div").toLowerCase(),
    hidden: false,
    textContent: "",
    dataset: Object.assign({}, opt.daten),
    style: {setProperty() {}, removeProperty() {}},
    eltern: null,
    kinder: [],
    _rect: opt.rect || {left: 0, top: 0, width: 100, height: 20},
    classList: {
      _: new Set(),
      add(...c) { c.forEach((x) => x && this._.add(x)); },
      remove(...c) { c.forEach((x) => this._.delete(x)); },
      toggle(c, an) { an ? this._.add(c) : this._.delete(c); },
      contains(c) { return this._.has(c); }
    },
    appendChild(k) { k.eltern = el; el.kinder.push(k); return k; },
    replaceChildren(...k) {
      el.kinder = [];
      k.forEach((x) => (x && x._fragment ? x.kinder : [x]).forEach((y) => el.appendChild(y)));
    },
    remove() { if (el.eltern) el.eltern.kinder = el.eltern.kinder.filter((x) => x !== el); },
    getBoundingClientRect() {
      const r = el._rect;
      return {...r, right: r.left + r.width, bottom: r.top + r.height};
    },
    /** Verschieben, so wie ein Block beim Scrollen wandert. */
    schieben(dy) { el._rect = {...el._rect, top: el._rect.top + dy}; },
    closest(sel) {
      let k = el;
      while (k) { if (passt(k, sel)) return k; k = k.eltern; }
      return null;
    },
    matches(sel) { return passt(el, sel); },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      (function tief(k) { k.kinder.forEach((x) => { if (passt(x, sel)) out.push(x); tief(x); }); })(el);
      return out;
    },
    setAttribute(n, v) { if (n === "hidden") el.hidden = !!v; },
    getAttribute() { return null; },
    focus() {},
    addEventListener(typ, fn) {
      if (!horcher.has(typ)) horcher.set(typ, []);
      horcher.get(typ).push(fn);
    },
    removeEventListener(typ, fn) {
      const l = horcher.get(typ);
      if (l) horcher.set(typ, l.filter((x) => x !== fn));
    },
    feuere(typ, ev) { (horcher.get(typ) || []).forEach((fn) => fn(ev || {type: typ})); },
    /* Nur die Leinwand braucht das. */
    width: 0, height: 0,
    getContext: () => opt.ctx || null
  };
  /* Im Browser sind className und classList zwei Sichten auf dieselbe Sache.
     Eine Attrappe, die sie auseinanderlaufen lässt, macht Tests blind für
     alles, was den einen Weg setzt und den anderen liest. */
  Object.defineProperty(el, "className", {
    enumerable: true,
    get() { return [...el.classList._].join(" "); },
    set(v) {
      el.classList._.clear();
      String(v).trim().split(/\s+/).forEach((c) => c && el.classList._.add(c));
    }
  });
  if (opt.klassen) el.className = opt.klassen;
  return el;
}

/** Ein Geländeblock: Rechteck plus `data-katze`-Rollen. */
export function block(left, top, width, height, rollen) {
  return element({daten: {katze: rollen === undefined ? "weg" : rollen},
                  rect: {left, top, width, height}});
}

/* ---- Dokument und Fenster --------------------------------------- */

export function dokument(kinder) {
  const body = element({id: "body"});
  (kinder || []).forEach((k) => body.appendChild(k));
  const doc = {
    hidden: false,
    body,
    documentElement: element({id: "html"}),
    createElement: (tag) => element({tag}),
    createTextNode: (t) => element({tag: "#text", text: t}),
    createDocumentFragment: () => { const f = element({tag: "#fragment"}); f._fragment = true; return f; },
    querySelectorAll(sel) { return body.querySelectorAll(sel); },
    querySelector(sel) { return body.querySelector(sel); },
    addEventListener: body.addEventListener,
    removeEventListener: body.removeEventListener,
    feuere: body.feuere
  };
  return doc;
}

/**
 * Ein Fenster mit stellbarer Uhr. `vor(ms)` schiebt die Zeit weiter und
 * feuert, was fällig ist — echte Nebenläufigkeit braucht hier niemand.
 */
export function fenster(opt) {
  opt = opt || {};
  const auftraege = new Map();
  const horcher = new Map();
  let naechste = 1, jetzt = opt.start || 0;

  const f = {
    innerWidth: opt.breite || 390,
    innerHeight: opt.hoehe || 844,
    scrollY: 0,
    devicePixelRatio: 1,
    jetzt: () => jetzt,
    setTimeout(fn, ms) {
      const id = naechste++;
      auftraege.set(id, {fn, wann: jetzt + (ms || 0)});
      return id;
    },
    clearTimeout(id) { auftraege.delete(id); },
    setInterval(fn, ms) {
      const id = naechste++;
      auftraege.set(id, {fn, wann: jetzt + (ms || 0), takt: ms || 0});
      return id;
    },
    clearInterval(id) { auftraege.delete(id); },
    requestAnimationFrame() { return 0; },
    addEventListener(typ, fn) {
      if (!horcher.has(typ)) horcher.set(typ, []);
      horcher.get(typ).push(fn);
    },
    removeEventListener() {},
    feuere(typ, ev) { (horcher.get(typ) || []).forEach((fn) => fn(ev || {type: typ})); },
    /** Zeit weiterschieben. Fällige Aufträge laufen in ihrer Reihenfolge. */
    vor(ms) {
      jetzt += ms;
      let schutz = 0;
      for (;;) {
        const faellig = [...auftraege.entries()]
          .filter(([, a]) => a.wann <= jetzt)
          .sort((a, b) => a[1].wann - b[1].wann);
        if (!faellig.length || ++schutz > 500) break;
        for (const [id, a] of faellig) {
          if (!auftraege.has(id)) continue;
          if (a.takt) a.wann = jetzt + a.takt; else auftraege.delete(id);
          a.fn();
        }
      }
    },
    /** Scrollen: die Seite wandert, die Blöcke wandern mit. */
    scrollen(dy, bloecke) {
      f.scrollY += dy;
      (bloecke || []).forEach((b) => b.schieben && b.schieben(-dy));
    }
  };
  return f;
}

/** Ein localStorage, das nichts kann außer sich merken. */
export function speicher(anfang) {
  const m = new Map(Object.entries(anfang || {}));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _inhalt: m
  };
}

/* ---- Leinwand ---------------------------------------------------- */

/** Eine Leinwand, die jeden fillRect mitschreibt. */
export function leinwand() {
  const striche = [];
  const ctx = {
    fillStyle: "",
    setTransform() {},
    clearRect() { striche.length = 0; },
    fillRect(x, y, w, h) { striche.push({x, y, w, h, farbe: ctx.fillStyle}); }
  };
  const el = element({ctx});
  el.striche = striche;
  el.style = {};
  return el;
}

/** Ein Bild zeichnen und den Mitschnitt zurückgeben. */
export function malen(B, zustand, t) {
  const c = leinwand();
  B.zeichne(c, Object.assign({pose: "sit", spiel: 0, pixel: 1}, zustand), t || 0);
  return c.striche;
}

/** Wie viele Pixel dieser CSS-Farbe wurden gemalt? */
export function farbzahl(striche, farbe) {
  return striche.filter((s) => s.farbe === farbe).length;
}

/** Ein Fingerabdruck des Bildes, um verschiedene Einzelbilder zu zählen. */
export function abdruck(striche) {
  return striche.map((s) => s.x + "," + s.y + "," + s.farbe).join(";");
}

/**
 * Zwei Maße für Lebendigkeit, beide mit 60 Bildern je Sekunde abgetastet.
 *
 * `bilder` ist das Repertoire: wie viele verschiedene Einzelbilder überhaupt
 * vorkommen. `wechsel` ist das Tempo: wie oft je Sekunde sich das Bild
 * ändert. Die beiden gehen auseinander — wedelt der Schwanz schneller, steigt
 * das Tempo, das Repertoire aber nicht.
 */
export function lebendigkeit(B, zustand, sek) {
  const s = sek || 12, n = Math.round(s * 60);
  let vor = null, wechsel = 0;
  const gesehen = new Set();
  for (let i = 0; i < n; i++) {
    const a = abdruck(malen(B, zustand, (i * s) / n));
    gesehen.add(a);
    if (vor !== null && a !== vor) wechsel++;
    vor = a;
  }
  return {bilder: gesehen.size, wechsel: wechsel / s};
}

/* ---- Welt beobachten --------------------------------------------- */

/** `n` Bilder rechnen und alles sammeln, was die Welt dabei zurückgibt. */
export function laufen(W, n) {
  const bilder = [];
  for (let i = 0; i < (n || 900); i++) {
    const b = W.tick(1 / 60);
    if (b) bilder.push(b);
  }
  return bilder;
}

/** Der größte Versatz zwischen zwei aufeinanderfolgenden Bildern. */
export function groessterVersatz(bilder) {
  let vor = bilder[0], max = 0, wo = null;
  for (const b of bilder) {
    const d = Math.hypot(b.fx - vor.fx, b.fy - vor.fy);
    if (d > max) {
      max = d;
      wo = Math.round(vor.fx) + "/" + Math.round(vor.fy) +
           " auf " + Math.round(b.fx) + "/" + Math.round(b.fy);
    }
    vor = b;
  }
  return {max, wo};
}

/** Math.random fest auf `wert`, während `fn` läuft. */
export function mitZufall(wert, fn) {
  const echt = Math.random;
  Math.random = () => wert;
  try { return fn(); } finally { Math.random = echt; }
}

/* ---- Zeit -------------------------------------------------------- */

/** Ein Zeitstempel an einem Tag, zu einer Uhrzeit — lokal, wie im Kern. */
export function um(tag, hh, mm) {
  const [j, m, t] = tag.split("-").map(Number);
  return new Date(j, m - 1, t, hh || 0, mm || 0).getTime();
}

/* ---- Begleiter --------------------------------------------------- */

/**
 * Ein Tageskontext, wie ihn der Wirt liefert. Voreingestellt: Kurtag 1,
 * nichts erledigt, Vormittag.
 */
export function tagKontext(ueber) {
  return Object.assign({
    tag: 1, st: 0, n: 0, best: 0, name: "Kim", p: "morgen",
    gesternLeer: false, tiefe: 0, v: null, vtext: ""
  }, ueber);
}

/**
 * Eine Welt, die nichts tut, außer mitzuschreiben, was der Begleiter ihr
 * sagt. Die Reihenfolge ist der Kern: abgesetzt wird vor dem Übergeben.
 */
export function protokollWelt() {
  const w = {
    manuellStand: null, gesetzt: null, setzZaehler: 0, gerufen: [], spur: [],
    breite: 72, hoehe: 56,
    messen() {}, streunen() {}, zoomies() {}, anhalten() {}, setSchwung() {},
    schau() {}, blick: () => 0, beschaeftigt: () => false, tick: () => null,
    position: () => ({fx: 0, fy: 0, dir: 1}),
    landschaft: () => ({kanten: [], waende: []}),
    zustand: () => ({}),
    gehZu(el) { w.gerufen.push(el); return true; },
    setzen(fx, fy) { w.gesetzt = [fx, fy]; w.setzZaehler++; w.spur.push("setzen"); },
    manuell(an) { w.manuellStand = !!an; w.spur.push("manuell:" + !!an); }
  };
  return w;
}
