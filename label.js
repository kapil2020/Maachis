/* label.js: sets a whole matchbox label, plus the striker, the tray and the seal */
(() => {
'use strict';
const M = window.M, { Pen, circ, ell, rect, notch, leaf, sym, scallop, star, poly, rng } = M;
const { PI, sin, cos, min, max, round, sqrt, abs } = Math, TAU = PI * 2;

/* ---------- lettering ---------- */
const DEVA = /[\u0900-\u097F]/, LATIN = /^[\u0020-\u024F\u2010-\u2027\u20A0-\u20BF]*$/;
const BIG = 'Shrikhand,"Modak","Anek Latin",serif', POSTER = 'Rakkas,"Rozha One","Anek Latin",serif', CAPS = '"Anek Latin","Anek Devanagari",sans-serif';
Object.assign(M, { DEVA, LATIN, BIG, POSTER, CAPS });
M.setFont = (x, size, fam, weight = 400, stretch = '') => { x.font = `${weight} ${stretch} ${size}px ${fam}`; };
M.fit = (x, text, fam, weight, stretch, maxW, big, small = 8) => { M.setFont(x, 100, fam, weight, stretch); const w = x.measureText(text).width || 1; return max(small, min(big, 100 * maxW / w)); };

/* text along the top of a circle, kerning kept */
const arc = (x, str, cx, cy, r, paint) => {
  const total = x.measureText(str).width, ch = [...str]; let run = '', prev = 0;
  for (const c of ch) { run += c; const w = x.measureText(run).width, a = ((prev + w) / 2 - total / 2) / r; x.save(); x.translate(cx + sin(a) * r, cy - cos(a) * r); x.rotate(a); paint(c, -(w - prev) / 2); x.restore(); prev = w; }
};
M.arcText = arc;
/* fat sign-painter lettering: block shadow, paper edge, ink */
M.signText = (p, str, cx, y, size, { fam = BIG, weight = 400, stretch = '', ink = 'a', edge = 'paper', shade = 'key', depth = size * .085, r = 0, stroke = size * .13, gloss = true } = {}) => {
  const x = p.x; x.save(); M.setFont(x, size, fam, weight, stretch); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.miterLimit = 2;
  const bend = r && LATIN.test(str), run = fn => { if (bend) arc(x, str, cx, y + r, r, fn); else { const w = x.measureText(str).width; x.save(); x.translate(cx, y); fn(str, -w / 2); x.restore(); } };
  const n = Math.ceil(depth / 1.6);
  x.fillStyle = x.strokeStyle = p.c(shade); x.lineWidth = stroke + size * .05;
  for (let i = n; i >= 0; i--) { x.save(); x.translate(i / n * depth, i / n * depth); run((c, dx) => { x.strokeText(c, dx, 0); if (i === n) x.fillText(c, dx, 0); }); x.restore(); }
  if (edge) { x.strokeStyle = p.c(edge); x.lineWidth = stroke; run((c, dx) => x.strokeText(c, dx, 0)); }
  x.save(); p.shift(ink); x.fillStyle = p.c(ink); run((c, dx) => x.fillText(c, dx, 0)); x.restore();
  x.restore();
};
M.text = (p, str, x0, y, size, { fam = CAPS, weight = 800, stretch = 'condensed', ink = 'key', align = 'center', space = 0 } = {}) => {
  const x = p.x; x.save(); M.setFont(x, size, fam, weight, stretch); x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillStyle = p.c(ink); if ('letterSpacing' in x && space) x.letterSpacing = space + 'px'; x.fillText(str, x0, y); x.restore();
};

/* a long name with a gap reads better on two lines */
M.split = (x, name, wide) => { const w = name.trim().split(/\s+/); if (w.length < 2 || M.fit(x, name, BIG, 400, '', wide, 200) > 68) return [name.trim()]; let best = null; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), s = max(a.length, b.length); if (!best || s < best.s) best = { s, v: [a, b] }; } return best.v; };

/* ---------- paper and ink texture, made once ---------- */
let grain;
const makeGrain = () => {
  const c = document.createElement('canvas'); c.width = c.height = 360; const x = c.getContext('2d'), r = rng(2027);
  x.clearRect(0, 0, 360, 360);
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,250,236,${.12 + r() * .5})`; const s = r() * r() * 1.7 + .3; x.fillRect(r() * 360, r() * 360, s, s * (.6 + r())); }
  for (let i = 0; i < 1300; i++) { x.fillStyle = `rgba(30,8,40,${.05 + r() * .17})`; const s = r() * 1.3 + .3; x.fillRect(r() * 360, r() * 360, s, s); }
  x.lineWidth = .5; for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(255,250,236,${.1 + r() * .2})`; const a = r() * TAU, px = r() * 360, py = r() * 360, l = 4 + r() * 12; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + cos(a) * l * .5 + 2, py + sin(a) * l * .5, px + cos(a) * l, py + sin(a) * l); x.stroke(); }
  return c;
};
M.grain = (x, w, h, alpha = 1) => { grain = grain || makeGrain(); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = alpha; x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, w, h); x.restore(); };
M.grainURL = () => (grain = grain || makeGrain()).toDataURL();

/* ---------- a friend's photo, printed as a dot screen ---------- */
M.drawFace = (p, face, r, ink = 'key') => {
  if (!face) return; const x = p.x, n = face.n, px = face.px, at = (u, v) => {
    const a = max(0, min(n - 1.001, u * (n - 1))), b = max(0, min(n - 1.001, v * (n - 1))), i = a | 0, j = b | 0, s = a - i, t = b - j;
    return (px[j * n + i] * (1 - s) + px[j * n + i + 1] * s) * (1 - t) + (px[(j + 1) * n + i] * (1 - s) + px[(j + 1) * n + i + 1] * s) * t;
  };
  x.save(); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.clip(); x.fillStyle = p.c('paper'); x.fillRect(-r, -r, 2 * r, 2 * r);
  const g = r / 34, ca = cos(.785), sa = sin(.785), m = Math.ceil(r * 1.5 / g);
  const plate = (color, lo, hi, dx, dy, amp) => {
    x.fillStyle = p.c(color); x.beginPath();
    for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const a = (i * ca - j * sa) * g, b = (i * sa + j * ca) * g; if (a * a + b * b > r * r * 1.1) continue; const v = 1 - at((a / r + 1) / 2, (b / r + 1) / 2) / 255, t = max(0, min(1, (v - lo) / (hi - lo))), q = sqrt(t) * g * amp; if (q > g * .09) { x.moveTo(a + dx + q, b + dy); x.arc(a + dx, b + dy, q, 0, TAU); } }
    x.fill();
  };
  plate('c', .06, .8, 1.5, 1.2, .74); plate(ink, .3, 1, 0, 0, .8);
  x.restore();
};

/* ---------- the label: 600 by 840 units ---------- */
M.LW = 600; M.LH = 840;
M.drawLabel = (ctx, W, H, d) => {
  const way = M.way(d.way), x = ctx, k = W / 600, p = new Pen(x, way), year = d.year || 2027;
  x.save(); x.setTransform(k, 0, 0, H / 840, 0, 0);
  p.fill(rect(0, 0, 600, 840), 'paper');
  p.fill(rect(13, 13, 574, 814, 3), 'b');
  /* frame of dots */
  p.fill(rect(22, 22, 556, 796), 'paper').fill(rect(26, 26, 548, 788), 'b');
  const dot = way.c, n1 = 25, n2 = 36; x.fillStyle = dot;
  for (let i = 0; i < n1; i++) for (const y of [38, 802]) p.fill(i % 2 ? circ(48 + i * 21, y, 4) : star(48 + i * 21, y, 7, 4, .42), i % 2 ? 'paper' : 'c');
  for (let i = 1; i < n2 - 1; i++) for (const q of [38, 562]) p.fill(i % 2 ? circ(q, 38 + i * 21.83, 4) : star(q, 38 + i * 21.83, 7, 4, .42), i % 2 ? 'paper' : 'c');
  const field = notch(52, 52, 496, 736, 34);
  p.fill(field, 'ground');
  const cy = 416;
  p.clip(field, () => { p.rays(300, cy, 760, 30, 'glow', TAU / 120); p.dots(rect(52, 600, 496, 190), 'a', 0, 610, 0, 800, { gap: 11, r1: 4.4 }); });
  p.line(field, 'paper', 7).line(field, 'key', 3);
  p.line(notch(62, 62, 476, 716, 34), 'key', 2);
  for (const [a, b] of [[52, 52], [548, 52], [52, 788], [548, 788]]) p.marigold(a, b, 23, 'a', 'c', 3.4);

  /* medallion */
  p.fill(circ(306, cy + 9, 202), 'key');
  p.both(scallop(300, cy, 190, 28, 1.05), 'a', 5);
  for (let i = 0; i < 28; i++) { const a = (i + .5) / 28 * TAU - PI / 2; p.fill(circ(300 + cos(a) * 187, cy + sin(a) * 187, 5.4), 'paper'); }
  p.both(circ(300, cy, 174), 'paper', 5).both(circ(300, cy, 164), M.discFor(d.face ? 'chai' : d.emblem, way), 5);
  if (d.face) { x.save(); x.translate(300, cy); M.drawFace(p, d.face, 163); x.restore(); p.line(circ(300, cy, 164), 'key', 6); }

  /* two seals */
  const seal = (sx, top, big) => { p.fill(circ(sx + 4, 577, 45), 'key').both(scallop(sx, 572, 41, 14, 1.1), 'c', 4).line(circ(sx, 572, 34), 'key', 2); M.text(p, top, sx, 562, 17, { weight: 700 }); M.text(p, big, sx, 589, M.fit(x, big, CAPS, 800, 'condensed', 58, 33)); };
  seal(110, d.since ? 'Since' : 'Grade', d.since ? String(d.since) : 'A1');
  seal(490, 'For', String(year));

  /* the brand: their name */
  const name = (d.name || 'Radhika').trim(), latin = LATIN.test(name), rows = M.split(x, name, 446), two = rows.length > 1, R = 640;
  const size = min(...rows.map(t => M.fit(x, t, BIG, 400, '', latin ? 446 : 430, two ? 80 : 142, 26))), rise = size * (latin ? .7 : .78);
  if (!d.bare) rows.forEach((t, i) => { M.setFont(x, size, BIG); const wide = x.measureText(t).width, drop = latin ? R - sqrt(R * R - wide * wide / 4) : 0; const base = two ? 84 + rise + i * size * .98 : 84 + (152 - rise - drop) * .42 + rise; M.signText(p, t, 298, base, size, { r: latin ? R : 0, ink: 'a' }); });

  /* emblem breaks out of its ring */
  if (!d.face && !d.bare) { x.save(); x.translate(300, cy); x.scale(.95, .95); M.drawEmblem(x, d.emblem, way, { plate: 'HNY ' + year }); x.restore(); }

  /* ribbon: what they are known for */
  const say = (d.known || '').trim() || M.EMBLEMS[d.emblem || 'tiger'].known[0], ry = 648;
  const wave = (a, b, h) => `M${a},${ry + 14}Q300,${ry - 26} ${b},${ry + 14}V${ry + 14 + h}Q300,${ry - 26 + h} ${a},${ry + 14 + h}Z`;
  for (const s of [1, -1]) { x.save(); x.translate(300, 0); x.scale(s, 1); p.both(poly([[-262, ry + 30], [-196, ry + 20], [-196, ry + 78], [-262, ry + 88], [-240, ry + 58]]), 'rani', 5).fill(poly([[-222, ry + 66], [-196, ry + 62], [-196, ry + 78]]), 'key'); x.restore(); }
  p.both(wave(78, 522, 56), 'paper', 5.5);
  const ss = M.fit(x, say, CAPS, 800, 'condensed', 404, 41, 13); M.setFont(x, ss, CAPS, 800, 'condensed'); x.fillStyle = way.key; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  if (d.bare) ; else if (LATIN.test(say)) arc(x, say, 300, ry + 22 + ss * .33 + 1236, 1236, (c, dx) => x.fillText(c, dx, 0)); else { x.textAlign = 'center'; x.fillText(say, 300, ry + 24 + ss * .33); }

  /* foot */
  const from = (d.from || 'Rohan').trim(), tc = (d.toCity || '').trim(), fc = (d.fromCity || '').trim();
  const l1 = `Made by ${from}${fc ? ' in ' + fc : ''}`, l2 = tc ? `for export to ${tc}` : 'for one person only';
  const s1 = M.fit(x, l1, CAPS, 800, 'condensed', 372, 29, 12), s2 = M.fit(x, l2, CAPS, 600, 'condensed', 330, 24, 11);
  p.both(notch(92, 728, 416, 74, 16), 'key', 0.01).line(notch(97, 733, 406, 64, 14), 'c', 2.4);
  M.text(p, l1, 300, 763, s1, { ink: 'paper' }); M.text(p, l2, 300, 787, s2, { weight: 600, ink: 'c' });
  x.restore();
  M.grain(x, W, H);
};

/* striker: 152 by 840 */
M.drawStriker = (ctx, W, H, wayId) => {
  const way = M.way(wayId), x = ctx, k = W / 152, p = new Pen(x, way), r = rng(5); x.save(); x.setTransform(k, 0, 0, H / 840, 0, 0);
  p.fill(rect(0, 0, 152, 840), 'b').fill(rect(10, 0, 132, 840), 'paper').fill(rect(15, 0, 122, 840), '#4A2622');
  x.fillStyle = '#6A3A31'; x.beginPath(); for (let j = 0; j < 94; j++) for (let i = 0; i < 13; i++) { const a = 21 + i * 9.4 + (j % 2 ? 4.7 : 0), b = 5 + j * 9; if (a < 134) { x.moveTo(a + 2.5, b); x.arc(a, b, 2.5, 0, TAU); } } x.fill();
  for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(20,6,8,${.12 + r() * .25})`; x.lineWidth = 1 + r() * 4; const a = 20 + r() * 110, b = r() * 840, l = 60 + r() * 240; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r() * 16 - 8, b + l); x.stroke(); }
  x.restore(); M.grain(x, W, H, .55);
};

/* seal: the paper band that keeps a new box shut. 760 by 104 */
M.drawBand = (ctx, W, H, wayId, words) => {
  const way = M.way(wayId), x = ctx, p = new Pen(x, way); x.save(); x.setTransform(W / 760, 0, 0, H / 104, 0, 0);
  let d = 'M0,6'; for (let i = 0; i <= 76; i++) d += `L${i * 10},${i % 2 ? 1 : 7}`; d += 'V98'; for (let i = 76; i >= 0; i--) d += `L${i * 10},${i % 2 ? 103 : 97}`; d += 'Z';
  p.fill(d, 'paper'); p.line('M0,15H760M0,89H760', 'a', 2.4);
  x.strokeStyle = way.b; x.lineWidth = 1; x.globalAlpha = .55; for (let i = 0; i < 6; i++) { x.beginPath(); for (let a = 0; a <= 760; a += 6) x.lineTo(a, 52 + sin(a / 24 + i * PI / 6) * 27); x.stroke(); } x.globalAlpha = 1;
  p.fill(rect(150, 23, 460, 58, 4), 'paper').line(rect(150, 23, 460, 58, 4), 'a', 2.2);
  const s = M.fit(x, words, CAPS, 800, 'condensed', 430, 38, 12); M.text(p, words, 380, 52 + s * .34, s, { ink: 'key' });
  x.restore(); M.grain(x, W, H, .6);
};
})();
