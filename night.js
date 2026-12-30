/* night.js: the last scene. Two terraces, two cities, one sky */
(() => {
'use strict';
const M = window.M, { Pen, circ, ell, rect, notch, leaf, sym, scallop, star, poly, rng, CAPS, mix } = M;
const { PI, sin, cos, min, max, round, floor } = Math, TAU = PI * 2;

/* the rocket: nose up, base at 0,0 */
M.drawRocket = (p, year, burnt) => {
  p.line('M0,-20V64', 'key', 13).line('M0,-20V64', 'tan', 6);
  const b = rect(-22, -118, 44, 112, 5); p.both(b, 'yellow', 6).clip(b, () => { for (let i = -1; i < 7; i++) p.fill(poly([[-30, -128 + i * 34], [30, -150 + i * 34], [30, -134 + i * 34], [-30, -112 + i * 34]]), 'rani'); }).line(b, 'key', 6);
  p.both(rect(-26, -78, 52, 32, 3), 'paper', 5); M.text(p, String(year || 2027), 0, -54, 24);
  p.both(sym([0, -176], [18, -160, 30, -136, 34, -118], [0, -118]), 'red', 6).fill(leaf(-8, -128, -2, -156, 4), 'paper');
  p.mir(() => p.both('M22,-34L44,2L22,-6Z', 'teal', 5));
  if (!burnt) p.line('M0,-6C-2,14 16,12 14,30', 'key', 8).line('M0,-6C-2,14 16,12 14,30', 'paper', 3.4);
};

/* the two of you. looks = hair, skin, clothes */
M.SKIN = ['#F3CDA5', '#DFA56F', '#B97A4C', '#7C4B30']; M.CLOTH = ['rani', 'yellow', 'teal', 'orange', 'green', 'blue']; M.HAIR = ['Short', 'Long', 'Bun', 'Curls', 'Turban', 'Scarf', 'Beard', 'Bald'];
M.PAIR = '010311'; M.looks = (pair, them) => { const q = /^[0-7][0-3][0-5][0-7][0-3][0-5]$/.test(pair || '') ? pair : M.PAIR; return (them ? q.slice(3) : q.slice(0, 3)).split('').map(Number); };
M.person = (p, [hair, skin, cloth], o = {}) => { /* about 100 tall, feet at 0,0, facing right */
  const sk = M.SKIN[skin], top = M.CLOTH[cloth], legs = cloth === 5 ? 'paper' : cloth % 2 ? 'blue' : 'paper', wrap = cloth === 3 ? 'rani' : 'orange';
  p.both('M-13,-40L-15,0H-3L0,-28L4,0H16L13,-40Z', legs, 4); p.both('M-17,-34C-20,-62 -14,-74 0,-74C14,-74 20,-62 17,-34Q0,-26 -17,-34Z', top, 4).line('M0,-70V-52', 'key', 2.4);
  if (o.up) p.line('M13,-66C24,-74 30,-88 32,-104', 'key', 13).line('M13,-66C24,-74 30,-88 32,-104', top, 6.5).both(circ(32, -106, 5.5), sk, 2.6).line('M-14,-64C-24,-54 -24,-44 -18,-36', 'key', 12).line('M-14,-64C-24,-54 -24,-44 -18,-36', top, 6);
  else p.line('M-14,-64C-28,-60 -30,-50 -20,-46M14,-64C22,-54 14,-46 4,-48', 'key', 12).line('M-14,-64C-28,-60 -30,-50 -20,-46M14,-64C22,-54 14,-46 4,-48', top, 6);
  p.at(0, -88, 1, o.tilt || 0, () => {
    if (hair === 1) p.fill('M-15,-4C-19,8 -17,24 -20,34C-10,38 2,34 2,22L0,0Z', 'key'); if (hair === 2) p.both(circ(-10, -16, 7.5), 'key', 2); if (hair === 3) for (const [x, y, r] of [[-15, 3, 7], [-17, -7, 7.5], [-10, -16, 8]]) p.fill(circ(x, y, r), 'key');
    p.both(circ(0, 0, 14), sk, 4); if (hair !== 5 && hair !== 4) p.both(circ(-6.500, 1, 2.3), sk, 1.8);
    if (hair === 0 || hair === 6) p.fill('M-15.500,1C-19,-22 17,-24 15.500,-4C9,-9 0,-10 -5,-8C-7,-4 -8,0 -9,3Z', 'key'); if (hair === 1 || hair === 2) p.fill('M-15.500,4C-19,-22 17,-24 15.500,-3C8,-6 0,-12 -4,-11C-6,-5 -10,0 -10,6Z', 'key');
    if (hair === 3) for (const [x, y, r] of [[-1, -17, 8], [8, -14, 7], [14, -7, 5]]) p.fill(circ(x, y, r), 'key');
    if (hair === 4) p.both('M-16,-1C-23,-27 21,-31 17,-5C8,-11 -5,-11 -16,-1Z', wrap, 3.4).line('M-13,-8Q2,-21 15,-11M-8,-15Q4,-24 12,-18', 'key', 2.4).fill('M-8,3C-7,17 10,19 13,5C8,9 0,8 -8,3Z', 'key');
    if (hair === 5) p.both('M-17,10C-23,-23 15,-28 15,-7C6,-12 -5,-4 -4,8C-3,15 6,17 11,13L12,24C-4,31 -21,26 -17,10Z', wrap, 3.4);
    if (hair === 6) p.fill('M-8,3C-7,18 10,20 13.500,5C8,8 0,8 -8,3Z', 'key'); if (hair === 7) p.line('M-6,-9Q0,-12 5,-10', '#ffffff99', 2.4);
    p.line('M4,0v1.600M10.500,0v1.600', 'key', 3.2); if (hair === 4 || hair === 6) p.line('M4,9Q7,11 10,8.500', 'paper', 2.2); else p.line('M3,6.500Q7,10.500 10.500,6', 'key', 2.4); p.fill(circ(1, 5, 2), '#E6326E55');
  });
};

/* paints the still parts and returns where the rocket stands */
M.drawNight = (ctx, W, H, d) => {
  const way = M.way(d.way), x = ctx, p = new Pen(x, way), r = rng(26), tall = H > W, w = W, h = H, u = tall ? w / 390 : min(w / 1100, h / 640), year = d.year || 2027;
  p.mis = u * .6; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  const cx = w * .5, by = h * (tall ? .9 : 1.02), R = Math.hypot(w * .5, by) * 1.02;
  x.fillStyle = mix(way.key, '#05030f', .35); x.fillRect(0, 0, w, h);
  for (let i = 1; i <= 7; i++) { x.fillStyle = mix(way.key, way.dusk, Math.pow(i / 7, 1.35)); x.beginPath(); x.ellipse(cx, by, R * (1 - i * .118) * (tall ? .98 : 1), R * (1 - i * .118), 0, 0, TAU); x.fill(); }
  const n = round(w * h / (5200 * u * u)); for (let i = 0; i < n; i++) { const a = r() * w, b = r() * h * .7, s = (1.4 + r() * r() * 7) * u; if (Math.abs(a / w - .5) < (tall ? .4 : .24) && b > h * .1 && b < h * (tall ? .42 : .5) && s > 2.6 * u) continue; p.fill(star(a, b, s, 4, .28), i % 4 ? 'paper' : 'c'); }
  if (d.moon !== 0) p.at(w * (tall ? .86 : .87), h * (tall ? .605 : .3), u * .8, .3, () => p.fill('M10,-34A36,36 0 1 0 34,16A30,30 0 1 1 10,-34Z', 'c'));

  /* the towns far off */
  const far = (y, ink, sc, seed) => { const q = rng(seed); let a = -20; while (a < w + 20) { const bw = (26 + q() * 40) * u * sc, bh = (24 + q() * 64) * u * sc, t = q(), top = y - bh; x.fillStyle = ink; x.fillRect(a, top, bw + 1, h - top);
    if (t < .2) { x.beginPath(); x.arc(a + bw / 2, top, bw * .36, PI, 0); x.fill(); x.fillRect(a + bw / 2 - u, top - bw * .36 - 9 * u, 2 * u, 10 * u); } else if (t < .34) { x.beginPath(); x.moveTo(a, top); x.lineTo(a + bw / 2, top - 22 * u * sc); x.lineTo(a + bw, top); x.fill(); } else if (t < .5) { x.fillRect(a + bw * .3, top - 12 * u * sc, bw * .34, 13 * u * sc); } else if (t < .62) { x.fillRect(a + bw * .5, top - 26 * u * sc, 1.6 * u, 27 * u * sc); x.fillRect(a + bw * .5 - 6 * u, top - 20 * u * sc, 13 * u, 1.4 * u); }
    for (let i = 0; i < bw * bh / (190 * u * u); i++) if (q() < .5) { x.fillStyle = q() < .7 ? way.c : way.paper; x.globalAlpha = .75; x.fillRect(a + 4 * u + floor(q() * (bw - 9 * u) / (6 * u)) * 6 * u, top + 6 * u + floor(q() * bh / (8 * u)) * 8 * u, 2.6 * u, 3.6 * u); x.globalAlpha = 1; }
    a += bw + (q() < .16 ? 8 * u : 0); } };
  const base = tall ? .885 : .93; far(h * base, mix(way.key, way.dusk, .52), .8, 41); far(h * (base + .035), mix(way.key, way.dusk, .28), 1, 12);

  /* two terraces */
  const L = { x: 0, w: w * (tall ? .5 : .36), y: h * (tall ? .855 : .83) }, Q = { x: w * (tall ? .6 : .68), w: w * (tall ? .4 : .32), y: h * (tall ? .825 : .78) };
  /* a string of bulbs from one to the other */
  const s0 = [L.x + L.w * .16, L.y - 62 * u], s1 = [Q.x + Q.w * .78, Q.y - 66 * u], sag = (tall ? 46 : 70) * u, wire = t => [s0[0] + (s1[0] - s0[0]) * t, s0[1] + (s1[1] - s0[1]) * t + sin(t * PI) * sag];
  p.line(`M${s0[0]},${s0[1]}V${L.y}M${s1[0]},${s1[1]}V${Q.y}`, 'key', 4 * u); x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(...wire(i / 40)); x.strokeStyle = way.key; x.lineWidth = 2.2 * u; x.stroke();
  for (let i = 1, m = tall ? 13 : 26; i < m; i++) { const [a, b] = wire(i / m), k = ['yellow', 'pink', 'sky', 'orange'][i % 4]; x.fillStyle = p.c(k); x.globalAlpha = .22; x.beginPath(); x.arc(a, b + 7 * u, 9 * u, 0, TAU); x.fill(); x.globalAlpha = 1; p.at(a, b, u, 0, () => p.fill(ell(0, 7, 4.2, 5.4), k).fill(rect(-2, -1, 4, 4), 'key')); }

  const block = (b, ink, sign, sub, flip) => {
    x.save(); x.beginPath(); x.rect(b.x - 4, 0, b.w + 8, h); x.clip();
    p.fill(rect(b.x - 8 * u * (flip ? 0 : 1), b.y, b.w + 8 * u, h - b.y + 8), 'key');
    p.fill(rect(b.x - (flip ? 0 : 8 * u), b.y + 5 * u, b.w + 8 * u - (flip ? 0 : 5 * u) + (flip ? 0 : 0), h - b.y), ink);
    const m = floor(b.w / (17 * u)); for (let i = 0; i <= m; i++) p.fill(rect(b.x + (i * 17 + 5) * u, b.y + 13 * u, 8 * u, 15 * u, 3.8 * u), 'key');
    p.fill(rect(b.x - 8 * u, b.y - 3 * u, b.w + 20 * u, 9 * u, 2 * u), 'key').fill(rect(b.x - 8 * u, b.y + 34 * u, b.w + 20 * u, 4 * u), 'key');
    const sw = min(b.w - 26 * u, 190 * u), sx = b.x + (b.w - sw) / 2 + (flip ? 3 : -3) * u, sy = b.y + 48 * u, sh = 42 * u;
    p.fill(notch(sx, sy, sw, sh, 7 * u), 'paper'); const f1 = M.fit(x, sign, CAPS, 800, 'condensed', sw - 20 * u, 19 * u, 8 * u), f2 = sub ? M.fit(x, sub, CAPS, 600, 'condensed', sw - 20 * u, 14 * u, 7 * u) : 0;
    M.text(p, sign, sx + sw / 2, sy + (sub ? 19 : 27) * u, f1); if (sub) M.text(p, sub, sx + sw / 2, sy + 34 * u, f2, { weight: 600 });
    x.restore();
  };
  /* a water tank, an antenna, a plant */
  p.at(Q.x + Q.w * .3, Q.y, u, 0, () => { p.fill(rect(-24, -12, 5, 12), 'key').fill(rect(19, -12, 5, 12), 'key').both(rect(-28, -52, 56, 42, 4), 'key', 1).line('M-28,-42H28M-28,-32H28M-28,-22H28', 'grey', 2.4).fill(ell(0, -52, 28, 6), 'grey').fill(rect(-9, -60, 18, 8, 3), 'key'); });
  p.at(L.x + L.w * .16, L.y, u, 0, () => { p.fill(rect(-9, -16, 18, 16, 2), 'rust'); for (const [a, b] of [[-16, -40], [0, -48], [15, -38], [-22, -24], [21, -22]]) p.both(leaf(0, -14, a, b, 6), 'green', 2); });
  block(L, 'b', d.from || 'You', d.fromCity || ''); block(Q, 'a', d.name || 'Them', d.toCity || '', true);
  p.at(L.x + L.w * .47, L.y - 2 * u, u * (tall ? .82 : .95), 0, () => M.person(p, M.looks(d.pair), { up: 1, tilt: -.1 }));
  p.at(Q.x + Q.w * .7, Q.y - 2 * u, u * (tall ? .82 : .95), 0, () => { x.scale(-1, 1); M.person(p, M.looks(d.pair, 1), { tilt: -.32 }); });
  /* the bottle */
  const rx = L.x + L.w * (tall ? .8 : .8), ry = L.y - 1 * u;
  p.at(rx, ry, u * .82, 0, () => { const bt = 'M-15,0V-34C-15,-46 -7,-48 -7,-60V-72H7V-60C7,-48 15,-46 15,-34V0Z'; p.both(bt, 'leaf', 4).fill(leaf(-9, -34, -9, -6, 3), 'lime').both(rect(-15, -30, 30, 18), 'paper', 3); });
  x.restore(); M.grain(x, W, H, .5);
  return { rx, ry: ry - 58 * u * .82, u, tall };
};
})();
