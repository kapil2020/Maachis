/* art.js: the print shop. Inks, emblems and small ornaments, all drawn on canvas.
   Everything here is original artwork built from paths; nothing is loaded from outside. */
(() => {
'use strict';
const M = window.M = window.M || {};
const { PI, sin, cos, min, max, round, floor, abs, hypot } = Math, TAU = PI * 2;

/* ---------- colour sets: the page field and the inks of one matchbox ---------- */
M.WAYS = [
  { id: 'rani',    name: 'Rani pink', field: '#E6326E', ray: '#D9255F', ground: '#FFC526', glow: '#FFAF12', a: '#E0312B', b: '#0C7C86', c: '#FF9DB8', key: '#2A0A3C', paper: '#FFF8EA', tint: '#FDE7EF', dusk: '#C2256B', say: '#C4175A', on: '#FFFFFF' },
  { id: 'neel',    name: 'Neel blue', field: '#2350D2', ray: '#1B45BE', ground: '#F9512F', glow: '#EA3F20', a: '#FFC526', b: '#1E3FA6', c: '#FFB0C6', key: '#120F3D', paper: '#FFF8EA', tint: '#E6ECFC', dusk: '#3D66EA', say: '#1E46C0', on: '#FFFFFF' },
  { id: 'tota',    name: 'Parrot green', field: '#14A05C', ray: '#0C9150', ground: '#FF8DB2', glow: '#FF77A2', a: '#E0312B', b: '#1C57B8', c: '#FFC526', key: '#0B2C2E', paper: '#FFF8EA', tint: '#E1F5EA', dusk: '#12877C', say: '#0A7A44', on: '#FFFFFF' },
  { id: 'haldi',   name: 'Haldi yellow', field: '#FFBF1F', ray: '#FFB005', ground: '#0F9092', glow: '#0A8285', a: '#F0432A', b: '#2B2E8C', c: '#FFC526', key: '#1D0F3D', paper: '#FFF8EA', tint: '#FFF3D2', dusk: '#E4572B', say: '#2B2E8C', on: '#1D0F3D' },
  { id: 'sindoor', name: 'Sindoor red', field: '#E8432B', ray: '#DA3520', ground: '#2346B8', glow: '#1C3BA4', a: '#FF7FA8', b: '#0E9A9C', c: '#FFC526', key: '#150C36', paper: '#FFF8EA', tint: '#FDE8E4', dusk: '#CF3440', say: '#C02E19', on: '#FFFFFF' },
  { id: 'jamun',   name: 'Jamun purple', field: '#5B2C90', ray: '#50247F', ground: '#F3A5C4', glow: '#EC8FB4', a: '#E6326E', b: '#0C7C86', c: '#FFC526', key: '#250A3E', paper: '#FFF8EA', tint: '#EFE6F8', dusk: '#8D42BD', say: '#5B2C90', on: '#FFFFFF' },
];
M.way = id => M.WAYS.find(w => w.id === id) || M.WAYS[0];

const NAT = { orange: '#FF8A1F', yellow: '#FFC72C', red: '#E0312B', pink: '#FF8FB4', rani: '#E6326E', teal: '#0C7C86', sky: '#8ED3EE',
  blue: '#2350D2', green: '#1E9E57', leaf: '#117243', brown: '#8A3B1D', rust: '#B9502A', tan: '#E3A768', grey: '#8EA2CB', steel: '#CBD5E8', lime: '#B9D53A' };

/* each ink lands a hair off, the way a cheap press prints */
const OFF = { a: [1.8, -1.2], b: [-1.5, 1.6], c: [1.2, 1.6], orange: [1.6, -1], yellow: [-1.4, -1.2], red: [1.8, 1.2], pink: [-1.4, 1.4], rani: [1.6, -1], teal: [-1.4, 1.4],
  sky: [1.2, 1.2], blue: [-1.5, 1.2], green: [1.4, 1.4], leaf: [1.4, 1.2], brown: [1.2, -1], rust: [1.4, -1], tan: [-1.2, 1], grey: [1.4, -1.2], steel: [1, 1], lime: [1.4, 1.2] };

const cache = new Map();
const P2 = d => { if (typeof d !== 'string') return d; let p = cache.get(d); if (!p) { p = new Path2D(d); if (cache.size > 1500) cache.clear(); cache.set(d, p); } return p; };

/* ---------- path builders ---------- */
const f = n => +n.toFixed(2);
const circ = (x, y, r) => `M${f(x - r)},${f(y)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
const ell = (x, y, a, b) => `M${f(x - a)},${f(y)}a${a},${b} 0 1 0 ${2 * a},0a${a},${b} 0 1 0 ${-2 * a},0Z`;
const rect = (x, y, w, h, r = 0) => r ? `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${2 * r - w}a${r},${r} 0 0 1 ${-r},${-r}v${2 * r - h}a${r},${r} 0 0 1 ${r},${-r}Z` : `M${x},${y}h${w}v${h}h${-w}Z`;
/* the old label frame: corners bite inwards */
const notch = (x, y, w, h, r) => `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 0 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 0 ${x + w - r},${y + h}H${x + r}A${r},${r} 0 0 0 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 0 ${x + r},${y}Z`;
/* a brush mark with two sharp ends; bend pushes the belly sideways */
const leaf = (x1, y1, x2, y2, w, bend = 0) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d;
  return `M${f(x1)},${f(y1)}Q${f(mx + nx * (w + bend))},${f(my + ny * (w + bend))} ${f(x2)},${f(y2)}Q${f(mx - nx * (w - bend))},${f(my - ny * (w - bend))} ${f(x1)},${f(y1)}Z`;
};
/* right half in, whole shape out */
const sym = (start, ...segs) => {
  let d = `M${start[0]},${start[1]}`, pts = [start], c = segs.map(s => s.length === 2 ? null : s);
  segs.forEach((s, i) => { const p = pts[i]; if (!c[i]) c[i] = [p[0], p[1], s[0], s[1], s[0], s[1]]; pts.push([c[i][4], c[i][5]]); d += `C${c[i].join(',')}`; });
  for (let i = segs.length - 1; i >= 0; i--) { const s = c[i], p = pts[i]; d += `C${-s[2]},${s[3]},${-s[0]},${s[1]},${-p[0]},${p[1]}`; }
  return d + 'Z';
};
const scallop = (x, y, r, n, bump = 1) => {
  let d = ''; const R = r * sin(PI / n) * 1.02 * bump;
  for (let i = 0; i <= n; i++) { const a = i / n * TAU - PI / 2; d += (i ? `A${f(R)},${f(R)} 0 0 1 ` : 'M') + `${f(x + cos(a) * r)},${f(y + sin(a) * r)}`; }
  return d + 'Z';
};
const star = (x, y, r, n = 5, k = .45, rot = -PI / 2) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r * k : r; d += (i ? 'L' : 'M') + f(x + cos(a) * q) + ',' + f(y + sin(a) * q); } return d + 'Z'; };
const poly = pts => 'M' + pts.map(p => p.join(',')).join('L') + 'Z';
Object.assign(M, { circ, ell, rect, notch, leaf, sym, scallop, star, poly });

/* seeded noise so a label never shimmers when it is redrawn */
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
M.rng = rng;

/* ---------- the pen ---------- */
class Pen {
  constructor(ctx, way) { this.x = ctx; this.w = way; this.mis = 1; }
  c(ink) { return this.w[ink] || NAT[ink] || ink; }
  shift(ink) { const o = OFF[ink]; if (o) this.x.translate(o[0] * this.mis, o[1] * this.mis); }
  fill(d, ink) { const x = this.x; x.save(); this.shift(ink); x.fillStyle = this.c(ink); x.fill(P2(d)); x.restore(); return this; }
  line(d, ink = 'key', w = 6, cap = 'round') { const x = this.x; x.save(); this.shift(ink); x.strokeStyle = this.c(ink); x.lineWidth = w; x.lineCap = cap; x.lineJoin = 'round'; x.stroke(P2(d)); x.restore(); return this; }
  both(d, ink, w = 6) { return this.fill(d, ink).line(d, 'key', w); }
  mir(fn) { fn(1); const x = this.x; x.save(); x.scale(-1, 1); fn(-1); x.restore(); return this; }
  at(px, py, s, rot, fn) { const x = this.x; x.save(); x.translate(px, py); if (rot) x.rotate(rot); if (s !== 1) x.scale(s, s); fn(this); x.restore(); return this; }
  clip(d, fn) { const x = this.x; x.save(); x.clip(P2(d)); fn(this); x.restore(); return this; }
  /* dot screen that swells from one point to another */
  dots(d, ink, x0, y0, x1, y1, { gap = 9, r0 = 0, r1 = 4.6, ang = .5 } = {}) {
    const x = this.x, L = hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, R = L * 1.6 + 60, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    x.save(); x.clip(P2(d)); x.fillStyle = this.c(ink); x.beginPath();
    const ca = cos(ang), sa = sin(ang), n = Math.ceil(R / gap);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
      const px = cx + (i * ca - j * sa) * gap, py = cy + (i * sa + j * ca) * gap, t = max(0, min(1, ((px - x0) * ux + (py - y0) * uy) / L)), r = r0 + (r1 - r0) * t;
      if (r > .5) { x.moveTo(px + r, py); x.arc(px, py, r, 0, TAU); }
    }
    x.fill(); x.restore(); return this;
  }
  rays(cx, cy, r, n, ink, rot = 0, duty = .5) {
    const x = this.x; x.save(); x.fillStyle = this.c(ink); x.beginPath();
    for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, b = a + TAU / n * duty; x.moveTo(cx, cy); x.lineTo(cx + cos(a) * r, cy + sin(a) * r); x.lineTo(cx + cos(b) * r, cy + sin(b) * r); }
    x.fill(); x.restore(); return this;
  }
  marigold(x, y, r, ink = 'orange', core = 'yellow', w = 3.5) {
    return this.both(scallop(x, y, r * .86, 11, 1.15), ink, w).line(scallop(x, y, r * .5, 8, 1.1), 'key', w * .7).fill(circ(x, y, r * .3), core);
  }
}
M.Pen = Pen;

/* ---------- emblems: drawn around 0,0 inside a circle of about 170 ---------- */
const E = M.EMBLEMS = {
  tiger: {
    name: 'Tiger', known: ['Does exactly as they please', 'Loud in every group call', 'Will fight the auto driver'], disc: ['b', 'blue', 'rani', 'teal'],
    draw(p) {
      const ruff = sym([0, -60], [70, -70], [128, -34], [112, -14], [148, 12], [122, 26], [150, 58], [116, 64], [130, 100], [92, 96], [88, 128], [54, 112], [34, 138], [0, 122]);
      p.both(ruff, 'paper', 7);
      p.mir(() => { p.both(circ(94, -92, 40), 'orange', 7).fill(circ(95, -90, 22), 'key').fill(circ(95, -84, 13), 'pink'); });
      const head = sym([0, -126], [46, -130, 98, -112, 114, -60], [126, -18, 122, 24, 96, 54], [72, 82, 40, 100, 0, 100]);
      p.fill(head, 'orange').dots(head, 'red', 0, -40, 120, 60, { gap: 10, r1: 4.2 }).line(head, 'key', 7);
      p.mir(() => {
        p.fill(leaf(18, -44, 78, -58, 17, 3), 'paper').fill('M60,22C92,16 116,8 118,-8C124,28 104,70 62,88C48,70 48,36 60,22Z', 'paper');
        for (const s of [[116, -52, 74, -66, 8], [122, -22, 84, -30, 8], [120, 12, 84, 6, 8], [104, 44, 78, 30, 7]]) p.fill(leaf(s[0], s[1], s[2], s[3], s[4], 3), 'key');
        p.fill(leaf(14, -124, 34, -80, 8, -4), 'key').fill(leaf(40, -120, 58, -84, 7, -3), 'key');
      });
      p.fill(leaf(0, -128, 0, -66, 9), 'key').fill(leaf(0, -70, 0, -36, 5), 'key');
      p.mir(() => {
        const eye = leaf(20, -10, 76, -30, 19, 3);
        p.both(eye, 'yellow', 7).clip(eye, () => p.fill(circ(48, -20, 13), 'key').fill(circ(53, -25, 4), 'paper'));
        p.line('M16,-8Q44,-46 82,-34', 'key', 7);
      });
      p.mir(() => p.fill(circ(27, 52, 35), 'paper')).fill(ell(0, 84, 30, 20), 'paper');
      p.fill('M0,66Q20,66 24,84Q14,104 0,104Q-14,104 -24,84Q-20,66 0,66Z', 'red').line('M0,66Q20,66 24,84Q14,104 0,104Q-14,104 -24,84Q-20,66 0,66Z', 'key', 6);
      p.fill(ell(0, 98, 12, 8), 'pink');
      p.mir(() => p.fill('M10,68L22,70L17,84Z', 'paper'));
      p.line('M0,40V60M0,60Q-14,78 -46,68M0,60Q14,78 46,68', 'key', 7);
      p.both('M-26,18Q0,8 26,18Q24,38 0,46Q-24,38 -26,18Z', 'pink', 7);
      p.mir(() => { for (const [x, y] of [[26, 48], [38, 40], [40, 56]]) p.fill(circ(x, y, 3), 'key'); p.line('M58,46L156,32M60,56L160,58M56,64L152,86', 'key', 3.2); });
      for (let i = 0; i < 13; i++) { const t = i / 12 * 2 - 1; p.marigold(t * 124, 158 - t * t * 58, 17, i % 2 ? 'yellow' : 'orange', i % 2 ? 'orange' : 'yellow'); }
    }
  },
  elephant: {
    name: 'Elephant', known: ['Remembers everything, sadly', 'Has receipts from 2016', 'Never forgets a birthday'], disc: ['a', 'rani', 'c', 'orange'],
    draw(p) {
      p.mir(() => {
        const ear = 'M52,-86C96,-140 170,-120 180,-44C188,22 160,84 112,86C88,86 70,60 62,26Z';
        p.fill(ear, 'grey').dots(ear, 'key', 70, -20, 200, 70, { gap: 11, r1: 3 }).line(ear, 'key', 7);
        p.fill('M78,-70C108,-104 150,-88 156,-34C160,14 142,54 114,56C96,54 84,34 78,8Z', 'pink');
        for (const s of [[96, -66, 118, 30], [118, -74, 136, 20]]) p.line(`M${s[0]},${s[1]}Q${s[2] + 10},${-20} ${s[2]},${s[3]}`, 'key', 3);
      });
      const head = sym([0, -128], [22, -150, 78, -142, 90, -92], [100, -44, 84, 6, 62, 38], [54, 52, 46, 62, 40, 74], [38, 80, 20, 84, 0, 84]);
      p.fill(head, 'grey').line(head, 'key', 7);
      p.mir(() => { const t = 'M42,52C62,62 86,92 82,140C64,132 38,104 30,76Z'; p.both(t, 'paper', 6); });
      const trunk = 'M-40,44C-40,92 -36,120 -30,142C-20,182 40,186 56,150C64,130 52,112 36,116C24,120 26,136 16,136C8,136 10,120 16,104C26,84 38,70 40,44Z';
      p.fill(trunk, 'grey').line(trunk, 'key', 7);
      for (const [y, a, b] of [[70, -34, 26], [90, -32, 16], [110, -30, 10], [130, -24, 8]]) p.line(`M${a},${y}Q${(a + b) / 2},${y + 9} ${b},${y - 1}`, 'key', 3.4);
      const cap = sym([0, -132], [34, -138, 66, -118, 68, -84], [66, -40, 34, -6, 0, 62]);
      p.both(cap, 'yellow', 6);
      p.clip(cap, () => { for (let r = 0; r < 4; r++) p.line(sym([0, -118 + r * 6], [26 - r * 6, -122 + r * 8, 50 - r * 10, -104 + r * 8, 52 - r * 11, -80 + r * 6], [48 - r * 11, -44, 24 - r * 5, -14, 0, 40 - r * 18]), r % 2 ? 'rani' : 'red', 5); });
      p.both(scallop(0, -82, 15, 8, 1.1), 'red', 4).fill(circ(0, -82, 6), 'paper');
      for (const [x, y] of [[0, -48], [0, -28], [0, -10], [18, -58], [-18, -58], [34, -84], [-34, -84]]) p.fill(circ(x, y, 4.6), 'teal');
      p.mir(() => { p.fill(leaf(44, -14, 74, -22, 9, 1), 'paper').line(leaf(44, -14, 74, -22, 9, 1), 'key', 4.5).fill(circ(59, -18, 6), 'key').line('M40,-20Q58,-36 80,-28', 'key', 4.5); });
      p.at(0, -140, 1, 0, () => { p.mir(() => p.both(leaf(4, 6, 44, -16, 10, -5), 'rani', 4.5)); p.mir(() => p.both(leaf(2, 6, 26, -34, 10, -3), 'pink', 4.5)); p.both(leaf(0, 8, 0, -42, 12), 'paper', 4.5); });
    }
  },
  owl: {
    name: 'Owl', known: ['Online at 3 a.m.', 'Has slept twice this year', 'Texts back at dawn'], disc: ['key', 'b', 'blue'],
    draw(p) {
      p.fill(circ(86, -92, 62), 'yellow');
      for (const [x, y, r] of [[-128, -78, 9], [-104, -124, 6], [-146, -20, 6], [142, 6, 7], [128, 50, 5]]) p.fill(star(x, y, r, 4, .3), 'paper');
      const body = sym([0, -122], [84, -124, 116, -66, 112, 12], [108, 88, 62, 134, 0, 134]);
      p.mir(() => p.both('M34,-108C54,-120 78,-146 100,-160C108,-128 104,-100 88,-78Z', 'rust', 7));
      p.fill(body, 'rust').line(body, 'key', 7);
      p.clip(body, () => { for (let r = 0; r < 5; r++) for (let i = -3; i <= 3; i++) { const x = i * 30 + (r % 2 ? 15 : 0), y = 34 + r * 22; p.both(`M${x - 15},${y}A15,17 0 0 0 ${x + 15},${y}Z`, r % 2 ? 'yellow' : 'paper', 4); } p.fill(rect(-120, 14, 240, 20), 'rust'); }).line(body, 'key', 7);
      p.mir(() => {
        const w = 'M96,-34C142,2 146,74 102,122C88,102 76,66 78,26Z'; p.both(w, 'brown', 7);
        for (const [a, b, c, d] of [[92, 4, 124, 30], [88, 34, 122, 60], [90, 64, 114, 88]]) p.line(`M${a},${b}Q${(a + c) / 2 + 2},${b + 24} ${c},${d}`, 'orange', 5);
      });
      p.mir(() => {
        p.both(scallop(48, -44, 52, 18, 1.1), 'paper', 6);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; p.line(`M${f(48 + cos(a) * 42)},${f(-44 + sin(a) * 42)}L${f(48 + cos(a) * 49)},${f(-44 + sin(a) * 49)}`, 'rust', 3.4); }
        p.both(circ(48, -44, 37), 'yellow', 6).fill(circ(46, -42, 23), 'key').fill(circ(55, -52, 7.5), 'paper').fill(circ(40, -34, 3.6), 'paper');
      });
      p.fill('M0,-98C12,-96 20,-86 20,-78L0,-40L-20,-78C-20,-86 -12,-96 0,-98Z', 'rust').both('M0,-34C16,-30 18,-14 0,12C-18,-14 -16,-30 0,-34Z', 'orange', 6);
      p.line('M-164,146C-100,130 90,130 168,142', 'key', 24).line('M-164,146C-100,130 90,130 168,142', 'brown', 13);
      for (const [x, y, u, v] of [[-150, 142, -172, 108], [-128, 138, -118, 104], [146, 138, 172, 106], [122, 138, 116, 108]]) p.both(leaf(x, y, u, v, 10), 'green', 4.5);
      p.mir(() => { for (const x of [24, 38, 52]) p.both(rect(x - 7, 118, 14, 30, 6), 'orange', 5); });
    }
  },
  peacock: {
    name: 'Peacock', known: ['Overdressed since birth', 'Ready in just ten minutes', 'Has a look for the airport'], disc: ['c', 'yellow', 'rani', 'a'],
    draw(p) {
      const feather = (a, r, w, c1) => {
        const x = cos(a) * r, y = 58 + sin(a) * r;
        p.both(leaf(0, 58, x, y, w), c1, 4);
        const ex = cos(a) * (r - 22), ey = 58 + sin(a) * (r - 22);
        p.both(ell(ex, ey, 17, 17), 'green', 3.6).fill(circ(ex, ey, 12), 'yellow').fill(circ(ex, ey, 7.5), 'blue').fill(circ(ex + cos(a) * 3, ey + sin(a) * 3, 3), 'key');
      };
      const fan = (n, r, w, c, o = 0) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; feather(PI * 1.12 * t + PI * .94 + o, r, w, c); } };
      fan(15, 214, 24, 'leaf'); fan(12, 170, 24, 'green'); fan(9, 126, 22, 'teal');
      p.mir(() => { for (const x of [12, 24]) p.line(`M${x},140L${x + 4},172M${x + 4},172L${x + 16},178M${x + 4},172L${x - 6},180`, 'key', 5); });
      const body = sym([0, -44], [22, -42, 20, -14, 24, 0], [54, 28, 58, 82, 44, 114], [34, 142, 14, 152, 0, 152]);
      p.fill(body, 'blue').dots(body, 'key', -20, 40, 60, 130, { gap: 9, r1: 3.6 }).line(body, 'key', 7);
      p.clip(body, () => { for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) p.line(`M${i * 22 - 11 + (r % 2 ? 11 : 0)},${64 + r * 20}a11,12 0 0 0 22,0`, 'sky', 3.6); });
      p.line('M-26,14Q0,34 26,14', 'yellow', 7).both(circ(0, 32, 8), 'red', 4);
      for (const a of [-.62, -.31, 0, .31, .62]) { const x = sin(a) * 58, y = -58 - cos(a) * 52; p.line(`M${sin(a) * 18},${-58 - cos(a) * 18}L${f(x)},${f(y)}`, 'key', 4).both(circ(x, y, 7.5), 'rani', 3.6); }
      p.both(circ(0, -52, 27), 'blue', 7);
      p.mir(() => p.fill(ell(12, -56, 9, 7.5), 'paper').fill(circ(12, -55, 4.6), 'key')).both('M-8,-46L8,-46L0,-24Z', 'orange', 4.5);
    }
  },
  cat: {
    name: 'Cat', known: ['Leaves without saying bye', 'Seen at 9:42, no reply', 'Unimpressed since 1996'], disc: ['c', 'rani', 'orange', 'a'],
    draw(p) {
      const sh = sym([0, 60], [60, 66, 118, 104, 126, 172], [0, 172]); p.both(sh, 'key', 6).fill(sym([0, 80], [30, 84, 46, 124, 40, 172], [0, 172]), 'paper');
      const head = sym([0, -88], [26, -90, 46, -94, 60, -100], [104, -160], [122, -126, 128, -92, 126, -62], [148, -20, 144, 34, 108, 66], [78, 92, 40, 98, 0, 98]);
      p.both(head, 'key', 6);
      p.mir(() => p.fill('M76,-98L102,-136C112,-112 114,-92 112,-74Z', 'pink'));
      p.fill('M0,-52C10,-20 20,-2 46,18C72,38 68,78 32,90C20,94 -20,94 -32,90C-68,78 -72,38 -46,18C-20,-2 -10,-20 0,-52Z', 'paper');
      p.mir(() => {
        const e = 'M20,-22C36,-30 74,-34 94,-28C98,4 78,24 56,22C36,20 20,4 20,-22Z';
        p.fill(e, 'lime').clip(e, () => p.fill(ell(56, -8, 10, 26), 'key').fill(circ(62, -14, 4.4), 'paper')).line('M12,-20C34,-34 76,-38 102,-28', 'paper', 5.5);
      });
      p.both('M-15,28Q0,20 15,28Q12,42 0,46Q-12,42 -15,28Z', 'pink', 5).line('M0,46V58M0,58Q-10,68 -26,62M0,58Q10,68 26,62', 'key', 5.5);
      p.mir(() => { for (const [x, y] of [[30, 48], [42, 42], [42, 56]]) p.fill(circ(x, y, 2.6), 'key'); p.line('M74,44L166,26M76,54L170,56M72,64L162,84', 'key', 3.4); });
      p.line('M-84,102Q0,140 84,102', 'key', 26).line('M-84,102Q0,140 84,102', 'red', 16);
      p.both(circ(0, 138, 20), 'yellow', 6).line('M-19,138H19M0,142V156', 'key', 5).fill(circ(0, 144, 4), 'key');
      for (const [x, y, r] of [[-150, -90, 8], [150, -104, 7], [-166, 100, 6]]) p.fill(star(x, y, r, 4, .3), 'paper');
    }
  },
  mango: {
    name: 'Mango', known: ['Sweet, messy, worth the wait', 'Soft inside, will deny it', 'Peaks in May'], disc: ['b', 'teal', 'rani', 'a'],
    draw(p) {
      const one = 'M-6,-116C74,-128 128,-62 110,24C98,92 46,134 -18,128C-88,120 -112,64 -98,4C-88,-40 -58,-44 -50,-78C-44,-102 -30,-112 -6,-116Z';
      p.at(58, 22, .82, .5, () => { p.fill(one, 'orange').dots(one, 'red', -60, -20, 130, 60, { gap: 10, r1: 5 }).line(one, 'key', 8.5); });
      for (const [a, b, c, d, w, k] of [[-34, -88, 98, -150, 26, 'leaf'], [-34, -88, -160, -118, 25, 'green'], [-34, -88, -136, -22, 20, 'leaf']]) { p.both(leaf(a, b, c, d, w, 5), k, 6).line(`M${a},${b}L${(a * .2 + c * .8)},${(b * .2 + d * .8)}`, 'key', 3.4); }
      p.line('M-34,-84Q-30,-120 -44,-160', 'key', 15).line('M-34,-84Q-30,-120 -44,-160', 'brown', 7);
      p.at(-26, 34, .96, 0, () => {
        p.fill(one, 'yellow').dots(one, 'orange', -70, -40, 120, 70, { gap: 10, r1: 6.2 }).dots(one, 'red', 10, -20, 130, 40, { gap: 12, r1: 4.4, ang: .2 }).line(one, 'key', 8);
        p.fill(leaf(-68, 14, -46, 70, 9, -5), 'paper').fill(circ(-38, 86, 5.5), 'paper');
        p.line('M-22,-76C46,-84 84,-34 70,22C58,72 10,94 -20,84', 'key', 4.4);
        for (let i = 0; i < 8; i++) { const t = i / 7, a = -1.75 + t * 3.15; p.fill(circ(-4 + cos(a) * 54, 8 + sin(a) * 66, 4.4), 'red'); }
      });
    }
  },
  chai: {
    name: 'Cutting chai', known: ['Useless before one chai', 'Always up for one more cup', 'Solves life at the tapri'], disc: ['yellow', 'c', 'teal', 'b'],
    draw(p) {
      p.both(ell(0, 134, 150, 28), 'b', 6).fill(ell(0, 128, 118, 18), 'paper').line(ell(0, 128, 118, 18), 'key', 4);
      p.at(104, 104, 1, .16, () => { p.both(rect(-46, -28, 92, 56, 8), 'tan', 6); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.fill(circ(-30 + i * 20, -10 + j * 20, 3.4), 'brown'); });
      const glass = sym([0, -72], [86, -72], [80, -10, 70, 60, 58, 124], [40, 134, 20, 136, 0, 136]);
      p.fill(glass, 'paper');
      const tea = sym([0, -36], [81, -36], [76, 20, 68, 74, 57, 122], [40, 132, 20, 134, 0, 134]);
      p.fill(tea, 'rust').dots(tea, 'key', 0, 20, 70, 130, { gap: 10, r1: 3.4 });
      p.clip(glass, () => {
        for (const x of [-52, -26, 0, 26, 52]) p.line(`M${x * 1.12},24L${x * .82},130`, 'orange', 9).line(`M${x * 1.12 + 13},24L${x * .82 + 10},130`, 'key', 3.4);
        p.line('M-90,24Q0,38 90,24', 'key', 5).fill(leaf(-66, -28, -60, 16, 5), 'paper');
      }).line(glass, 'key', 8);
      p.both(ell(0, -72, 86, 15), 'steel', 7).fill(ell(0, -37, 76, 10), 'orange').line('M-79,-37Q0,-20 79,-37', 'key', 4);
      for (const [x, s] of [[-40, 1], [2, 1.22], [44, 1]]) p.at(x, -90, s, 0, () => { const st = 'M0,0C-22,-14 20,-26 0,-42C-16,-54 10,-64 2,-78'; p.line(st, 'key', 15).line(st, 'paper', 7.5); });
    }
  },
  auto: {
    name: 'Auto', known: ['Always five minutes away', 'Knows a shortcut, does not', 'On the way since 6:15'], disc: ['rani', 'c', 'a', 'blue'],
    draw(p, o = {}) {
      p.mir(() => { p.both(rect(74, 104, 36, 46, 8), 'key', 5); p.line('M118,-22L148,-46', 'key', 7).both(ell(154, -58, 15, 21), 'steel', 6); });
      p.both(rect(-19, 112, 38, 56, 12), 'key', 5).fill(rect(-9, 120, 18, 40, 7), 'grey');
      const body = sym([0, -30], [122, -30], [134, 24, 126, 84, 104, 122], [60, 132, 30, 134, 0, 134]);
      p.fill(body, 'green').dots(body, 'key', 40, 40, 140, 120, { gap: 10, r1: 4 }).line(body, 'key', 7);
      const roof = sym([0, -160], [70, -160, 116, -138, 126, -92], [130, -66, 128, -44, 126, -22], [0, -22]);
      p.both(roof, 'yellow', 7).line('M-112,-118Q0,-150 112,-118', 'key', 4);
      const glass = sym([0, -112], [60, -114, 98, -106, 102, -88], [108, -30], [0, -26]);
      p.both(glass, 'sky', 6).clip(glass, () => {
        p.fill('M-76,-20C-78,-54 -50,-60 -44,-62C-60,-80 -44,-100 -28,-98C-10,-98 -4,-78 -18,-62C-10,-58 14,-52 14,-20Z', 'key');
        p.fill(poly([[52, -130], [84, -130], [36, -10], [4, -10]]), '#ffffff55').fill(poly([[96, -130], [108, -130], [60, -10], [48, -10]]), '#ffffff55');
        for (let i = 0; i < 13; i++) p.marigold(-104 + i * 17.4, -104 + sin(i / 12 * PI * 3) ** 2 * 14, 9, i % 2 ? 'orange' : 'yellow', i % 2 ? 'yellow' : 'orange', 2.4);
      }).line(glass, 'key', 6).line('M-6,-28L44,-62', 'key', 4.5);
      p.line('M-122,-8Q0,8 122,-8', 'yellow', 12).line('M-122,-16Q0,0 122,-16M-123,0Q0,16 123,0', 'key', 3.6);
      p.both(circ(0, 38, 33), 'steel', 7).fill(circ(0, 38, 23), 'paper').line(circ(0, 38, 23), 'key', 4).fill(leaf(-13, 28, -5, 48, 4), 'yellow');
      p.mir(() => p.both(circ(82, 32, 12), 'orange', 5).both(circ(60, 38, 6), 'red', 4));
      p.both(rect(-56, 84, 112, 32, 4), 'yellow', 5);
      const x = p.x; x.save(); x.fillStyle = p.c('key'); x.font = '800 25px "Anek Latin",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.plate || 'HNY 2027', 0, 102); x.restore();
    }
  },
  radio: {
    name: 'Radio', known: ['In charge of the playlist', 'Knows every 90s song', 'Sings in the wrong key'], disc: ['teal', 'c', 'b', 'yellow'],
    draw(p) {
      p.line('M96,-78L156,-168', 'key', 9).line('M96,-78L156,-168', 'steel', 3.6).both(circ(158, -170, 8), 'red', 5);
      p.line('M-104,-76C-104,-128 104,-128 104,-76', 'key', 22).line('M-104,-76C-104,-128 104,-128 104,-76', 'brown', 11);
      p.mir(() => p.both(rect(74, 116, 40, 18, 4), 'key', 4));
      const body = rect(-160, -78, 320, 200, 26); p.fill(body, 'red').dots(body, 'key', -40, 0, 170, 130, { gap: 11, r1: 3.6 }).line(body, 'key', 8);
      p.both(rect(-142, -60, 284, 164, 14), 'paper', 5);
      p.both(circ(-66, 22, 70), 'tan', 6);
      for (let r = 12; r < 66; r += 13) for (let i = 0, n = round(r * .5); i < n; i++) p.fill(circ(-66 + cos(i / n * TAU) * r, 22 + sin(i / n * TAU) * r, 3.6), 'key');
      p.fill(circ(-66, 22, 4), 'key');
      p.both('M20,28A54,54 0 0 1 128,28Z', 'yellow', 6);
      for (let i = 1; i < 10; i++) { const a = PI + i / 10 * PI, l = i % 5 ? 42 : 37; p.line(`M${f(74 + cos(a) * l)},${f(28 + sin(a) * l)}L${f(74 + cos(a) * 48)},${f(28 + sin(a) * 48)}`, 'key', 3); }
      p.line('M74,28L96,-6', 'red', 6).fill(circ(74, 28, 7), 'key');
      p.mir(() => 0); for (const x of [44, 104]) p.both(circ(x, 68, 20), 'key', 4).fill(circ(x, 68, 12), 'steel').line(`M${x},68L${x + 7},58`, 'key', 4);
      p.both(rect(28, -48, 92, 12, 3), 'teal', 3.5);
      const note = (x, y, s, r) => p.at(x, y, s, r, () => { p.line('M12,0V-44L40,-52V-8', 'key', 13).fill(ell(2, 0, 15, 12), 'key').fill(ell(30, -8, 15, 12), 'key').line('M12,0V-44L40,-52V-8', 'yellow', 5).fill(ell(2, 0, 9, 6.5), 'yellow').fill(ell(30, -8, 9, 6.5), 'yellow'); });
      note(-142, -100, 1, -.2); note(24, -128, .78, .12);
    }
  },
  camera: {
    name: 'Camera', known: ['Takes 400 photos, sends none', 'One more, eyes were closed', 'Will send them tonight'], disc: ['yellow', 'c', 'a', 'orange'],
    draw(p) {
      p.both(star(0, -6, 172, 18, .8), 'paper', 6).fill(star(0, -6, 150, 18, .8), 'yellow');
      p.mir(() => { p.line('M84,-52C150,-70 168,40 132,128', 'key', 17).line('M84,-52C150,-70 168,40 132,128', 'brown', 7); });
      p.mir(() => p.both(rect(80, -34, 22, 34, 5), 'steel', 6));
      p.both(rect(80, 34, 26, 26, 6), 'steel', 6).line('M106,48L126,34', 'key', 8).both(circ(128, 32, 9), 'red', 5);
      p.both(poly([[-62, -92], [-76, -146], [76, -146], [62, -92]]), 'key', 6).fill(poly([[-46, -98], [-56, -134], [56, -134], [46, -98]]), 'grey');
      const body = rect(-84, -96, 168, 236, 14); p.both(body, 'key', 7);
      p.clip(body, () => { const r = rng(7); for (let i = 0; i < 260; i++) p.fill(circ(-84 + r() * 168, -96 + r() * 236, 1.7), '#ffffff2e'); });
      p.both(rect(-66, -88, 132, 22, 4), 'steel', 4);
      const x = p.x; x.save(); x.fillStyle = p.c('red'); x.font = '800 17px "Anek Latin",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SAY CHAI', 0, -75.5); x.restore();
      p.both(rect(-60, -58, 120, 186, 10), 'steel', 5);
      const lens = (y, r) => { p.both(circ(0, y, r), 'key', 5).line(circ(0, y, r - 7), 'paper', 3).fill(circ(0, y, r - 13), 'blue').fill(circ(0, y, (r - 13) * .55), 'key'); p.fill(leaf(-r * .42, y + 2, -r * .06, y - r * .46, r * .11, -5), 'paper').fill(circ(r * .22, y + r * .24, r * .07), 'pink'); };
      lens(-16, 36); lens(72, 48);
      p.mir(() => { p.fill(circ(49, 26, 5), 'key').fill(circ(49, 118, 5), 'key').fill(circ(49, -48, 5), 'key'); });
    }
  }
};
M.EMBLEM_IDS = Object.keys(E);

/* which disc colour sits best behind an emblem on this label */
const lum = h => { const n = parseInt(h.slice(1), 16), g = [n >> 16, n >> 8 & 255, n & 255].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * g[0] + .7152 * g[1] + .0722 * g[2]; };
const gap = (h, k) => { const n = parseInt(h.slice(1), 16), m = parseInt(k.slice(1), 16); return hypot((n >> 16) - (m >> 16), (n >> 8 & 255) - (m >> 8 & 255), (n & 255) - (m & 255)); };
M.lum = lum;
M.discFor = (id, way) => { const list = E[id] ? E[id].disc : ['c', 'b']; const pen = new Pen(null, way); return list.find(k => gap(pen.c(k), way.ground) > 90) || 'paper'; };
M.drawEmblem = (ctx, id, way, opt) => { const p = new Pen(ctx, way); (E[id] || E.tiger).draw(p, opt); };
})();
