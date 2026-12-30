/* open.js: what the friend gets. Seal, matches, flame, rocket, sky */
(() => {
'use strict';
const M = window.M, $ = M.$, id = s => document.getElementById(s), S = M.sound;
const { PI, sin, cos, min, max, hypot, random, exp, abs, sqrt } = Math, TAU = PI * 2;
const el = id('open'), fx = id('fx'), X = fx.getContext('2d'), mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = t => t * t * (3 - 2 * t);
let d, box, kbox, opt = {}, st = '', no = 0, W = 0, H = 0, R = 1, raf = 0, last = 0, clock = 0, tick = 0, timers = [], burnt = [1, 1, 1];
const calm = () => M.calm.matches;
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
const quiet = () => { if (!id('explain').hidden) id('explain').hidden = true; if (film) film.stop(); timers.forEach(clearTimeout); timers = []; clearInterval(tick); };

/* ---------- words and buttons ---------- */
const say = (a = '', b = '') => { const h = id('t1'), i = a.indexOf('New Year'); if (i < 0) h.textContent = a; else { const s = $('span', 'nb'); s.textContent = 'New Year'; h.replaceChildren(a.slice(0, i), s, a.slice(i + 8)); } id('t2').textContent = b; id('tell').hidden = st === 'keep'; id('tell').classList.toggle('off', !a && !b); if (a || b) id('live').textContent = `${a}. ${b}`; if (st !== 'strike') requestAnimationFrame(room); };
const act = (label, fn, alt, altFn, more) => { const b = id('act'), c = id('act2'); id('act3').hidden = !more; c.className = more === 'two' ? 'go second' : 'link'; id('acts').classList.toggle('off', !label && !alt); b.hidden = !label; b.textContent = label || ''; b.onclick = fn ? () => { S.wake(); fn(); } : null; c.hidden = !alt; c.textContent = alt || ''; c.onclick = altFn ? () => { S.wake(); altFn(); } : null; };
const broad = () => W > 820 && W > H * 1.15;
const room = () => { if (!box || !W) return; el.classList.toggle('side', broad()); if (broad()) { const s = clamp(min(W * .5 / 400, (H - 60) / (st === 'open' ? 575 : 480)), .4, 1.6); box.size(s, max(box.k || 0, s)); id('ob').style.transform = 'none'; const p = id('tell').offsetHeight, q = id('acts').offsetHeight; el.style.setProperty('--mid', max(min(H / 2, H - q - 40), p + 24) + 'px'); return; } const t = id('tell'), a = id('acts'), up = t.classList.contains('off') ? 64 : t.offsetHeight + 8, dn = a.classList.contains('off') ? 96 : a.offsetHeight + 4, h = max(200, H - up - dn), tray = st === 'open'; const s = clamp(min(W / (tray ? 380 : 400), h / (tray ? 610 : 468)), .4, 1.35); box.size(s, max(box.k || 0, s)); id('ob').style.transform = `translateY(${((up - dn) / 2).toFixed(0)}px)`; };
const mode = (...c) => { el.className = 'open ' + c.join(' ') + (broad() ? ' side' : ''); };

/* ---------- particles ---------- */
let bits = [], smoke = [], shells = [], glyphs = [], petals = [], flash = 0;
const glow = {}; const halo = c => { if (glow[c]) return glow[c]; const v = document.createElement('canvas'); v.width = v.height = 48; const x = v.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, c); g.addColorStop(.25, c + 'aa'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return glow[c] = v; };
const spark = (x, y, n, v, o = {}) => { for (let i = 0; i < n; i++) { const a = o.a == null ? random() * TAU : o.a + (random() - .5) * (o.fan || 1), s = v * (.3 + random() * .9); bits.push({ x, y, vx: cos(a) * s, vy: sin(a) * s, l: 0, t: (o.t || .5) * (.5 + random()), c: o.c || (random() < .5 ? '#FFC72C' : '#FFF3C9'), w: o.w || 2, g: o.g == null ? 500 : o.g }); } };
const drawBits = dt => { X.lineCap = 'round'; bits = bits.filter(b => (b.l += dt) < b.t); for (const b of bits) { b.vy += b.g * dt; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; const k = 1 - b.l / b.t; X.globalAlpha = k; X.strokeStyle = b.c; X.lineWidth = b.w * (.4 + k * .8); X.beginPath(); X.moveTo(b.x, b.y); X.lineTo(b.x - b.vx * .022, b.y - b.vy * .022); X.stroke(); } X.globalAlpha = 1; };
const drawSmoke = dt => { smoke = smoke.filter(s => (s.l += dt) < s.t); for (const s of smoke) { if (s.l < 0) continue; const k = s.l / s.t; s.y -= (46 + s.v * 30) * dt; const x = s.x + sin(s.l * 2.6 + s.v * 9) * 16 * k + s.d * k * 30; X.globalAlpha = .2 * sin(PI * sqrt(k)); X.fillStyle = '#E9DDF2'; X.beginPath(); X.arc(x, s.y, 4 + k * 24, 0, TAU); X.fill(); } X.globalAlpha = 1; };

/* ---------- the match in hand ---------- */
let rub = 0, tries = 0;
const hand = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, down: false, touch: false, at: 0, px: 0, pt: 0 };
let spr = {}, len = 230, char = 0, fire = 0, want = 0, heat = 0, lean = 0, D = 0, Dto = 0, L = 0, full = 0, fullTo = 0, since = 0, roam = 0, rect = null, band = null, auto = 0, told = false;
const ANG = .36;
const sprites = () => { const k = len / 400 * R, one = o => { const c = document.createElement('canvas'); c.width = 56 * k; c.height = 400 * k; M.drawMatch(c.getContext('2d'), c.width, c.height, d.way, o); return c; }; spr = { live: one({ ink: M.HEADS[no] }), dead: one({ burnt: 1 }) }; };
const drawStick = (x, y) => { const w = 56 * len / 400; X.save(); X.translate(x, y); X.rotate(-ANG); X.translate(-26.5 * len / 400, -34 * len / 400); const cut = char > 0 ? (34 + char * 350) * len / 400 : 0; if (cut) { X.save(); X.beginPath(); X.rect(0, 0, w, cut); X.clip(); X.drawImage(spr.dead, 0, 0, w, len); X.restore(); X.beginPath(); X.rect(0, cut, w, len); X.clip(); } X.drawImage(spr.live, 0, 0, w, len); X.restore(); };
/* a flame in three flat inks, like the label would print it */
const tongue = (x, y, h, w, sway, t, seed) => { const n = 9, a = [], b = []; for (let i = 0; i <= n; i++) { const k = i / n, q = w * Math.pow(sin(PI * Math.pow(k, .55)), 1.12) * (1 - k * .22), o = sway * Math.pow(k, 1.7) * h + (sin(t * 9 + k * 5 + seed) * .6 + sin(t * 15.3 + k * 9 + seed * 2) * .4) * h * .075 * k; a.push([x + o - q, y - k * h]); b.push([x + o + q, y - k * h]); } const p = [...a, ...b.reverse()]; X.beginPath(); X.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); for (let i = 1; i <= p.length; i++) { const u = p[i % p.length], v = p[(i + 1) % p.length]; X.quadraticCurveTo(u[0], u[1], (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); } X.closePath(); };
const drawFlame = (x, y, k, t) => { if (k < .02) return; const h = 96 * k * (len / 230) * (1 + sin(t * 12) * .035 + sin(t * 19) * .03), w = 21 * sqrt(k) * (len / 230); const g = X.createRadialGradient(x, y - h * .4, 0, x, y - h * .4, h * 1.9); g.addColorStop(0, 'rgba(255,176,60,.5)'); g.addColorStop(1, 'rgba(255,120,30,0)'); X.fillStyle = g; X.fillRect(x - h * 2, y - h * 2.4, h * 4, h * 4); const b = y + 11 * (len / 230);
  tongue(x, b, h, w, lean, t, 0); X.fillStyle = '#FF6A1A'; X.fill(); tongue(x, b - 1, h * .74, w * .73, lean, t, 1.2); X.fillStyle = '#FFC02A'; X.fill(); tongue(x, b - 3, h * .45, w * .46, lean, t, 2.1); X.fillStyle = '#FFF6D6'; X.fill(); X.globalAlpha = .5; X.fillStyle = '#4C7DFF'; X.beginPath(); X.ellipse(x, b - 4, w * .42, w * .3, 0, 0, TAU); X.fill(); X.globalAlpha = 1; };
const drawDark = (x, y, t) => { if (D < .01) return; X.globalCompositeOperation = 'source-over'; X.fillStyle = `rgba(11,4,20,${D * mix(.975, .5, full)})`; X.fillRect(0, 0, W, H); const fl = 1 + sin(t * 11) * .03 + sin(t * 17.3) * .025, r = max(1, mix(L, hypot(W, H) * .95, full) * fl * clamp(fire * 1.3)); X.globalCompositeOperation = 'destination-out'; let g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.9)'); g.addColorStop(.78, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over'; g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,168,60,${.2 * fire * D})`); g.addColorStop(1, 'rgba(255,120,30,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); };

/* ---------- fireworks ---------- */
let rocket = null, sky = null, spot = null, show = null, rspr = null;
const inks = () => { const w = M.way(d.way); return [w.c, '#FFF3C9', '#FF8FB4', '#FFC72C', w.ground, '#8ED3EE']; };
const shell = (x, y, k = 1, soft = 1) => {
  const c = inks(), a = c[random() * c.length | 0], b = c[random() * c.length | 0], palm = random() < .3, put = (m, v, spread, col, r, t) => { const n = m * lite | 0; for (let i = 0; i < n; i++) { const g = (i + random() * .6) / n * TAU, s = v * k * (1 - spread + random() * spread); shells.push({ x, y, vx: cos(g) * s, vy: sin(g) * s, l: 0, t: t * (.8 + random() * .4), c: random() < .12 ? '#FFFFFF' : col, r: r * k, g: palm ? 120 : 62, o: soft }); } };
  if (palm) put(26, 270, .25, a, 3, 2.1); else { put(54, 268, .16, a, 2.2, 1.5); put(34, 168, .3, b, 2, 1.35); put(16, 82, .5, '#FFF3C9', 1.8, 1.1); }
  petals.push({ x, y, r: 104 * k, l: 0, t: .95, n: 12 + (random() * 3 | 0) * 2, a: random() * TAU, c: a, b, o: soft });
};
const letters = (text, w, h, cap) => { const c = document.createElement('canvas'); c.width = w = Math.round(w); c.height = h = Math.round(h); const x = c.getContext('2d', { willReadFrequently: true }), rows = M.split(x, text, w * .6), n = rows.length, s = min(...rows.map(t => M.fit(x, t, M.BIG, 400, '', w * .97, h * (n > 1 ? .5 : .82), 14))); M.setFont(x, s, M.BIG); x.textAlign = 'center'; x.textBaseline = 'middle'; rows.forEach((t, i) => x.fillText(t, w / 2, h / 2 + (i - (n - 1) / 2) * s * .96)); const q = x.getImageData(0, 0, w, h).data; let area = 0; for (let i = 3; i < q.length; i += 16) if (q[i] > 128) area++; const p = max(2.4, sqrt(area * 4 / cap)), out = []; for (let j = p / 2, row = 0; j < h; j += p * .9, row++) for (let i = row % 2 ? p / 2 : 0; i < w; i += p) if (q[(((j | 0) * w + (i | 0)) << 2) + 3] > 128) out.push([i - w / 2, j - h / 2]); out.pitch = p; return out; };
M.letters = letters;
const write = (text, x, y, hold, ink) => { const small = W < 700, pts = letters(text, min(W * .92, 940), min(H * .3, 280), small ? 640 : 1050); glyphs = pts.map(([a, b]) => { const g = random() * TAU, s = (120 + random() * 330) * (small ? .8 : 1.15); return { x, y, bx: cos(g) * s, by: sin(g) * s, tx: x + a, ty: y + b, l: -random() * .12, hold: hold + random() * .6, c: random() < .7 ? ink : '#FFFFFF', r: pts.pitch * .4, w: random() * TAU, vy: 0 }; }); };
const drawShow = (dt, t) => {
  X.lineCap = 'round';
  petals = petals.filter(p => (p.l += dt) < p.t); for (const p of petals) { const k = p.l / p.t, r1 = p.r * (1 - Math.pow(1 - k, 3)), r0 = r1 * (.2 + k * .6); X.globalAlpha = (1 - k) * .75 * p.o; for (let i = 0; i < p.n; i++) { const a = p.a + i / p.n * TAU; X.fillStyle = i % 2 ? p.c : p.b; X.fill(new Path2D(M.leaf(p.x + cos(a) * r0, p.y + sin(a) * r0, p.x + cos(a) * r1, p.y + sin(a) * r1, 5 * (1 - k * .5)))); } }
  shells = shells.filter(s => (s.l += dt) < s.t); for (const s of shells) { const f = exp(-1.9 * dt); s.vx *= f; s.vy = s.vy * f + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; const k = 1 - s.l / s.t, tw = s.l > s.t * .55 ? .55 + .45 * sin(s.l * 38 + s.vx) : 1, tr = min(.34, s.l) * .62; X.globalAlpha = k * .5 * s.o; const q = s.r * 8; X.drawImage(halo(s.c), s.x - q / 2, s.y - q / 2, q, q); X.globalAlpha = min(1, k * 1.7) * s.o * tw; X.strokeStyle = s.c; X.lineWidth = s.r * (.7 + k * .8); X.beginPath(); X.moveTo(s.x - s.vx * tr, s.y - s.vy * tr); X.lineTo(s.x, s.y); X.stroke(); }
  glyphs = glyphs.filter(g => { g.l += dt; if (g.l < 0) return true; const out = g.l - g.hold; let x, y, a = 1; const e = ease(clamp((g.l - .16) / .85)), q = 1 - exp(-3.4 * g.l); if (out < 0) { x = mix(g.x + g.bx * q, g.tx, e); y = mix(g.y + g.by * q + 30 * g.l * g.l * (1 - e), g.ty, e); a = .72 + .28 * sin(t * 7 + g.w); } else { g.vy += 150 * dt; g.ty += g.vy * dt; x = g.tx + sin(g.w + out * 2) * 5; y = g.ty; a = 1 - out / 1.5; if (a <= 0) return false; } g.X = x; g.Y = y; g.A = a; return true; });
  for (const g of glyphs) if (g.l > 0) { const r = g.r * 5; X.globalAlpha = g.A * .2; X.drawImage(halo(g.c), g.X - r, g.Y - r, r * 2, r * 2); }
  for (const g of glyphs) if (g.l > 0) { X.globalAlpha = g.A; X.fillStyle = g.c; X.beginPath(); X.arc(g.X, g.Y, g.r, 0, TAU); X.fill(); }
  X.globalAlpha = 1;
};
const paintSky = () => { const c = id('oSky'); c.width = W * R; c.height = H * R; spot = M.drawNight(c.getContext('2d', { willReadFrequently: true }), W * R, H * R, d); spot = { x: spot.rx / R, y: spot.ry / R, u: spot.u / R, tall: spot.tall }; const k = spot.u * .62; rspr = document.createElement('canvas'); rspr.width = 120 * k * R; rspr.height = 270 * k * R; rspr.k = k; const x = rspr.getContext('2d'); x.setTransform(k * R, 0, 0, k * R, 60 * k * R, 188 * k * R); M.drawRocket(new M.Pen(x, M.way(d.way)), d.year); };

/* ---------- every frame ---------- */
let slow = 0, lite = 1;
const frame = now => {
  raf = requestAnimationFrame(frame); if (last) slow += (now - last > 27 ? 1 : -1.5); slow = clamp(slow, 0, 60); if (slow > 45 && lite === 1) { lite = .5; slow = 0; if (R > 1.1) { R = 1.1; fx.width = W * R; fx.height = H * R; if (rspr) paintSky(); } } const dt = min(.05, (now - last) / 1000 || .016); last = now; clock += dt; const t = clock; X.setTransform(R, 0, 0, R, 0, 0);
  X.clearRect(0, 0, W, H);
  if (st === 'strike') {
    since += dt; const mid = band ? band.y + band.h / 2 : H * .7; if (!hand.down && !auto && since > .7) { const k = (since * .42) % 1, w = min(W * .62, 460); if (k < .5) { const e = ease(k * 2); hand.tx = W / 2 - w / 2 + w * e; hand.ty = mid; if (random() < .16) spark(hand.x, hand.y, 1, 90, { t: .22 }); } else { const e = ease((k - .5) * 2); hand.tx = W / 2 + w / 2 - w * e; hand.ty = mid - sin(e * PI) * 92; } }
    if (auto) { auto += dt; const k = clamp(auto / .34); hand.tx = hand.x = W * .22 + W * .56 * ease(k); hand.ty = hand.y = mid; if (random() < .8) spark(hand.x, hand.y, 3, 260, { a: -2.4, fan: 1.6 }); if (k >= 1) ignite(); }
    const f = 1 - exp(-(hand.down ? 34 : 9) * dt); hand.x += (hand.tx - hand.x) * f; hand.y += (hand.ty - hand.y) * f; heat *= exp(-dt); drawStick(hand.x, hand.y);
  }
  if (st === 'lit' || st === 'out') {
    since += dt; fire += (want - fire) * (1 - exp(-(want ? 9 : 15) * dt)); D += (Dto - D) * (1 - exp(-7 * dt)); full += (fullTo - full) * (1 - exp(-1.9 * dt)); if (want) char = min(.4, char + dt * .013);
    if (st === 'lit' && !hand.down && rect) { if (!fullTo) { roam += dt; const P = [[.5, .3], [.3, .24], [.7, .36], [.5, .55], [.26, .74], [.74, .77], [.3, .86], [.6, .72]], u = min(P.length - 1.001, roam / .74), a = u | 0, e = ease(u - a); if (hand.touch || now - hand.at > 1500) { hand.tx = rect.left + rect.width * mix(P[a][0], P[a + 1][0], e); hand.ty = rect.top + rect.height * mix(P[a][1], P[a + 1][1], e); } } else if (hand.touch || now - hand.at > 1500) { hand.tx = broad() ? rect.left - 150 : W * .87; hand.ty = broad() ? rect.bottom - len - 40 : min(H - 96, rect.bottom + 64); } }
    const ox = hand.x, f = 1 - exp(-10 * dt); hand.x += (hand.tx - hand.x) * f; hand.y += (hand.ty - hand.y) * f; const v = (hand.x - ox) / dt; lean += (clamp(-v / 900, -.62, .62) - lean) * (1 - exp(-8 * dt));
    breath(dt); if (st === 'lit' && !fullTo && (since > 6 || calm())) reveal();
    const bx = hand.x + sin(ANG) * char * len * .87, by = hand.y + cos(ANG) * char * len * .87; drawDark(bx, by - 30, t); if (st === 'lit' || fire > .03) { X.globalAlpha = 1; } if (!(st === 'out' && gone)) { drawStick(hand.x, hand.y); drawFlame(bx, by, fire, t); }
    if (fire > .5 && random() < dt * 3) spark(bx, by - 40, 1, 60, { a: -PI / 2, fan: .8, g: -30, t: .8, w: 1.6 });
  }
  if ((st === 'night' || st === 'sky') && spot) { if (rocket) flyRocket(dt); drawShow(dt, t); if (show) { show.t += dt; if (show.t > show.next) { show.next = show.t + (show.calm ? 1.5 + random() * 1.2 : .5 + random() * .5); const low = show.low || H * .4, side = show.calm && W > H ? (random() < .5 ? .04 + random() * .17 : .79 + random() * .17) : .08 + random() * .84, y = show.calm ? (W > H ? H * (.16 + random() * .4) : mix(low + 60, max(low + 90, H * .66), random())) : H * (.08 + random() * .4); shell(W * side, y, (show.calm ? .72 : .95) * (W < 700 ? .72 : 1.1), show.calm ? .8 : .9); if (random() < .7) S.boom(.34); } } }
  drawSmoke(dt); drawBits(dt);
  if (flash > .01) { X.globalAlpha = flash; X.fillStyle = '#FFF6DC'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; flash *= exp(-dt / .11); }
};
const run = on => { if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, fx.width, fx.height); } };

/* ---------- fingers ---------- */
el.addEventListener('pointerdown', e => { S.wake(); hand.touch = e.pointerType !== 'mouse'; if (e.target.closest('button,a,input,.keep')) return; hand.down = true; hand.at = performance.now(); aim(e, true); });
const lift = () => { if (hand.down && st === 'strike' && rub > 70) { tries++; if (tries > 1) { hand.y = band.y + band.h / 2; hand.down = false; ignite(); } else id('t2').textContent = 'Nearly. A bit faster.'; } rub = 0; hand.down = false; };
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
el.addEventListener('pointermove', e => { if (hand.touch && !hand.down) return; aim(e); });
const aim = (e, first) => {
  const x = e.clientX, y = e.clientY - (hand.touch ? (st === 'lit' ? 74 : 50) : 0), now = performance.now();
  if (st === 'lit') { hand.tx = x; hand.ty = y; hand.at = now; if (first && hand.touch) roam = 0; return; }
  if (st !== 'strike' || auto) return;
  if (!hand.down) return; hand.tx = x; hand.ty = y; const mid = band.y + band.h / 2, near = abs(y - mid) < band.h / 2 + 76; if (near) hand.ty = mid;
  if (!first && near) { const dx = abs(x - hand.px), dtm = max(4, e.timeStamp - hand.pt), v = dx / dtm; heat += dx * clamp(v, .6, 1.9) / 62; rub += dx; if (dx > 1) { S.scratch(v); spark(x, mid, min(6, 1 + v * 3 | 0), 150 + v * 130, { a: x > hand.px ? PI + .5 : -.5, fan: 1.5, t: .3 }); } if (heat > 1) { hand.x = x; hand.y = mid; ignite(); } }
  hand.px = x; hand.pt = e.timeStamp;
};

/* ---------- a real breath, if they want ---------- */
let mic = null; const canMic = () => !window.claude && window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && !calm();
const listen = async () => { try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }), C = window.AudioContext || window.webkitAudioContext, a = new C(), n = a.createAnalyser(); if (a.state === 'suspended') a.resume(); n.fftSize = 1024; a.createMediaStreamSource(s).connect(n); mic = { s, a, n, q: new Uint8Array(n.frequencyBinCount), hot: 0, base: 255 }; id('act').textContent = 'Now blow on your phone'; S.flame(false); } catch (e) { mic = null; } id('act2').hidden = true; };
/* a breath is a long, low rush of noise well above the room */
const breath = dt => { if (!mic || st !== 'lit' || !told) return; const { n, q } = mic; n.getByteFrequencyData(q); let lo = 0; for (let i = 2; i < 20; i++) lo += q[i]; lo /= 18; mic.base += (lo - mic.base) * (lo < mic.base ? .3 : .008); mic.hot = lo > max(118, mic.base + 42) ? mic.hot + dt : max(0, mic.hot - dt * 2); lean += (min(.7, mic.hot * 4) - lean) * .2; if (mic.hot > .22) { mic.hot = 0; blow(); } };
const deaf = () => { if (mic) { mic.s.getTracks().forEach(t => t.stop()); mic.a.close(); mic = null; } };

let level0 = null; addEventListener('deviceorientation', e => { if (el.hidden || !box || calm() || e.beta == null || box.still || !hand.touch) return; if (!level0) level0 = [e.beta, e.gamma]; box.aim && box.aim(clamp((level0[0] - e.beta) * .5, -12, 12), clamp((e.gamma - level0[1]) * .7, -18, 18)); });

/* ---------- the story ---------- */
let gone = false;
const top = () => el.querySelector('.ofield').style.setProperty('--ry', '52%');
const go = {
  /* first screen: say what it is, then let them choose now or midnight */
  hello() { clearInterval(tick); st = 'hello'; mode('sealed'); run(false); const early = Date.now() < midnight(); id('count').hidden = true; box.pose('gift'); box.open(0); box.words(early ? 'Open now, or at midnight' : `Happy ${d.year}`); box.sealed(true); say(`${who()} made you a New Year surprise`, `Inside: three predictions for your ${d.year}, and a wish.`); tap = openIt; act(early ? 'Open it now' : 'Open it', openIt, early ? 'Save it for midnight' : '', go.wait, early ? 'two' : 'one'); },
  /* they chose midnight, by their own clock */
  wait() { st = 'wait'; mode('wait'); run(false); put('w', '1'); box.pose('gift'); box.open(0); box.words('Saved for midnight'); box.sealed(true); say('Saved for midnight', `Come back to this link when ${d.year} begins where you are.`); id('count').hidden = false; let n = 0; const text = id('t2').textContent;
    const beat = () => { const s = max(0, Math.ceil((midnight() - Date.now()) / 1000)); if (!s) return go.hello(); const p = [[s / 86400 | 0, 'days'], [(s / 3600 | 0) % 24, 'hours'], [(s / 60 | 0) % 60, 'min'], [s % 60, 'sec']]; id('count').replaceChildren(...p.filter((q, i) => i || q[0]).map(([v, u]) => { const e = $('span'); e.append(String(v).padStart(2, '0')); const k = $('small'); k.textContent = v === 1 && u === 'days' ? 'day' : v === 1 && u === 'hours' ? 'hour' : u; e.append(k); return e; })); }; beat(); clearInterval(tick); tick = setInterval(beat, 1000);
    const lines = ['Sounds like three matches.', 'And something bigger.', 'No peeking.']; tap = () => { S.wake(); box.shake(); S.rattle(); if (navigator.vibrate) navigator.vibrate([12, 30, 12, 30, 16]); id('t2').textContent = lines[n++ % 3]; later(() => { if (st === 'wait') id('t2').textContent = text; }, 1800); }; act('Remind me', remind, 'Open it now instead', openIt); },
  open() { st = 'open'; mode('shut'); run(false); id('count').hidden = true; box.pose('tray'); box.heads(burnt); box.m.forEach(m => m.classList.remove('gone', 'nudge')); later(() => box.open(1), 90); const n = no;
    if (n > 2) { say('One thing left', 'This one is a rocket.'); later(() => box.rocket.classList.add('nudge'), 900); tap = () => { tap = null; box.rocket.classList.remove('nudge'); box.rocket.classList.add('gone'); S.slide(); act(); say(); later(go.night, 420); }; return act('Take the rocket', () => tap && tap()); }
    say(['Pick a match', 'Pick another', 'Last match'][n], n ? '' : `Each one hides a prediction from ${who()}.`); later(() => box.m[n].classList.add('nudge'), 900); tap = () => { tap = null; box.m[n].classList.remove('nudge'); box.m[n].classList.add('gone'); S.tap(); act(); say(); later(go.strike, 380); }; act('Take a match', () => tap && tap()); },
  strike() { st = 'strike'; mode('strike'); tap = null; box.open(0); box.still = true; box.level(); id('ob').style.transform = 'none'; const s = +getComputedStyle(box.el).getPropertyValue('--s') || 1, wide = min(W * .92, 880, H * 1.62) / 420 / s; box.el.style.setProperty('--ss', wide.toFixed(3)); box.el.style.setProperty('--sy', ((broad() ? H * .1 : H * .15) / s).toFixed(0) + 'px'); box.pose('strike'); len = clamp(H * .29, 190, 300); sprites(); char = heat = auto = since = fire = rub = tries = 0; bits = []; hand.x = hand.tx = W * .5; hand.y = hand.ty = H * .42; band = { y: H * .62, h: 80 }; const see = () => { const r = box.side.getBoundingClientRect(); if (r.height > 8) band = { y: r.top, h: r.height }; }; later(see, 400); later(see, 1050); run(true);
    paintPoster(); say('Swipe to light it', no ? '' : 'Rub the match along the brown strip.'); act('', null, 'Light it for me', () => { see(); auto = .001; S.scratch(1.2); act(); }); if (calm()) act('Light it', () => { see(); ignite(); }); },
  night() { deaf(); st = 'night'; tap = null; mode('night'); paintSky(); shells = []; glyphs = []; petals = []; smoke = []; bits = []; show = null; rocket = { s: 'still', t: 0, x: spot.x, y: spot.y, a: 0 }; run(true); say('Now stand back', ''); tap = () => { tap = null; S.wake(); S.fuse(1.35); rocket.s = 'fuse'; rocket.t = 0; act(); say(); }; act('Light the fuse', () => tap && tap()); },
  keep() { quiet(); S.hush(); st = 'keep'; mode('kept'); run(false); tap = null; show = null; say(); act(); id('oWish').classList.remove('on'); keep(); },
};
let tap = null;
const who = () => d.from || 'Someone', midnight = () => +new Date(d.year, 0, 1);
const openIt = () => { if (st !== 'hello' && st !== 'wait') return; clearInterval(tick); st = 'tearing'; tap = null; put('w', '0'); id('count').hidden = true; S.wake(); S.tear(); box.tear(); act(); say(); later(() => { S.slide(); go.open(); }, 800); };
/* a calendar note for midnight, their time */
const remind = () => {
  if (opt.preview) { id('t2').textContent = 'For your friend, this adds a reminder to their calendar.'; return; }
  const z = n => String(n).padStart(2, '0'), f = t => { const q = new Date(t); return `${q.getUTCFullYear()}${z(q.getUTCMonth() + 1)}${z(q.getUTCDate())}T${z(q.getUTCHours())}${z(q.getUTCMinutes())}00Z`; };
  const a = f(midnight()), b = f(midnight() + 9e5), title = `Open ${who()}’s New Year surprise`, link = location.href, ua = navigator.userAgent, e = $('a');
  /* Safari on an iPhone opens a calendar file; every other browser gets the Google Calendar page */
  if ((/iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Instagram|FBA[NV]/.test(ua)) {
    const t = title.replace(/([,;\\])/g, '\\$1'), fold = s => s.replace(/(.{60})(?=.)/gu, '$1\r\n ');
    e.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maachis//EN', 'BEGIN:VEVENT', `UID:${a}-${mem('').length}@maachis`, `DTSTAMP:${f(Date.now())}`, `DTSTART:${a}`, `DTEND:${b}`, `SUMMARY:${t}`, `URL:${link}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${t}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n')], { type: 'text/calendar;charset=utf-8' })); e.download = 'New Year surprise.ics';
  } else { e.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${a}/${b}&details=${encodeURIComponent(link)}`; e.target = '_blank'; e.rel = 'noopener'; }
  e.click(); later(() => { if (st === 'wait') id('t2').textContent = 'If no calendar opened, just tap this link again at midnight.'; }, 400);
};
/* "What is this?" */
let film = null; const explain = on => { const x = id('explain'); x.hidden = !on; if (on) { if (!film) film = new M.Film(id('ehost'), { friend: true, foot: 158 }); film.play(); id('gotit').focus({ preventScroll: true }); } else { if (film) film.stop(); S.flame(false); id('act').focus({ preventScroll: true }); } };
id('act3').onclick = () => { S.wake(); explain(true); }; id('gotit').onclick = () => explain(false); id('explain').onkeydown = e => { if (e.key === 'Escape') explain(false); if (e.key === 'Tab') { e.preventDefault(); id('gotit').focus(); } };
const paper = () => { const w = M.way(d.way), c = document.createElement('canvas'); c.width = c.height = 192; const p = new M.Pen(c.getContext('2d'), w), ink = M.mix(M.mix(w.field, w.key, .45), '#ffffff', .1); p.mis = 0; for (const [a, b] of [[48, 48], [144, 144]]) { for (let i = 0; i < 8; i++) { const g = i / 8 * TAU; p.fill(M.leaf(a + cos(g) * 7, b + sin(g) * 7, a + cos(g) * 25, b + sin(g) * 25, 6), ink); } p.fill(M.circ(a, b, 4), ink); } for (const [a, b] of [[144, 48], [48, 144]]) p.fill(M.star(a, b, 7, 4, .3), ink); id('wall').style.backgroundImage = `url(${c.toDataURL()})`; };
const paintPoster = () => { const t = d.tips[no], c = id('oPoster'), h = min(H * .88, W * .94 * 4 / 3); c.width = h * .75 * R; c.height = h * R; M.drawPoster(c.getContext('2d', { willReadFrequently: true }), c.width, c.height, { way: d.way, when: t.when === 'own' ? 'any' : t.when, custom: t.when === 'own' ? t.custom || 'One fine day' : '', i: no, text: t.text }); };
const words = t => `${t.when === 'own' ? t.custom || 'One fine day' : M.WHENS[t.when].label}, ${M.line(t.text)}`;
const ignite = () => { if (st !== 'strike') return; st = 'lit'; auto = 0; since = roam = 0; gone = told = false; full = fullTo = 0; D = 0; Dto = 1; fire = 1.7; want = 1; L = clamp(min(W, H * .72) * .43, 130, 330); flash = calm() ? 0 : .85; S.light(); later(() => st === 'lit' && !mic && S.flame(true), 500); if (navigator.vibrate) navigator.vibrate(38); spark(hand.x, hand.y - 10, 46, 420, { t: .7 }); say(); act(); mode('lit'); rect = id('oPoster').getBoundingClientRect(); hand.at = 0; };
const reveal = () => { fullTo = 1; if (told) return; told = true; say(`${who()} predicts…`); id('live').textContent = words(d.tips[no]); later(() => { if (st === 'lit') act(mic ? 'Now blow on your phone' : 'Blow it out', blow, canMic() && hand.touch && !mic ? 'Really blow on it' : '', listen); }, calm() ? 0 : 1100); };
const blow = () => { if (st !== 'lit') return; act(); say(); S.flame(false); S.blow(); want = 0; lean = .8; const x = hand.x + sin(ANG) * char * len * .87, y = hand.y + cos(ANG) * char * len * .87; for (let i = 0; i < 26; i++) smoke.push({ x, y, l: -i * .045, t: 1.3 + random() * .8, v: random(), d: random() - .2 }); st = 'out'; later(() => { fullTo = 0; full = 0; Dto = 1; }, 160);
  later(() => { gone = true; burnt[no] = -1; no++; mode('shut'); box.still = false; box.pose('tray'); box.heads(burnt); Dto = 0; }, 1000); later(() => { if (st === 'out') go.open(); }, 1650); };

const flyRocket = dt => { const r = rocket, k = rspr.k, put = () => { X.save(); X.translate(r.x + (r.s === 'fuse' ? (random() - .5) * 2 * r.t : 0), r.y); X.rotate(r.a); X.drawImage(rspr, -60 * k, -188 * k, 120 * k, 270 * k); X.restore(); }; r.t += dt;
  if (r.s === 'still') return put();
  if (r.s === 'fuse') { put(); const q = clamp(r.t / 1.3); spark(r.x + mix(14, 0, q) * k, r.y + mix(30, -4, q) * k, 3, 130, { t: .35 }); if (r.t > 1.35) { r.s = 'fly'; r.t = 0; r.x0 = r.x; r.y0 = r.y; r.x1 = W / 2; r.y1 = H * (spot.tall ? .27 : .3); S.launch(); if (navigator.vibrate) navigator.vibrate(60); for (let i = 0; i < 22; i++) smoke.push({ x: r.x + (random() - .5) * 20, y: r.y + 30 * k, l: -random() * .3, t: 1.4 + random(), v: random() * .5, d: (random() - .5) * 3 }); } return; }
  if (r.s === 'fly') { const q = clamp(r.t / 1.15), e = q * q * (1.6 - .6 * q), bow = sin(q * PI) * W * .06, ox = r.x, oy = r.y; r.x = mix(r.x0, r.x1, e) - bow * (1 - q); r.y = mix(r.y0, r.y1, e); r.a = Math.atan2(r.x - ox, oy - r.y) * .9; spark(r.x, r.y + 20 * k, 7, 170, { a: PI / 2 + r.a, fan: .9, t: .6, w: 2.6 }); put(); if (q >= 1) { rocket = null; burst(r.x1, r.y1); } } };
const burst = (x, y) => { st = 'sky'; mode('night', 'sky'); flash = calm() ? 0 : .5; S.boom(1.1); if (navigator.vibrate) navigator.vibrate([90, 40, 50]); shell(x, y, W < 700 ? 1.1 : 1.7); write(d.name || 'You', x, y, 3.2, M.way(d.way).c); show = { t: 0, next: .7, calm: false }; later(() => S.song(), 700); id('live').textContent = `Fireworks spell ${d.name}`;
  later(() => { if (st !== 'sky') return; S.boom(.9); shell(x, y, W < 700 ? 1 : 1.5); write(String(d.year), x, y, 2, '#FFC72C'); }, 5300); later(() => { if (st === 'sky') wish(); }, 9200); };
const wish = () => { show.calm = true; const q = id('oWish'), a = M.place(d.fromCity), b = M.place(d.toCity), km = a && b ? M.kmApart(a, b) : 0; q.children[0].textContent = d.wish; q.children[1].textContent = d.from || ''; q.children[2].textContent = km > 60 ? `${a[0]} to ${b[0]}, ${(Math.round(km / 100) * 100).toLocaleString()} km, one sky.` : ''; q.classList.add('on'); show.low = q.children[km > 60 ? 2 : 1].getBoundingClientRect().bottom; id('live').textContent = `${d.wish} From ${d.from}. ${q.children[2].textContent}`; later(() => { if (st === 'sky') act('Keep the box', go.keep); }, calm() ? 600 : 3200); };

/* ---------- afterwards: a slip to tick off through the year ---------- */
const mem = k => 'maachis.kept.' + (opt.token || '').slice(-22) + k;
const get = k => { if (!opt.token) return null; try { return localStorage.getItem(mem(k)); } catch (e) { return null; } }, put = (k, v) => { if (opt.token) try { localStorage.setItem(mem(k), v); } catch (e) {} };
const keep = () => {
  put('', '1'); id('keep').hidden = false; id('keep').scrollTop = 0; id('kTitle').textContent = `${d.from || 'Your friend'}’s predictions for ${d.year}`;
  id('kList').replaceChildren(...d.tips.map((t, i) => { const li = $('li'), l = $('label'), c = $('input'), s = $('span'), b = $('b'); c.type = 'checkbox'; c.id = 'kept' + i; c.checked = get('t' + i) === '1'; c.onchange = () => { put('t' + i, c.checked ? '1' : '0'); if (c.checked) S.tap(); }; b.textContent = t.when === 'own' ? t.custom || 'One fine day' : M.WHENS[t.when].label; s.append(b, M.line(t.text)); l.append(c, s); li.append(l); return li; }));
  id('kWish').textContent = d.wish; id('kFrom').textContent = 'Tick them off as they come true. This link works all year.';
  if (!kbox) { kbox = new M.Box(id('kBox'), { still: true }); kbox.follow(id('keep')); } const r = id('kBox').getBoundingClientRect(); kbox.size(clamp(min(r.width / 390, r.height / 500), .3, 1.3)); kbox.set({ ...d, heads: [-1, -1, -1] }, true); kbox.pose('label');
  id('kBack').hidden = !opt.preview && !M.canSend(); id('kBack').textContent = opt.preview ? 'Back to editing' : `Make one for ${d.from || 'someone'}`; id('kBack').onclick = () => { shut(); if (opt.preview) opt.back(); else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } M.makeFor(d); } };
  id('kSave').onclick = () => M.savePicture(M.keepsake(d, true), `${d.name} ${d.year}`); id('kAgain').onclick = () => { id('keep').hidden = true; reset(); go.hello(); };
};
const reset = () => { no = 0; burnt = [1, 1, 1]; char = fire = D = Dto = full = fullTo = 0; box.still = false; box.m.forEach(m => m.classList.remove('gone', 'nudge')); box.rocket.classList.remove('gone', 'nudge'); id('oWish').classList.remove('on'); bits = []; smoke = []; shells = []; glyphs = []; petals = []; };
const shut = () => { quiet(); deaf(); S.flame(false); S.hush(); run(false); el.hidden = true; id('keep').hidden = true; };
const size = () => { W = el.clientWidth; H = el.clientHeight; R = min(2, window.devicePixelRatio || 1); fx.width = W * R; fx.height = H * R; room(); if (st === 'lit') { paintPoster(); rect = id('oPoster').getBoundingClientRect(); } if (st === 'night' || st === 'sky') { paintSky(); if (rocket && rocket.s === 'still') { rocket.x = spot.x; rocket.y = spot.y; } } };
/* tapping the box does what the button does */
{ let on = false; id('ob').addEventListener('pointerdown', () => { on = true; }); addEventListener('pointerup', () => { if (on && tap && !el.hidden && id('explain').hidden) tap(); on = false; }); }

M.openGift = (data, o = {}) => {
  d = data; opt = o; el.hidden = false; M.dress(d.way); id('keep').hidden = true; if (!box) { box = new M.Box(id('ob'), { still: true }); box.follow(el, 1); new ResizeObserver(() => { if (!el.hidden && el.clientWidth) size(); }).observe(el); } box.d = {}; box.set({ ...d, heads: [1, 1, 1] }, true); reset(); size(); paper(); id('quit').hidden = !o.preview; id('quit').onclick = () => { shut(); o.back(); };
  id('mute').textContent = S.on ? 'Sound is on' : 'Sound is off'; id('mute').onclick = () => { id('mute').textContent = S.toggle() ? 'Sound is on' : 'Sound is off'; };
  if (get('') && !o.preview) return go.keep(); if (get('w') === '1' && !o.preview && Date.now() < midnight()) go.wait(); else go.hello();
};
M._gift = { get st() { return st; }, ignite, reveal, blow, go, hand };
})();
