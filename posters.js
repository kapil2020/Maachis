/* posters.js: what the match lights up. One picture for each moment of the year */
(() => {
'use strict';
const M = window.M, { Pen, circ, ell, rect, notch, leaf, sym, scallop, star, poly, rng, CAPS, POSTER } = M;
const { PI, sin, cos, min, max, round, floor } = Math, TAU = PI * 2;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = M.mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

const heart = (x, y, s) => `M${x},${y + 62 * s}C${x - 34 * s},${y + 34 * s} ${x - 78 * s},${y + 2 * s} ${x - 74 * s},${y - 34 * s}C${x - 70 * s},${y - 70 * s} ${x - 20 * s},${y - 74 * s} ${x},${y - 34 * s}C${x + 20 * s},${y - 74 * s} ${x + 70 * s},${y - 70 * s} ${x + 74 * s},${y - 34 * s}C${x + 78 * s},${y + 2 * s} ${x + 34 * s},${y + 34 * s} ${x},${y + 62 * s}Z`;
const flame = (p, x, y, s, inks = ['orange', 'yellow', 'paper'], w = 6) => p.at(x, y, s, 0, () => {
  p.both('M0,10C-34,10 -44,-20 -30,-52C-22,-72 -8,-84 0,-124C14,-92 40,-66 38,-28C36,0 22,10 0,10Z', inks[0], w).fill('M2,8C-20,8 -28,-12 -18,-34C-12,-48 -2,-58 2,-82C12,-60 28,-44 26,-18C24,0 16,8 2,8Z', inks[1]).fill('M3,8C-9,8 -13,-4 -8,-17C-5,-26 1,-32 3,-44C9,-32 17,-24 16,-10C15,2 10,8 3,8Z', inks[2]);
});
const cloud = (p, x, y, s, ink = 'paper') => p.at(x, y, s, 0, () => p.both('M-96,26C-124,24 -122,-14 -92,-14C-92,-48 -44,-60 -26,-34C-10,-66 46,-60 48,-22C84,-34 112,4 86,26Z', ink, 6 / s));
const mango = (p, s, ink = 'yellow') => { const one = 'M-6,-116C74,-128 128,-62 110,24C98,92 46,134 -18,128C-88,120 -112,64 -98,4C-88,-40 -58,-44 -50,-78C-44,-102 -30,-112 -6,-116Z'; p.at(0, 0, s, 0, () => { p.fill(one, ink).dots(one, ink === 'yellow' ? 'orange' : 'red', -70, -40, 120, 70, { gap: 12, r1: 6.4 }).line(one, 'key', 7 / s).fill(leaf(-68, 14, -46, 70, 9, -5), 'paper'); }); };

/* each picture is drawn around 0,0 in a space about 760 wide and 540 high */
const ART = M.WHENS = {
  any: { label: 'Any day now', short: 'Any day now', ways: ['say “five minutes” and actually mean it', 'reply to that message from October', 'find the good scissors', 'sleep before midnight, once', 'get the call you have been waiting for'],
    draw(p, bg) {
      p.rays(0, 30, 700, 26, bg.glow);
      p.mir(() => { for (const [a, r] of [[-.5, 214], [-.28, 226], [-.06, 226], [.16, 214]]) p.line(`M${cos(a) * r},${30 + sin(a) * r}L${cos(a) * (r + 46)},${30 + sin(a) * (r + 46)}`, 'paper', 11); });
      p.mir(() => p.both(leaf(84, 150, 142, 226, 15), 'key', 6));
      p.line('M0,-150V-196', 'key', 13).both(rect(-20, -214, 40, 26, 9), 'red', 6);
      p.mir(() => { p.at(92, -122, 1, .62, () => { p.both('M-62,14C-62,-52 62,-52 62,14Z', 'yellow', 7).line('M-70,16H70', 'key', 11).fill(leaf(-38, 0, -16, -28, 6, 3), 'paper'); }); });
      p.fill(circ(9, 44, 166), 'key').both(circ(0, 32, 164), 'red', 8).dots(circ(0, 32, 164), 'key', 0, 60, 150, 170, { gap: 12, r1: 5 }).both(circ(0, 32, 128), 'paper', 7);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 108 : 98; p.line(`M${sin(a) * l},${32 - cos(a) * l}L${sin(a) * 117},${32 - cos(a) * 117}`, 'key', i % 3 ? 6 : 11); }
      p.at(0, 32, 1, -.1, () => p.both(leaf(0, 16, 0, -100, 10), 'key', 2)).at(0, 32, 1, -.56, () => p.both(leaf(0, 14, 0, -72, 12), 'key', 2)).both(circ(0, 32, 13), 'yellow', 6);
      p.mir(() => p.fill(ell(56, 74, 20, 12), 'pink')).line('M-30,78Q0,104 30,78', 'key', 7);
    } },
  val: { label: 'By Valentine’s Day', short: 'Valentine’s', ways: ['buy yourself the flowers', 'go on one date that is not a podcast', 'delete that number, for real this time', 'be told you are loved, before coffee', 'stop checking who viewed your story'],
    draw(p, bg) {
      for (let i = 5; i > 0; i--) p.fill(heart(0, -46, 1.1 + i * 1.02), i % 2 ? bg.glow : bg.ink);
      p.line('M-380,196C-200,166 180,214 390,176', 'key', 26).line('M-380,196C-200,166 180,214 390,176', 'brown', 14);
      for (const [a, b, c, d, k] of [[-300, 184, -352, 128, 'green'], [-268, 180, -244, 236, 'leaf'], [292, 190, 350, 134, 'green'], [262, 194, 246, 250, 'leaf'], [10, 190, 44, 238, 'green'], [-18, 188, -58, 232, 'leaf']]) p.both(leaf(a, b, c, d, 15, 4), k, 5);
      for (const s of [1, -1]) { p.x.save(); p.x.scale(s, 1); p.at(-172, 92, 1.18, 0, () => {
        const body = 'M-26,-112C-10,-148 46,-146 56,-106C62,-78 60,-40 50,-6C38,42 6,76 -34,98L-84,190L-112,184C-102,140 -94,104 -86,70C-80,10 -60,-60 -26,-112Z';
        p.fill(body, 'green').dots(body, 'leaf', 40, -60, -60, 90, { gap: 9, r1: 5 }).line(body, 'key', 6);
        const w = 'M-34,-46C10,-54 28,-18 14,24C-2,62 -44,88 -88,118C-94,58 -80,-18 -34,-46Z'; p.both(w, 'leaf', 6).clip(w, () => { for (let i = 0; i < 4; i++) p.line(`M${-60 + i * 4},${-6 + i * 28}Q${-20},${16 + i * 26} ${22},${-6 + i * 24}`, 'lime', 5); });
        p.line('M-36,-84Q8,-62 57,-82', 'red', 9); p.both('M48,-124C88,-130 98,-94 74,-68C73,-88 62,-94 52,-96Z', 'red', 6); p.both(circ(24, -110, 12), 'paper', 4).fill(circ(27, -110, 6), 'key').line('M6,78V92M24,66V86', 'orange', 10);
      }); p.x.restore(); }
      p.fill(heart(6, -92, 1.02), 'key').both(heart(0, -100, 1), 'red', 7).fill(leaf(-46, -134, -56, -100, 8, -3), 'paper');
      for (const [x, y, s] of [[-300, -190, .26], [300, -196, .3], [-92, -214, .2], [96, -216, .18]]) p.both(heart(x, y, s), 'paper', 4.5);
    } },
  holi: { label: 'By Holi', short: 'Holi', ways: ['ruin a perfectly good white kurta', 'say yes to the trip', 'forgive someone who asked nicely', 'dance on a table you do not own', 'meet your next favourite person'],
    draw(p, bg) {
      const r = rng(11), col = ['rani', 'yellow', 'green', 'sky', 'orange', 'pink'];
      const splat = (x, y, s, ink, seed) => { const q = rng(seed), n = 13; let d = ''; const pt = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = s * (.62 + q() * .62); pt.push([x + cos(a) * k, y + sin(a) * k]); } for (let i = 0; i < n; i++) { const a = pt[i], b = pt[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += i ? `Q${a[0]},${a[1]} ${m[0]},${m[1]}` : `M${m[0]},${m[1]}`; } d += `Q${pt[0][0]},${pt[0][1]} ${(pt[0][0] + pt[1][0]) / 2},${(pt[0][1] + pt[1][1]) / 2}Z`; p.fill(d, ink); for (let i = 0; i < 11; i++) { const a = q() * TAU, l = s * (1 + q() * .75); p.fill(circ(x + cos(a) * l, y + sin(a) * l, 3 + q() * s * .09), ink); } };
      splat(-210, -110, 150, 'rani', 3); splat(196, -140, 156, 'yellow', 8); splat(-20, -190, 116, 'sky', 21); splat(300, 60, 104, 'green', 5); splat(-318, 90, 96, 'orange', 14); splat(40, -40, 128, 'pink', 30);
      p.fill(ell(6, 214, 330, 62), 'key').both(ell(0, 200, 326, 60), 'steel', 8).both(ell(0, 188, 284, 44), 'grey', 5);
      const cone = (x, y, s, ink, sh) => p.at(x, y, s, 0, () => { const c = 'M-84,0C-60,-62 -22,-132 0,-140C22,-132 60,-62 84,0C50,24 -50,24 -84,0Z'; p.fill(c, ink).dots(c, sh, -10, -60, 84, 10, { gap: 10, r1: 5.4 }).line(c, 'key', 7 / s); });
      cone(-176, 160, 1.02, 'green', 'leaf'); cone(176, 160, 1.02, 'orange', 'red'); cone(-92, 188, 1.12, 'yellow', 'orange'); cone(94, 188, 1.12, 'sky', 'blue'); cone(0, 206, 1.34, 'rani', 'key');
      p.at(214, -34, 1, -.7, () => { p.both(rect(-30, -26, 190, 52, 10), 'teal', 7).both(rect(-62, -15, 34, 30, 5), 'yellow', 6).line('M160,0H214', 'key', 15).both(rect(208, -28, 16, 56, 7), 'red', 6); for (const x of [10, 50, 90, 130]) p.line(`M${x},-22V22`, 'yellow', 5); });
      for (let i = 0; i < 30; i++) p.fill(circ(-360 + r() * 720, -270 + r() * 330, 2 + r() * 6), col[floor(r() * 6)]);
    } },
  mango: { label: 'Before the mangoes run out', short: 'Mango season', ways: ['eat eleven in one sitting', 'go home for longer than a weekend', 'learn the recipe she never writes down', 'take one whole afternoon off', 'have mangoes with me, over the sink'],
    draw(p, bg) {
      p.rays(0, -300, 900, 34, bg.glow);
      p.line('M-400,-206C-220,-236 -40,-160 130,-206C240,-234 330,-214 410,-250', 'key', 36).line('M-400,-206C-220,-236 -40,-160 130,-206C240,-234 330,-214 410,-250', 'brown', 22);
      const lf = [[-300, -214, -380, -96, 'leaf'], [-262, -218, -214, -92, 'green'], [-120, -194, -190, -70, 'leaf'], [-60, -188, 10, -78, 'green'], [96, -200, 34, -262, 'leaf'], [150, -208, 238, -96, 'green'], [262, -222, 372, -130, 'leaf'], [312, -228, 288, -96, 'green'], [-210, -214, -290, -268, 'green'], [-20, -186, -80, -262, 'green'], [210, -220, 160, -280, 'leaf']];
      for (const [a, b, c, d, k] of lf) p.both(leaf(a, b, c, d, 27, 6), k, 6).line(`M${a},${b}L${a * .15 + c * .85},${b * .15 + d * .85}`, 'key', 4);
      for (const [x, y, s, t, k] of [[-256, 86, .92, -.1, 'orange'], [262, 60, .9, .14, 'orange'], [8, 104, 1.24, .02, 'yellow']]) { p.line(`M${x * .92 - 10},-200Q${x - 26},-120 ${x - 8 * s},${y - 112 * s}`, 'key', 13).line(`M${x * .92 - 10},-200Q${x - 26},-120 ${x - 8 * s},${y - 112 * s}`, 'leaf', 6); p.x.save(); p.x.translate(x, y); p.x.rotate(t); mango(p, s, k); p.x.restore(); }
    } },
  rain: { label: 'By the first rain', short: 'First rain', ways: ['hand in that resignation', 'have a home that is properly yours', 'finally fix the umbrella', 'be somewhere with hills', 'get the window seat, every single time'],
    draw(p, bg) {
      const r = rng(4); p.x.save(); p.x.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = -430 + r() * 860, y = -290 + r() * 480, l = 26 + r() * 40; p.line(`M${x},${y}l${-l * .36},${l}`, i % 3 ? bg.glow : 'paper', 6); } p.x.restore();
      cloud(p, -262, -208, 1.3); cloud(p, 262, -196, 1.16, 'steel'); cloud(p, 30, -246, 1.1, 'steel');
      p.fill('M-420,176Q-370,146 -320,176T-220,176T-120,176T-20,176T80,176T180,176T280,176T380,176T480,176V330H-420Z', 'blue').line('M-420,176Q-370,146 -320,176T-220,176T-120,176T-20,176T80,176T180,176T280,176T380,176T480,176', 'key', 7).line('M-420,216Q-370,190 -320,216T-220,216T-120,216T-20,216T80,216T180,216T280,216T380,216T480,216M-420,252Q-370,228 -320,252T-220,252T-120,252T-20,252T80,252T180,252T280,252T380,252T480,252', 'sky', 7);
      p.at(-62, 20, 1.02, -.14, () => {
        p.line('M0,-20V150C0,190 54,190 54,152', 'key', 20).line('M0,-20V150C0,190 54,190 54,152', 'orange', 9);
        const pts = [-250, -150, -50, 50, 150, 250], ink = ['rani', 'yellow', 'red', 'yellow', 'rani'], top = [0, -206];
        for (let i = 0; i < 5; i++) { const a = pts[i], b = pts[i + 1], d = `M${top}Q${a * .82},${-150 - (250 - Math.abs(a)) * .16} ${a},-12Q${(a + b) / 2},-50 ${b},-12Q${b * .82},${-150 - (250 - Math.abs(b)) * .16} ${top}Z`; p.both(d, ink[i], 7); }
        p.dots('M0,-206Q205,-150 250,-12L50,-12Z', 'key', 90, -90, 250, -10, { gap: 12, r1: 5 }); p.line('M0,-206V-232', 'key', 13);
      });
      p.at(212, 142, 1.12, .07, () => { p.fill(poly([[-104, 8], [112, 8], [76, 62], [-62, 62]]), 'key').both(poly([[-46, 2], [0, -84], [48, 2]]), 'paper', 6).both(poly([[-108, -8], [-46, 6], [0, 2], [48, 6], [108, -8], [70, 54], [-68, 54]]), 'paper', 6).line('M0,-84V2M-84,20H84M-76,34H76', 'key', 3.4).fill(poly([[0, -80], [44, 0], [0, 0]]), 'pink').line(poly([[-46, 2], [0, -84], [48, 2]]), 'key', 6); });
    } },
  bday: { label: 'On your birthday', short: 'Their birthday', ways: ['pretend you did not want a fuss', 'have everyone you like at one table', 'feel younger than last year', 'get the thing you hinted at in June', 'cry a little, the good kind'],
    draw(p, bg) {
      p.rays(0, 60, 760, 28, bg.glow);
      const r = rng(9), cs = ['rani', 'yellow', 'teal', 'orange', 'pink', 'paper']; for (let i = 0; i < 46; i++) { const x = -390 + r() * 780, y = -230 + r() * 420; p.at(x, y, 1, r() * 6, () => i % 3 ? p.fill(rect(-9, -4, 18, 8, 2), cs[i % 6]) : p.fill(circ(0, 0, 6), cs[i % 6])); }
      p.line('M-420,-256Q-200,-160 0,-236Q200,-160 420,-256', 'key', 6); for (let i = 0; i < 13; i++) { const x = -372 + i * 62, y = -256 + 60 * Math.abs(sin((x + 420) / 420 * PI)) + 4; p.both(poly([[x - 24, y], [x + 24, y + 2], [x, y + 50]]), cs[i % 5], 5); }
      p.fill(ell(8, 226, 262, 32), 'key').both(ell(0, 214, 258, 32), 'steel', 7);
      const tier = (y, w, h, ink, sh, drip) => { const b = `M${-w},${y}V${y + h}Q0,${y + h + 30} ${w},${y + h}V${y}Z`; p.fill(b, ink).dots(b, sh, 0, y, w, y + h, { gap: 12, r1: 5 }).line(b, 'key', 7); let d = `M${-w},${y}`; const n = round(w / 21), st = 2 * w / n; for (let i = 0; i < n; i++) { const l = [26, 44, 20, 36, 28, 50, 22][i % 7]; d += `V${y + l}a${st / 2},${st / 2} 0 0 0 ${st},0`; if (i < n - 1) d += `V${y + 14}`; } d += `V${y}Q0,${y - 34} ${-w},${y}Z`; p.both(d, drip, 6.5); };
      tier(92, 196, 104, 'rani', 'key', 'paper'); tier(-24, 134, 96, 'yellow', 'orange', 'rani');
      for (const x of [-150, -90, -30, 30, 90, 150]) p.both(circ(x, 172 + (1 - (x / 196) ** 2) * 14, 11), 'yellow', 5);
      for (const [x, y, k] of [[-86, -44, 'teal'], [-43, -52, 'paper'], [0, -56, 'red'], [43, -52, 'paper'], [86, -44, 'teal']]) { p.both(rect(x - 9, y - 66, 18, 74, 4), k, 5.5).line(`M${x - 7},${y - 18}L${x + 7},${y - 30}M${x - 7},${y - 40}L${x + 7},${y - 52}`, k === 'paper' ? 'rani' : 'paper', 5); flame(p, x, y - 72, .44, ['orange', 'yellow', 'paper'], 11); }
    } },
  diwali: { label: 'By Diwali', short: 'Diwali', ways: ['be in the same city as me', 'win at teen patti, loudly', 'have good news and tell me first', 'be back home with the lights on', 'have a year you would repeat'],
    draw(p, bg) {
      const ring = (n, r, l, w, ink, o = 0) => { for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU; p.both(leaf(cos(a) * r, -20 + sin(a) * r, cos(a) * (r + l), -20 + sin(a) * (r + l), w), ink, 4.5); } };
      p.rays(0, -20, 760, 48, bg.glow);
      ring(24, 214, 92, 24, 'rani'); ring(24, 204, 66, 17, 'yellow', .5); p.both(scallop(0, -20, 206, 30, 1.05), 'teal', 5); ring(18, 136, 62, 24, 'orange'); p.both(circ(0, -20, 138), 'paper', 5).fill(circ(0, -20, 128), 'red'); for (let i = 0; i < 30; i++) p.fill(circ(cos(i / 30 * TAU) * 172, -20 + sin(i / 30 * TAU) * 206 * .98 * 0 + sin(i / 30 * TAU) * 172 - 20, 0), 'paper');
      const diya = (x, y, s) => p.at(x, y, s, 0, () => {
        flame(p, 4, -26, 1.62, ['orange', 'yellow', 'paper'], 5);
        const b = 'M-156,-26C-150,78 -72,112 0,112C78,112 150,72 186,-44C150,-20 90,-10 0,-10C-80,-10 -130,-16 -156,-26Z'; p.fill(b, 'rust').dots(b, 'key', 10, 0, 150, 90, { gap: 12, r1: 5 }).line(b, 'key', 7 / Math.sqrt(s));
        p.line('M-138,14Q0,58 158,0', 'yellow', 9); for (let i = 0; i < 9; i++) { const t = i / 8, X = -112 + t * 240; p.both(circ(X, 54 + sin(t * PI) * 22 - t * 10, 9), i % 2 ? 'paper' : 'yellow', 4); }
        p.both('M-156,-26C-120,-44 -60,-48 0,-48C70,-48 140,-48 186,-44C150,-20 90,-10 0,-10C-80,-10 -130,-16 -156,-26Z', 'brown', 6);
      });
      diya(-8, 104, 1.16); for (const s of [-1, 1]) { diya(s * 292, 196, .42); }
    } },
  trip: { label: 'On our next trip', short: 'Our next trip', ways: ['pack seven shoes and wear one', 'lose the tickets, find them, blame me', 'finally see the mountains', 'let me pick the playlist', 'miss a train and love it'],
    draw(p, bg) {
      for (let i = 0; i < 6; i++) p.fill(circ(0, 96, 330 - i * 44), i % 2 ? 'yellow' : 'orange');
      p.fill('M-420,130L-262,-60L-176,40L-86,-86L40,96L150,-46L262,74L330,-6L430,120V300H-420Z', 'teal').line('M-420,130L-262,-60L-176,40L-86,-86L40,96L150,-46L262,74L330,-6L430,120', 'key', 7);
      for (const [x, y, s] of [[-262, -60, 1], [-86, -86, 1.1], [150, -46, 1]]) p.at(x, y, s, 0, () => p.both(poly([[0, 0], [-32, 40], [-14, 34], [0, 50], [16, 34], [34, 46]]), 'paper', 5));
      p.fill('M-420,196Q-200,130 40,190T430,176V320H-420Z', 'green').line('M-420,196Q-200,130 40,190T430,176', 'key', 7);
      p.line('M-70,-46C-70,-102 70,-102 70,-46', 'key', 30).line('M-70,-46C-70,-102 70,-102 70,-46', 'brown', 15);
      const b = rect(-206, -44, 412, 264, 34); p.at(9, 11, 1, 0, () => p.fill(b, 'key')); p.fill(b, 'rani').dots(b, 'key', 0, 20, 210, 230, { gap: 13, r1: 5 }).line(b, 'key', 8);
      p.mir(() => { p.both(rect(104, -46, 38, 268, 2), 'brown', 6).both(rect(98, 32, 50, 40, 6), 'yellow', 6); });
      p.at(-26, 44, 1, -.12, () => { p.both(circ(0, 0, 56), 'paper', 6).line(circ(0, 0, 46), 'red', 4); p.both('M-34,8L36,-20C44,-22 44,-12 38,-8L12,4L-4,28L-12,26L-6,10L-22,14L-32,20Z', 'blue', 4); });
      p.at(48, 142, 1, .1, () => { p.both(poly([[-60, -34], [62, -6], [-60, 26]]), 'yellow', 6).line('M-66,-46V46', 'key', 8); });
      p.at(-46, 164, 1, .16, () => p.both(scallop(0, 0, 30, 12, 1.1), 'teal', 5).fill(star(0, 0, 18), 'paper'));
      p.at(52, 34, 1, -.1, () => p.both(rect(-34, -22, 68, 46, 3), 'sky', 5).fill(poly([[-30, 20], [-8, -8], [8, 8], [18, -2], [32, 20]]), 'green').fill(circ(20, -10, 6), 'yellow'));
    } },
  year: { label: 'Before the year is out', short: 'By year end', ways: ['laugh about this one', 'be exactly this loved, but better rested', 'finish something you started', 'surprise yourself, twice', 'read this again and grin'],
    draw(p, bg) {
      for (const [r, k] of [[420, .2], [330, .42], [240, .66]]) p.fill(circ(20, -60, r), mix(bg.ink, M.way('neel').b, k));
      const r = rng(17); for (let i = 0; i < 34; i++) { const x = -390 + r() * 780, y = -270 + r() * 360; p.fill(star(x, y, 5 + r() * 12, 4, .3), i % 3 ? 'paper' : 'yellow'); }
      p.at(14, -44, 1.24, -.16, () => { const m = 'M44,-128C-62,-150 -148,-74 -146,14C-144,104 -58,156 34,134C-16,112 -40,76 -42,44C-28,42 -10,36 -4,24C-18,18 -20,6 -10,-2C-22,-8 -30,-16 -30,-26C-22,-68 2,-104 44,-128Z'; p.fill(m, 'yellow').dots(m, 'orange', -30, 0, -150, 40, { gap: 11, r1: 6 }).line(m, 'key', 7); p.line('M-74,-26Q-58,-12 -42,-24', 'key', 7).line('M-70,-20L-76,-10M-58,-15L-60,-4', 'key', 4.5).line('M-52,58Q-34,64 -20,50', 'key', 6).fill(ell(-82, 26, 18, 13), 'pink'); });
      p.fill('M-420,150Q-260,70 -100,140T200,130T440,120V320H-420Z', 'blue').line('M-420,150Q-260,70 -100,140T200,130T440,120', 'key', 7);
      p.fill('M-420,214Q-200,150 40,206T440,190V330H-420Z', 'teal').line('M-420,214Q-200,150 40,206T440,190', 'key', 7);
      p.at(226, 130, 1, 0, () => { p.both(rect(-62, -20, 124, 92), 'paper', 7).both(poly([[-86, -14], [0, -82], [86, -14]]), 'red', 7).both(rect(-34, 8, 34, 34, 2), 'yellow', 6).line('M-17,8V42M-34,25H0', 'key', 4).both(rect(20, 14, 28, 58, 2), 'brown', 6); p.line('M40,-62V-92', 'key', 15).line('M44,-108C70,-126 30,-146 58,-168C78,-184 50,-200 64,-218', 'key', 15).line('M44,-108C70,-126 30,-146 58,-168C78,-184 50,-200 64,-218', 'paper', 7); });
      for (const [x, y, s] of [[-310, 176, 1], [-250, 196, .78], [92, 206, .74]]) p.at(x, y, s, 0, () => { p.line('M0,30V10', 'key', 14); p.both(poly([[-40, 16], [0, -46], [40, 16]]), 'green', 6).both(poly([[-32, -18], [0, -76], [32, -18]]), 'green', 6); });
    } },
};
M.WHEN_IDS = Object.keys(ART);

/* English sentences start with "you will"; other scripts bring their own grammar */
M.lead = t => /[^\u0000-\u024F\u2000-\u2BFF\uFE00-\uFE0F\u{1F000}-\u{1FAFF}]/u.test(t || '') ? '' : 'you will';
M.line = t => (M.lead(t) ? M.lead(t) + ' ' : '') + t;

/* wrap to the largest size that fits a box */
const layout = M.layout = (x, text, fam, weight, stretch, w, h, big, small, lh = 1) => {
  const words = text.trim().split(/\s+/);
  for (let s = big; ; s -= 2) {
    M.setFont(x, s, fam, weight, stretch); const lines = []; let line = '', ok = true;
    for (const word of words) { if (x.measureText(word).width > w) ok = false; const t = line ? line + ' ' + word : word; if (line && x.measureText(t).width > w) { lines.push(line); line = word; } else line = t; }
    lines.push(line);
    if ((ok && lines.length * s * lh <= h) || s <= small) {
      /* even out the last line so no word is left alone */
      if (lines.length > 1) { let lo = w * .55, hi = w; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; let n = 1, l = '', bad = false; for (const word of words) { if (x.measureText(word).width > m) bad = true; const t = l ? l + ' ' + word : word; if (l && x.measureText(t).width > m) { n++; l = word; } else l = t; } if (bad || n > lines.length) lo = m; else hi = m; } const out = []; let l = ''; for (const word of words) { const t = l ? l + ' ' + word : word; if (l && x.measureText(t).width > hi) { out.push(l); l = word; } else l = t; } out.push(l); return { size: s, lines: out }; }
      return { size: s, lines };
    }
  }
};

/* the poster: 900 by 1200 units */
const near = (a, b) => { const p = hex(a), q = hex(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const AVOID = { any: '#E0312B', mango: '#FFC72C', diwali: '#E0312B', trip: '#FF8A1F', rain: '#2350D2', bday: '#FFC72C', val: '#1E9E57', holi: '#FFC72C' };
M.posterInk = (way, i, when) => { const all = [way.b, way.field, way.a, way.ground], bad = AVOID[when], turn = all.map((_, k) => all[(i + k) % 3 + (k > 2 ? 1 : 0)] || way.b); const g = turn.find(c => !bad || near(c, bad) > 105) || way.b, q = M.lum(g) > .5 ? way.key : '#ffffff'; return { ink: g, glow: mix(g, q, .13) }; };
M.drawPoster = (ctx, W, H, d) => {
  const way = M.way(d.way), x = ctx, p = new Pen(x, way), bg = M.posterInk(way, d.i || 0, d.when), art = ART[d.when] || ART.any;
  x.save(); x.setTransform(W / 900, 0, 0, H / 1200, 0, 0);
  p.fill(rect(0, 0, 900, 1200), 'paper').fill(rect(18, 18, 864, 1164, 4), 'key').fill(rect(30, 30, 840, 1140, 2), 'c');
  for (let i = 0; i < 40; i++) for (const y of [50, 1150]) p.fill(circ(60 + i * 20, y, 4.6), 'key'); for (let i = 1; i < 55; i++) for (const q of [50, 850]) p.fill(circ(q, 50 + i * 20, 4.6), 'key');
  const field = notch(70, 70, 760, 1060, 44); p.fill(field, bg.ink);
  p.clip(field, () => { x.save(); x.beginPath(); x.rect(70, 70, 760, 588); x.clip(); x.translate(450, 366); art.draw(p, bg); x.restore(); });
  p.fill('M70,652H830V1086A44,44 0 0 0 786,1130H114A44,44 0 0 0 70,1086Z', 'key');
  p.line('M70,652H830', 'c', 7); p.line(field, 'key', 7);
  /* when */
  const label = d.custom || art.label, fs = M.fit(x, label, CAPS, 800, 'condensed', 560, 66, 24); M.setFont(x, fs, CAPS, 800, 'condensed'); const lw = max(300, x.measureText(label).width + 96), ly = 652;
  for (const s of [1, -1]) { x.save(); x.translate(450, 0); x.scale(s, 1); p.both(poly([[lw / 2 - 26, ly - 26], [lw / 2 + 52, ly - 26], [lw / 2 + 28, ly + 14], [lw / 2 + 52, ly + 54], [lw / 2 - 26, ly + 54]]), 'rani', 6).fill(poly([[lw / 2 - 26, ly + 44], [lw / 2, ly + 44], [lw / 2 - 26, ly + 62]]), 'key'); x.restore(); }
  p.both(rect(450 - lw / 2, ly - 46, lw, 90, 3), 'paper', 6.5); M.text(p, label, 450, ly + fs * .34, fs);
  /* what */
  const lead = M.lead(d.text), y0 = lead ? 790 : 750, room = 1096 - y0; if (lead) M.text(p, lead, 450, 768, 42, { weight: 600, stretch: 'normal', ink: 'c' });
  const k = lead ? .98 : 1.12, t = layout(x, d.text || '', POSTER, 400, '', 640, room, 122, 34, k), lh = t.size * k, top = y0 + (room - t.lines.length * lh) / 2; M.setFont(x, t.size, POSTER); x.fillStyle = way.paper; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  if (d.ghost) x.globalAlpha = .42; t.lines.forEach((l, i) => x.fillText(l, 450, top + lh * i + t.size * .8)); x.globalAlpha = 1;
  x.restore(); M.grain(x, W, H, .9);
};
})();
