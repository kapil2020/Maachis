/* box.js: the matchbox you can hold. Printed faces on a CSS 3D box */
(() => {
'use strict';
const M = window.M, { Pen, circ, ell, rect, notch, leaf, star, mix } = M;
const $ = (tag, cls, kids = []) => { const e = document.createElement(tag); if (cls) e.className = cls; kids.forEach(k => e.append(k)); return e; };
M.$ = $;
M.calm = matchMedia('(prefers-reduced-motion: reduce)');
const dpr = () => Math.min(2.5, window.devicePixelRatio || 1);
/* still pictures are drawn by the processor, not the graphics card, which sometimes forgets them */
const paint = (cv, w, h, k, fn) => { const r = dpr() * k; cv.width = Math.round(w * r); cv.height = Math.round(h * r); fn(cv.getContext('2d', { willReadFrequently: true }), cv.width, cv.height); if (cv.settle) cv.settle(); };
/* once drawn, show the picture as a plain image. A newer drawing always wins */
const settle = cv => { let turn = 0, url = '', img = null; cv.settle = () => { const me = ++turn; cv.toBlob(b => { if (!b || me !== turn) return; const next = new Image(), u = URL.createObjectURL(b); next.alt = ''; next.draggable = false; next.onload = () => { if (me !== turn) return URL.revokeObjectURL(u); (img || cv).replaceWith(next); if (url) URL.revokeObjectURL(url); img = next; url = u; }; next.src = u; }); }; };
M.paint = paint;

/* one match: 56 by 400, head at the top */
M.drawMatch = (ctx, W, H, wayId, { ink = 'red', burnt = 0, blank = 0 } = {}) => {
  const x = ctx, p = new Pen(x, M.way(wayId)); x.save(); x.setTransform(W / 56, 0, 0, H / 400, 0, 0);
  x.globalAlpha = .26; p.fill(rect(25, blank ? 22 : 30, 17, 366, 3), 'key'); if (!blank) p.fill(ell(33, 40, 16, 24), 'key'); x.globalAlpha = 1;
  const s = rect(18, 22, 17, 368, 3); p.fill(s, '#EDC690'); p.clip(s, () => { p.fill(rect(29, 0, 8, 400), '#CF9B5E').line('M23,40V388M26,120V300', '#DDB078', 1.6); if (burnt) { p.fill('M10,0H46V150L40,132L34,156L28,128L22,150L16,130L10,146Z', '#2B1A1E').fill('M10,146L16,130L22,150L28,128L34,156L40,132L46,150V168L38,150L32,172L26,146L20,168L10,160Z', '#7A4A33'); } }); p.line(s, 'key', 3.4);
  if (!blank) { const h = 'M26.5,8C38,8 44,22 43,36C42,52 35,60 26.5,60C18,60 11,52 10,36C9,22 15,8 26.5,8Z'; p.fill(h, burnt ? '#2B1A1E' : ink); if (!burnt) p.dots(h, 'key', 22, 30, 46, 56, { gap: 5, r1: 1.9 }); p.line(h, 'key', 3.6).fill(leaf(17, 38, 21, 18, 2.6, 1), burnt ? '#5a4348' : 'paper'); }
  x.restore();
};
M.HEADS = ['rani', 'orange', 'teal'];

M.Box = class {
  constructor(host, { still = false } = {}) {
    const c = () => { const v = $('canvas'); if (still) settle(v); return v; }; this.host = host; this.d = {}; this.k = 1;
    this.front = c(); this.right = c(); this.left = c(); this.floor = c(); this.band = [c(), c()];
    this.mc = [c(), c(), c()]; this.m = this.mc.map((v, i) => $('div', 'bx-m m' + i, [v]));
    this.rc = c(); this.rocket = $('div', 'bx-m m3', [this.rc]);
    this.backSlot = $('div', 'f back'); this.backCv = c(); this.backSlot.append(this.backCv);
    this.tray = $('div', 'bx-tray', [$('div', 't-floor', [this.floor]), $('i', 't-w t-l'), $('i', 't-w t-r'), $('i', 't-w t-t'), $('i', 't-w t-b'), ...this.m, this.rocket]);
    this.seal = $('div', 'bx-seal', [$('div', 'half h0', [this.band[0]]), $('div', 'half h1', [this.band[1]])]);
    this.sleeve = $('div', 'bx-sleeve', [$('i', 'f in'), this.backSlot, this.side = $('div', 'f right', [this.right]), $('div', 'f left', [this.left]), $('div', 'f front', [this.front]), this.seal]);
    this.tilt = $('div', 'bx-tilt', [this.tray, this.sleeve]); this.posed = $('div', 'bx-pose', [this.tilt]);
    this.cast = $('i', 'bx-cast'); this.el = $('div', 'bx', [this.cast, this.posed]); this.el.setAttribute('role', 'img'); host.append(this.el);
    this.t = [0, 0]; this.g = [0, 0]; this.raf = 0;
  }
  /* redraw only what changed */
  set(d, force) {
    const was = this.d; this.d = { ...d }; const way = M.way(d.way), k = this.k;
    paint(this.front, 300, 420, k, (x, w, h) => M.drawLabel(x, w, h, d));
    if (force || was.way !== d.way) {
      for (const s of [this.right, this.left]) paint(s, 76, 420, k, (x, w, h) => M.drawStriker(x, w, h, d.way));
      paint(this.floor, 292, 412, 1, (x, w, h) => { const p = new Pen(x, way); x.setTransform(w / 292, 0, 0, h / 412, 0, 0); p.fill(rect(0, 0, 292, 412), mix(way.c, '#ffffff', .62)); for (let i = 0; i < 15; i++) for (let j = 0; j < 21; j++) if ((i + j) % 2) p.fill(star(i * 21 + 1, j * 21 - 4, 5, 4, .3), 'c'); const g = x.createLinearGradient(0, 0, 60, 0); g.addColorStop(0, 'rgba(20,0,40,.34)'); g.addColorStop(1, 'rgba(20,0,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 292, 412); });
      this.el.style.setProperty('--tw', way.b); this.el.style.setProperty('--key', way.key); this.el.style.setProperty('--pp', way.paper);
    }
    this.heads(d.heads || this.hd || [1, 1, 1], d.way !== was.way || force);
    this.el.setAttribute('aria-label', `A matchbox label. ${d.name || ''}. ${d.known || ''}. Made by ${d.from || ''}.`);
    if (force || was.year !== d.year || was.way !== d.way) paint(this.rc, 92, 372, 1, (x, w, h) => { const p = new Pen(x, way); x.setTransform(w / 92, 0, 0, h / 372, 0, 0); x.translate(46, 262); x.scale(1.42, 1.42); x.globalAlpha = .22; x.save(); x.translate(6, 6); p.fill(M.sym([0, -176], [18, -160, 26, -136, 26, -118], [26, -6], [0, -6]), 'key'); x.restore(); x.globalAlpha = 1; M.drawRocket(p, d.year); });
  }
  /* 1 dipped, 0 bare, -1 burnt */
  heads(h, force) { const same = this.hd && !force; h.forEach((v, i) => { if (same && this.hd[i] === v) return; paint(this.mc[i], 52, 372, 1, (x, w, hh) => M.drawMatch(x, w, hh, this.d.way, { ink: M.HEADS[i], burnt: v < 0, blank: v === 0 })); }); this.hd = [...h]; }
  words(text) { const way = this.d.way; this.band.forEach(b => paint(b, 316, 58, 1.2, (x, w, h) => M.drawBand(x, w, h, way, text))); }
  size(s, k) { this.el.style.setProperty('--s', s); const q = Math.max(.6, Math.min(1.5, k || s)); if (Math.abs(q - this.k) > .12) { this.k = q; if (this.d.way) this.set(this.d, true); } }
  pose(name) { this.el.dataset.pose = name; this.name = name; }
  open(v) { this.el.style.setProperty('--open', v); this.isOpen = v; }
  sealed(v) { this.seal.classList.toggle('on', !!v); this.seal.classList.remove('torn'); }
  tear() { this.seal.classList.add('torn'); setTimeout(() => this.seal.classList.remove('on', 'torn'), 900); }
  /* lean toward the pointer */
  follow(el, amt = 1) {
    const go = () => { this.raf = 0; let more = false; for (const i of [0, 1]) { const e = this.g[i] - this.t[i]; this.t[i] += e * .12; if (Math.abs(e) > .02) more = true; } this.tilt.style.transform = `rotateX(${this.t[0].toFixed(2)}deg) rotateY(${this.t[1].toFixed(2)}deg)`; this.cast.style.setProperty('--cx', (-this.t[1] * .7).toFixed(1) + 'px'); if (more) this.raf = requestAnimationFrame(go); };
    const aim = (a, b) => { this.g = [a * amt, b * amt]; if (!this.raf) this.raf = requestAnimationFrame(go); };
    el.addEventListener('pointermove', e => { if (M.calm.matches || this.still) return; const r = el.getBoundingClientRect(); aim(-((e.clientY - r.top) / r.height - .5) * 22, ((e.clientX - r.left) / r.width - .5) * 34); });
    el.addEventListener('pointerleave', () => aim(0, 0)); this.level = () => aim(0, 0); this.aim = aim;
  }
  shake() { if (M.calm.matches) return; this.posed.animate([0, -5, 6, -6, 5, -3, 2, 0].map(a => ({ rotate: a + 'deg', translate: a * 1.4 + 'px 0' })), { duration: 460, easing: 'ease-out' }); }
  spin(mid) { if (M.calm.matches) { mid && mid(); return; } const a = this.el.animate([{ transform: 'scale(var(--s)) rotateY(0)' }, { transform: 'scale(var(--s)) rotateY(90deg)', offset: .5, easing: 'steps(1)' }, { transform: 'scale(var(--s)) rotateY(-90deg)', offset: .5001 }, { transform: 'scale(var(--s)) rotateY(0)' }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' }); if (mid) setTimeout(mid, 310); return a; }
};
})();
