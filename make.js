/* make.js: the counter where the box is made */
(() => {
'use strict';
const M = window.M, $ = M.$, id = s => document.getElementById(s), root = document.documentElement;
const HOME = '';
const KEY = 'maachis.draft.2', now = new Date(), YEAR = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
M.YEAR = YEAR;

const SAMPLES = [
  { name: 'Radhika', emblem: 'tiger', way: 'rani', known: 'Does exactly as they please', from: 'Rohan', since: 2014, toCity: 'Bengaluru', fromCity: 'Los Angeles' },
  { name: 'Kabir', emblem: 'auto', way: 'neel', known: 'Always five minutes away', from: 'Meher', since: 2009, toCity: 'Pune', fromCity: 'Dubai' },
  { name: 'Zoya', emblem: 'cat', way: 'haldi', known: 'Leaves without saying bye', from: 'Dev', since: 2021, toCity: 'Mumbai', fromCity: 'Toronto' },
  { name: 'Mummy', emblem: 'peacock', way: 'tota', known: 'Overdressed since birth', from: 'her favourite', since: '', toCity: 'Lucknow', fromCity: 'London' },
  { name: 'Ira', emblem: 'owl', way: 'jamun', known: 'Online at 3 a.m.', from: 'Sam', since: 2018, toCity: 'Goa', fromCity: 'Delhi' },
];
const WISHES = ['Same sky, different terrace. Happy New Year, you.', 'May your good news arrive in threes and your Mondays be short.', 'You made this year lighter. I owe you a brighter one.', 'Whatever this year throws at you, I’m holding the other end.', 'Go be happy on purpose this year. I’ll bring snacks.', 'I hope it all gets a little easier, and a lot louder.'];
const NEXT = ['Design their label', 'Write predictions', 'Add your wish', 'Finish'];
const fresh = () => ({ name: '', from: '', emblem: 'tiger', way: 'rani', known: '', mine: false, since: '', toCity: '', fromCity: '', tips: [{ when: 'any', text: '', custom: '' }, { when: 'rain', text: '', custom: '' }, { when: 'diwali', text: '', custom: '' }], wish: '', pair: M.PAIR, lock: 0, faceBytes: null, face: null });

/* Inside claude.ai a link can only be short, so the owner saves each box beside the page. Anywhere else the box travels in the link. */
const framed = inFrameNow() && !!(window.claude && window.claude.use); let assets, minted = null;
function inFrameNow() { try { return window.top !== window; } catch (e) { return true; } }
let S = fresh(), step = 0, tip = 0, demo = 0, timer = 0, ready = false, box, ideaAt = {}, crop = null, token = '';
const make = id('make'), inFrame = inFrameNow(), root0 = () => inFrame && HOME ? HOME : location.href.split('#')[0];
const link = () => root0() + '#' + token;
M.canSend = () => !framed || !!assets;

/* ---------- colour ---------- */
M.dress = wayId => { const w = M.way(wayId), s = root.style; for (const k of ['field', 'ray', 'key', 'paper', 'tint', 'ground', 'c', 'say', 'on']) s.setProperty('--' + k, w[k]); const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = w.field; };

/* ---------- what the preview shows ---------- */
const data = () => ({ ...S, year: YEAR, known: S.known || M.EMBLEMS[S.emblem].known[0] });
const shown = () => { const z = SAMPLES[demo % SAMPLES.length]; if (step === 0 && !S.name && !S.from) return { ...z, year: YEAR }; return { ...data(), name: S.name || 'Friend', from: S.from || 'you' }; };
const heads = () => step < 2 ? [1, 1, 1] : S.tips.map(t => t.text.trim() ? 1 : 0);
let due = 0; const redraw = () => { if (due || !ready) return; due = requestAnimationFrame(() => { due = 0; const d = shown(); box.set({ ...d, heads: heads() }); }); };
const pane = n => { for (const p of ['pBox', 'pPoster', 'pSky']) id(p).classList.toggle('on', p === n); };

const poster = () => { const cv = id('posterCv'), t = S.tips[tip]; M.paint(cv, 540, 720, 1, (x, w, h) => M.drawPoster(x, w, h, { way: S.way, when: t.when === 'own' ? 'any' : t.when, custom: t.when === 'own' ? t.custom || 'One fine day' : '', i: tip, text: t.text || hint(tip), ghost: !t.text.trim() })); };
let pd = 0; const posterSoon = () => { if (!pd) pd = requestAnimationFrame(() => { pd = 0; poster(); }); };
const sky = () => { const cv = id('skyCv'); M.paint(cv, 360, 640, 1.1, (x, w, h) => { const q = M.drawNight(x, w, h, { ...data(), name: S.name || 'Friend' }); x.save(); x.translate(q.rx, q.ry); x.scale(q.u * .62, q.u * .62); M.drawRocket(new M.Pen(x, M.way(S.way)), YEAR); x.restore(); }); skyText(); };
const skyText = () => { id('skyWish').textContent = S.wish || WISHES[0]; };

/* ---------- pieces of the form ---------- */
const stick = (state, ink) => `<svg viewBox="0 -8 24 66" aria-hidden="true"><rect x="9.5" y="14" width="5" height="42" rx="1" fill="#EDC690" stroke="var(--key)" stroke-width="2"/>` + (state === 'done' ? '<path d="M9.6 14h4.8v20l-1.7-3-1.2 4-1.9-4z" fill="#2B1A1E"/>' : '') + (state === 'now' ? '<g class="fl"><path d="M12-7C18 1 21 6 20 13c-1 6-5 8-8 8s-7-2-8-8C3 7 9 3 12-7Z" fill="#FF8A1F" stroke="var(--key)" stroke-width="2" stroke-linejoin="round"/><path d="M12.4 3C15 7 17 10 16 14c-.6 3-2.400 4-4 4s-3.600-1-4-4c-.4-3 3-5 4.400-11Z" fill="#FFC72C"/></g>' : `<ellipse cx="12" cy="13" rx="5.600" ry="8" fill="${state === 'done' ? '#2B1A1E' : state === 'bare' ? 'none' : ink}" stroke="${state === 'bare' ? 'none' : 'var(--key)'}" stroke-width="2"/>`) + '</svg>';
const INK = ['#E6326E', '#FF8A1F', '#0C7C86', '#2350D2', '#1E9E57'];
const drawSteps = () => { id('steps').replaceChildren(...['Who', 'Label', 'Predict', 'Wish', 'Send'].map((t, i) => { const b = $('button'); b.type = 'button'; b.innerHTML = stick(i < step ? 'done' : i === step ? 'now' : 'next', INK[i]); b.append(t); if (i === step) b.setAttribute('aria-current', 'step'); b.onclick = () => { if (i <= step) go(i); else if (check(true)) go(Math.min(i, reach())); }; return b; })); };
/* how far the box is filled in */
const reach = () => !S.name.trim() || !S.from.trim() ? 0 : S.tips.some(t => !t.text.trim()) ? 2 : !S.wish.trim() ? 3 : 4;

const radios = (host, sel) => host.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; const a = [...host.querySelectorAll(sel)], i = a.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); const n = a[(i + k + a.length) % a.length]; n.focus(); n.click(); });
const mark = (host, sel, val) => host.querySelectorAll(sel).forEach(b => { const on = b.dataset.v === val; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });

const drawWays = () => { id('ways').replaceChildren(...M.WAYS.map(w => { const b = $('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = w.id; b.setAttribute('aria-label', w.name); b.title = w.name; const i = $('i'); i.style.setProperty('--p', w.field); i.style.setProperty('--q', w.ground); b.append(i); b.onclick = () => { S.way = w.id; M.sound.tap(); M.dress(w.id); mark(id('ways'), 'button', w.id); redraw(); tiles(); save(); }; return b; })); mark(id('ways'), 'button', S.way); };

const tiles = () => {
  const host = id('tiles'), way = M.way(S.way);
  if (!host.children.length) {
    for (const v of [...M.EMBLEM_IDS, 'photo', 'dice']) { const b = $('button', 'tile', [$('canvas')]); b.type = 'button'; b.dataset.v = v; b.append(v === 'photo' ? 'Their photo' : v === 'dice' ? 'Surprise me' : M.EMBLEMS[v].name); if (v !== 'dice') b.setAttribute('role', 'radio'); host.append(b); b.onclick = () => pick(v); }
  }
  for (const b of host.children) {
    const v = b.dataset.v; M.paint(b.firstChild, 88, 88, 1, (x, w, h) => {
      const p = new M.Pen(x, way); x.setTransform(w / 400, 0, 0, h / 400, w / 2, h / 2); const disc = v === 'photo' ? 'c' : v === 'dice' ? 'ground' : M.discFor(v, way); p.fill(M.rect(-200, -200, 400, 400), disc);
      if (v === 'photo') { if (S.face) { x.scale(1.23, 1.23); M.drawFace(p, S.face, 163); } else { p.both(M.sym([0, -118], [54, -118, 78, -76, 74, -34], [70, 6, 40, 38, 0, 40]), 'paper', 13).both(M.sym([0, 62], [74, 62, 130, 104, 138, 210], [0, 210]), 'paper', 13); p.line('M0,-78V-6M-36,-42H36', 'key', 15); } }
      else if (v === 'dice') { p.rays(0, 0, 320, 18, 'glow'); x.rotate(-.2); p.at(10, 12, 1, 0, () => p.fill(M.rect(-104, -104, 208, 208, 34), 'key')); p.both(M.rect(-104, -104, 208, 208, 34), 'paper', 13); for (const [a, c] of [[-52, -52], [52, 52], [0, 0], [52, -52], [-52, 52]]) p.fill(M.circ(a, c, 21), 'rani'); }
      else { x.scale(.94, .94); M.drawEmblem(x, v, way, { plate: 'HNY ' + YEAR }); }
    });
  }
  const cur = S.face ? 'photo' : S.emblem; host.querySelectorAll('[role=radio]').forEach(b => { const on = b.dataset.v === cur; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
};
const pick = v => {
  if (v === 'photo') { if (crop || !S.face) id('photo').click(); if (S.face && !crop) id('photo').click(); return; }
  M.sound.wake(); M.sound.tap();
  if (v === 'dice') { const o = M.EMBLEM_IDS.filter(e => e !== S.emblem), w = M.WAYS.filter(q => q.id !== S.way); S.emblem = o[Math.random() * o.length | 0]; S.way = w[Math.random() * w.length | 0].id; S.mine = false; dropFace(true); }
  else { S.emblem = v; dropFace(true); }
  if (!S.mine) { const k = M.EMBLEMS[S.emblem].known; S.known = k[v === 'dice' ? Math.random() * k.length | 0 : 0]; ideaAt.known = 0; id('known').value = S.known; }
  tiles(); save(); box.spin(() => { M.dress(S.way); mark(id('ways'), 'button', S.way); redraw(); });
};

/* ---------- their photo ---------- */
const dropFace = quiet => { S.face = S.faceBytes = null; crop = null; id('crop').hidden = true; id('photo').value = ''; if (!quiet) { tiles(); redraw(); save(); } };
const inkFace = () => {
  if (!crop) return; const { img } = crop, w = img.width, h = img.height, side = Math.min(w, h) / crop.z; crop.x = Math.max(side / 2, Math.min(w - side / 2, crop.x)); crop.y = Math.max(side / 2, Math.min(h - side / 2, crop.y));
  const pad = id('padCv').getContext('2d'); pad.drawImage(img, crop.x - side / 2, crop.y - side / 2, side, side, 0, 0, 320, 320);
  const t = document.createElement('canvas'); t.width = t.height = M.FACE; const x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(id('padCv'), 0, 0, M.FACE, M.FACE);
  const q = x.getImageData(0, 0, M.FACE, M.FACE).data, g = new Float32Array(M.FACE ** 2), inn = []; for (let i = 0; i < g.length; i++) { g[i] = .3 * q[i * 4] + .59 * q[i * 4 + 1] + .11 * q[i * 4 + 2]; const a = i % M.FACE - 31.5, b = (i / M.FACE | 0) - 31.5; if (a * a + b * b < 900) inn.push(g[i]); }
  inn.sort((a, b) => a - b); const lo = inn[inn.length * .03 | 0], hi = inn[inn.length * .97 | 0], mid = inn[inn.length >> 1], sp = Math.max(24, hi - lo), m = Math.max(.12, Math.min(.88, (mid - lo) / sp)), gam = Math.log(.56 - crop.p / 300) / Math.log(m);
  for (let i = 0; i < g.length; i++) { const v = Math.max(0, Math.min(1, (g[i] - lo) / sp)); g[i] = 255 * Math.pow(v, Math.max(.45, Math.min(2.2, gam))); }
  S.faceBytes = M.packFace(g); S.face = M.unpackFace(S.faceBytes); redraw();
};
id('photo').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; let img; try { img = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (err) { img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = URL.createObjectURL(f); }); }
  if (!img) { nag('That file isn’t a picture this browser can read. Try a JPG or PNG.'); return; }
  const m = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * m; c.height = img.height * m; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  crop = { img: c, z: 1.15, p: 0, x: c.width / 2, y: c.height * (c.height > c.width ? .42 : .5) }; id('zoom').value = 1.15; id('punch').value = 0; id('crop').hidden = false; inkFace(); tiles(); save(); id('crop').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
{ const pad = id('pad'); let at = null; pad.onpointerdown = e => { at = [e.clientX, e.clientY]; pad.setPointerCapture(e.pointerId); }; pad.onpointermove = e => { if (!at || !crop) return; const k = Math.min(crop.img.width, crop.img.height) / crop.z / pad.clientWidth; crop.x -= (e.clientX - at[0]) * k; crop.y -= (e.clientY - at[1]) * k; at = [e.clientX, e.clientY]; inkFace(); }; pad.onpointerup = pad.onpointercancel = () => { at = null; tiles(); save(); }; }
id('zoom').oninput = e => { if (crop) { crop.z = +e.target.value; inkFace(); } }; id('punch').oninput = e => { if (crop) { crop.p = +e.target.value; inkFace(); } }; id('zoom').onchange = id('punch').onchange = () => { tiles(); save(); }; id('dropFace').onclick = () => dropFace();

/* ---------- the three matches ---------- */
const whenLabel = t => t.when === 'own' ? t.custom || 'One fine day' : M.WHENS[t.when].label;
const ideasFor = t => t.when === 'own' ? M.WHENS.year.ways : M.WHENS[t.when].ways;
const hint = i => ideasFor(S.tips[i])[0];
const drawTabs = () => id('tabs').replaceChildren(...S.tips.map((t, i) => { const b = $('button'); b.type = 'button'; b.setAttribute('aria-pressed', i === tip); b.innerHTML = stick(t.text.trim() ? 'next' : 'bare', INK[i]); b.append(`Prediction ${i + 1}`); b.onclick = () => { tip = i; match(); }; return b; }));
const drawWhens = () => {
  const host = id('whens'), way = M.way(S.way), ids = [...M.WHEN_IDS, 'own'];
  if (!host.children.length) { for (const v of ids) { const b = $('button', 'when', [$('canvas')]); b.type = 'button'; b.dataset.v = v; b.setAttribute('role', 'radio'); b.append(v === 'own' ? 'Your own' : M.WHENS[v].short); b.onclick = () => { S.tips[tip].when = v; M.sound.tap(); ideaAt.tip = 0; match(true); if (v === 'own') id('own').focus(); save(); }; host.append(b); } }
  for (const b of host.children) { const v = b.dataset.v; M.paint(b.firstChild, 110, 77, 1, (x, w, h) => { const p = new M.Pen(x, way), bg = M.posterInk(way, tip, v); x.fillStyle = bg.ink; x.fillRect(0, 0, w, h); x.setTransform(w / 820, 0, 0, h / 574, w / 2, h / 2); if (v === 'own') { p.rays(0, 0, 700, 22, bg.glow); p.line('M-150,120L90,-120L150,-60L-90,180L-172,202Z', 'key', 30).both('M-150,120L90,-120L150,-60L-90,180L-172,202Z', 'yellow', 13).fill('M60,-90L120,-30L150,-60L90,-120Z', 'pink').line('M60,-90L120,-30', 'key', 12); } else M.WHENS[v].draw(p, bg); }); }
  mark(host, '.when', S.tips[tip].when);
};
const ideas = (host, key, list, use) => { const a = ideaAt[key] || 0, pickd = [0, 1, 2].map(i => list[(a + i) % list.length]); host.replaceChildren(...pickd.map(t => { const b = $('button', 'idea'); b.type = 'button'; b.textContent = t; b.onclick = () => { use(t); M.sound.tap(); }; return b; }), (() => { const b = $('button', 'link'); b.type = 'button'; b.textContent = 'More ideas'; b.onclick = () => { ideaAt[key] = (a + 3) % list.length; ideas(host, key, list, use); }; return b; })()); };
const tipIdeas = () => ideas(id('tipIdeas'), 'tip', ideasFor(S.tips[tip]), t => { S.tips[tip].text = t; id('tip').value = t; tipsChanged(); });
const tipsChanged = () => { drawTabs(); posterSoon(); nag(''); save(); };
const match = soft => { const t = S.tips[tip]; drawTabs(); drawWhens(); id('ownWrap').hidden = t.when !== 'own'; id('own').value = t.custom; id('tip').value = t.text; id('tip').placeholder = hint(tip); id('tipLead').textContent = whenLabel(t); tipIdeas(); posterSoon(); nag(''); id('next').textContent = tip < 2 ? 'Next prediction' : NEXT[2]; if (!soft) { id('posterCv').animate(M.calm.matches ? [] : [{ transform: 'rotate(5deg) translateY(24px) scale(.94)', opacity: .2 }, { transform: 'rotate(-2.2deg)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.15)' }); const w = id('whens').querySelector('[aria-checked=true]'); if (w) id('whens').scrollTo({ left: w.offsetLeft - 90 }); } };
id('own').oninput = e => { S.tips[tip].custom = e.target.value; id('tipLead').textContent = whenLabel(S.tips[tip]); posterSoon(); save(); };
id('tip').oninput = e => { S.tips[tip].text = e.target.value.replace(/\n/g, ' '); tipsChanged(); };

/* ---------- the two on the terraces ---------- */
const pairUp = () => {
  const host = id('pair'), way = M.way(S.way), set = (at, n) => { const q = [...S.pair]; q[at] = (+q[at] + 1) % n; S.pair = q.join(''); M.sound.tap(); pairUp(); sky(); save(); };
  if (!host.children.length) for (const them of [1, 0]) { const box = $('div', 'who', [$('canvas'), $('div', '', [$('b')])]); for (const [t, k, n] of [['Hair', 0, 8], ['Skin', 1, 4], ['Clothes', 2, 6]]) { const b = $('button', 'link'); b.type = 'button'; b.textContent = t; b.dataset.k = t.toLowerCase(); b.onclick = () => set(them * 3 + k, n); box.lastChild.append(b); } host.append(box); }
  [1, 0].forEach((them, i) => { const w = host.children[i], name = them ? S.name || 'Your friend' : 'You'; w.querySelector('b').textContent = name; w.querySelectorAll('button').forEach(b => b.setAttribute('aria-label', `Change ${them ? name + '’s' : 'your'} ${b.dataset.k}`)); M.paint(w.firstChild, 84, 118, 1, (x, W, H) => { const p = new M.Pen(x, way); x.setTransform(W / 84, 0, 0, H / 118, W * .52, H * 1.04); if (them) x.scale(-1, 1); M.person(p, M.looks(S.pair, them), { up: 0, tilt: -.08 }); }); });
};

/* ---------- sending ---------- */
const early = () => new Date(YEAR, 0, 1) > new Date();
/* they may open it now or wait for their own midnight; say when that is for you */
const lockWords = () => { const p = M.place(S.toCity); let t = 'They can open it right away.'; if (early()) { t = 'They can open it right away, or save it for midnight on New Year’s Eve, wherever they live.'; if (p) { const m = M.midnightIn(p[1], YEAR); if (Math.abs(m - new Date(YEAR, 0, 1)) > 6e4) t += ` Midnight in ${p[0]} is ${m.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} on ${m.toLocaleDateString([], { weekday: 'long' })} for you.`; } } id('lockNote').textContent = t; };
const seal = async () => { S.lock = 0; token = await M.pack({ ...data() }); box.words(early() ? 'Open now, or at midnight' : `Happy ${YEAR}`); box.sealed(true); sending(); };
const sending = () => {
  const ready = !framed || (minted && minted.token === token), url = framed ? ready ? minted.url : '' : link(); id('sendRow').hidden = id('url').hidden = !ready; id('mint').hidden = ready || !assets; id('url').value = url;
  id('wa').href = 'https://wa.me/?text=' + encodeURIComponent(`${S.name.trim()}, I made you a New Year surprise! ${early() ? 'Open it now, or save it for midnight' : 'Open it here'}:\n${url}`);
  id('linkNote').textContent = !framed ? 'The whole box travels inside this link. Nothing is saved on a server, and anyone with the link can open it.' : assets ? 'The box is saved with this page. For your friend to open it, first use Share to let anyone with the link in.' : assets === null ? 'You can make boxes and try them here. Sending from this page works only for its owner.' : 'Getting the link ready…';
};
id('mint').onclick = async () => { const b = id('mint'); b.disabled = true; b.textContent = 'Making the link…'; const t = token; try { const r = await assets.upload(new Blob([t], { type: 'text/plain' })); minted = { token: t, url: root0() + '#b-' + String(r.id).replace(/_/g, '--') }; nag(''); } catch (e) { nag('The link could not be made. Try once more.'); } b.disabled = false; b.textContent = 'Make the link'; sending(); if (!id('sendRow').hidden) id('copy').focus(); };
if (framed) { window.claude.use('assets').then(a => { assets = a || null; }, () => { assets = null; }).then(() => { if (step === 4) sending(); }); }
/* a short link points to a box saved beside the page */
const fetchBox = async h => { const r = await fetch('/_blob/' + h.slice(2).replace(/--/g, '_')); if (!r.ok) throw Error('gone'); const t = (await r.text()).trim(); if (!M.isBox(t)) throw Error('not a box'); return M.unpack(t); };
id('copy').onclick = async () => { const b = id('copy'); try { await navigator.clipboard.writeText(id('url').value); b.textContent = 'Link copied'; M.sound.tap(); } catch (e) { id('url').focus(); id('url').select(); b.textContent = 'Select and copy below'; } setTimeout(() => { b.textContent = 'Copy the link'; }, 2400); };
id('url').onfocus = e => e.target.select();
id('preview').onclick = () => { filmOff(); M.sound.wake(); M.openGift(M.clean({ ...data() }), { preview: true, back: () => { make.hidden = false; go(4); } }); make.hidden = true; };

/* same sender, next friend */
id('another').onclick = () => { S = { ...fresh(), from: S.from, fromCity: S.fromCity, pair: S.pair.slice(0, 3) + M.PAIR.slice(3) }; crop = null; minted = null; tip = 0; ideaAt = {}; id('photo').value = ''; id('name').value = ''; id('from').value = S.from; M.sound.slide(); go(0, true); id('name').focus(); save(); };

/* a tall picture for a story or a keepsake */
M.keepsake = (d, all) => {
  const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1920, x = c.getContext('2d'), w = M.way(d.way), p = new M.Pen(x, w), cy = all ? 560 : 900, k = all ? .72 : 1, l = document.createElement('canvas'); x.fillStyle = w.field; x.fillRect(0, 0, W, H); p.rays(W / 2, cy, 2000, 30, 'ray');
  l.width = 900; l.height = 1260; M.drawLabel(l.getContext('2d'), 900, 1260, d); x.save(); x.translate(W / 2, cy); x.scale(k, k); x.rotate(-.045); x.fillStyle = w.key; x.globalAlpha = .3; x.fillRect(-408, -580, 900, 1260); x.globalAlpha = 1; x.drawImage(l, -450, -630); x.restore();
  if (!all) { x.fillStyle = w.on; x.textAlign = 'center'; x.font = '400 62px ' + M.BIG; x.fillText('Three matches, one rocket', W / 2, 1740); x.font = '700 38px "Anek Latin"'; x.fillText(`Happy ${d.year}, ${d.name}`, W / 2, 1806); return c; }
  p.fill(M.notch(80, 1078, 920, 772, 40), '#ffffff'); const t = `${d.from || 'Your friend'}’s predictions`; M.setFont(x, M.fit(x, t, M.BIG, 400, '', 780, 60, 30), M.BIG); x.fillStyle = w.key; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(t, 140, 1168);
  let y = 1212; d.tips.forEach(q => { x.fillStyle = w.key; x.globalAlpha = .16; x.fillRect(140, y, 800, 3); x.globalAlpha = 1; x.strokeStyle = w.key; x.lineWidth = 5; x.strokeRect(142, y + 34, 44, 44); M.text(p, q.when === 'own' ? q.custom || 'One fine day' : M.WHENS[q.when].label, 218, y + 50, 31, { weight: 800, stretch: 'normal', ink: w.say, align: 'left' }); const r = M.layout(x, M.line(q.text), M.CAPS, 500, 'normal', 730, 86, 35, 22, 1.14); M.setFont(x, r.size, M.CAPS, 500, 'normal'); x.fillStyle = w.key; x.textAlign = 'left'; r.lines.forEach((s, i) => x.fillText(s, 218, y + 92 + i * r.size * 1.14)); y += 152; });
  x.globalAlpha = .16; x.fillRect(140, y, 800, 3); x.globalAlpha = 1; const r = M.layout(x, d.wish, M.POSTER, 400, '', 800, 118, 42, 24, 1.12); M.setFont(x, r.size, M.POSTER); r.lines.forEach((s, i) => x.fillText(s, 140, y + 30 + r.size + i * r.size * 1.12)); return c;
};
const DL = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : null;
M.savePicture = (cv, name) => new Promise(done => cv.toBlob(async blob => {
  const file = `${name.replace(/[^\p{L}\p{N} ]+/gu, '').trim() || 'maachis'}.png`;
  if (DL) { const d = await Promise.race([DL, new Promise(r => setTimeout(() => r(null), 1200))]); if (d) try { await d.save({ filename: file, data: blob }); return done(); } catch (e) { if (e && /declin|cancel|abort/i.test(e.message || e.code || '')) return done(); } }
  const url = URL.createObjectURL(blob), touch = matchMedia('(pointer:coarse)').matches;
  if (!inFrame && !touch) { const a = $('a'); a.href = url; a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); return done(); }
  id('shotImg').src = url; id('shotNote').textContent = touch ? 'Press and hold the picture to save it.' : 'Right-click the picture to save it.'; id('shot').hidden = false; id('shotClose').focus(); done();
}, 'image/png'));
id('shotClose').onclick = () => { id('shot').hidden = true; };
id('saveLabel').onclick = () => M.savePicture(M.keepsake(data()), `${S.name} matchbox`);

/* ---------- the video: starts by itself on a first visit, silent until they tap; with music whenever asked ---------- */
const how = id('how'), SEEN = 'maachis.film.2'; let film = null, showing = '', slow = 0, beat = 0;
const music = () => { id('music').classList.toggle('on', !how.muted); id('music').lastChild.textContent = how.muted ? 'Play the music' : 'Music is on'; };
const filmOff = () => { const was = showing; showing = ''; clearTimeout(slow); cancelAnimationFrame(beat); if (film) film.stop(); how.pause(); id('fhost').hidden = id('skip').hidden = true; make.classList.remove('filming', 'watching'); if (was === 'video' && matchMedia('(max-width:860px),(max-height:520px)').matches && !M.calm.matches) id('desk').animate([{ transform: 'translateY(28px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
const filmEnd = () => { filmOff(); M.sound.hush(); if (step === 0) parade(); };
/* where the video can't play, or can't start in time, the same story is drawn live */
const drawn = async asked => {
  showing = 'drawn'; clearTimeout(slow); how.pause(); await fonts(); if (showing !== 'drawn') return; id('vid').hidden = true; make.classList.remove('watching');
  const e = [...document.querySelectorAll('[data-step="0"] h2,[data-step="0"] .lede')].filter(q => q.offsetHeight).pop(); id('sheet').scrollTop = 0; if (e) make.style.setProperty('--desk', Math.ceil(e.getBoundingClientRect().bottom - id('desk').getBoundingClientRect().top + 20) + 'px');
  make.classList.add('filming'); if (!film) film = new M.Film(id('fhost'), { top: innerWidth <= 860 ? 34 : 0, done: filmEnd }); film.el.hidden = false; if (asked) M.sound.wake(); film.play();
};
const filmOn = asked => {
  clearInterval(timer); M.dress('rani'); id('fhost').hidden = id('skip').hidden = false; try { localStorage.setItem(SEEN, '1'); } catch (e) {}
  const net = navigator.connection; if (how.error || (!asked && net && (net.saveData || /2g/.test(net.effectiveType || '')))) return drawn(asked);
  showing = 'video'; if (film) film.el.hidden = true; id('vid').hidden = false; make.classList.add('watching'); if (!how.src) how.src = 'how-it-works.mp4';
  how.muted = !asked; music(); if (how.currentTime) how.currentTime = 0; clearTimeout(slow); slow = setTimeout(() => { if (showing === 'video' && how.currentTime < .05) drawn(asked); }, 8000);
  const lost = () => { if (showing === 'video') drawn(asked); }; how.play().catch(() => { if (showing !== 'video') return; if (how.muted) return lost(); how.muted = true; music(); how.play().catch(lost); });
  const tick = () => { if (showing !== 'video') return; id('vbar').style.transform = `scaleX(${how.duration ? how.currentTime / how.duration : 0})`; beat = requestAnimationFrame(tick); }; cancelAnimationFrame(beat); tick();
};
how.onended = () => { if (showing === 'video') filmEnd(); }; how.onerror = () => { if (showing === 'video') drawn(false); };
id('music').onclick = how.onclick = () => { how.muted = !how.muted; if (!how.muted && how.paused) how.play().catch(() => 0); music(); };
document.addEventListener('visibilitychange', () => { if (showing !== 'video') return; if (document.hidden) how.pause(); else how.play().catch(() => 0); });
for (const t of ['focusin', 'click']) id('sheet').addEventListener(t, e => { if (showing && e.target.closest('input,textarea,button')) filmEnd(); }, true);
id('watch').onclick = () => { filmOn(true); id('skip').focus({ preventScroll: true }); }; id('skip').onclick = () => { filmEnd(); id('watch').focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && showing) id('skip').click(); });
/* sample boxes take turns until someone types */
const parade = () => { clearInterval(timer); M.dress(shown().way); redraw(); if (S.name || S.from || M.calm.matches) return; timer = setInterval(() => { if (document.hidden || document.activeElement === id('name') || document.activeElement === id('from') || make.hidden) return; box.spin(() => { demo++; M.dress(shown().way); redraw(); }); }, 3800); };

/* ---------- moving between steps ---------- */
const nag = t => { id('nag').textContent = t; };
const check = all => {
  const miss = (i, t, el) => { if (step !== i) go(i, true); nag(t); id(el).focus(); return false; };
  if ((step === 0 || all) && !S.name.trim()) return miss(0, 'Add their name first.', 'name');
  if ((step === 0 || all) && !S.from.trim()) return miss(0, 'Add your name too.', 'from');
  if (step === 2) { if (!S.tips[tip].text.trim()) { nag('Write one, or tap an idea.'); id('tip').focus(); return false; } }
  if (step === 3 && !S.wish.trim()) { nag('Write a wish, or tap an idea.'); id('wish').focus(); return false; }
  return true;
};
const go = (n, quiet) => {
  const stay = showing && (n === 0 || quiet); step = n; make.className = 'make step' + n + (S.name || S.from ? ' typed' : '') + (!stay ? '' : showing === 'video' ? ' watching' : ' filming'); clearInterval(timer);
  document.querySelectorAll('.step').forEach(f => { const on = +f.dataset.step === n; f.hidden = !on; f.classList.toggle('in', on); });
  drawSteps(); nag(''); id('next').textContent = NEXT[n] || ''; id('sheet').scrollTop = 0; box.sealed(false); box.open(0); M.dress(shown().way);
  if (!stay) filmOff(); if (n === 0) { pane('pBox'); box.pose('label'); if (stay) redraw(); else parade(); }
  if (n === 1) { if (!S.known) S.known = M.EMBLEMS[S.emblem].known[0]; for (const k of ['known', 'toCity', 'fromCity', 'since']) id(k).value = S[k]; pane('pBox'); box.pose('label'); redraw(); tiles(); drawWays(); id('crop').hidden = !crop; }
  if (n === 2) { pane('pPoster'); const i = S.tips.findIndex(t => !t.text.trim()); tip = i < 0 ? 0 : i; match(); }
  if (n === 3) { pane('pSky'); id('wish').value = S.wish; id('wish').placeholder = WISHES[0]; ideas(id('wishIdeas'), 'wish', WISHES, t => { S.wish = t; id('wish').value = t; skyText(); nag(''); save(); }); requestAnimationFrame(sky); pairUp(); }
  if (n === 4) { pane('pBox'); box.pose('gift'); redraw(); lockWords(); seal(); }
  if (!quiet) document.querySelector(`.step[data-step="${n}"] h2`).focus({ preventScroll: true });
};
id('next').onclick = () => { M.sound.wake(); if (showing) filmEnd(); if (!check()) return; M.sound.slide(); if (step === 2) { const i = S.tips.findIndex(t => !t.text.trim()); if (tip < 2) { tip++; id('sheet').scrollTop = 0; return match(); } if (i >= 0) { tip = i; match(); nag('This one is still empty.'); return; } } go(step + 1); };
id('back').onclick = () => { if (step === 2 && tip > 0) { tip--; return match(); } go(Math.max(0, step - 1)); };
document.querySelectorAll('.step').forEach(f => { f.onsubmit = e => e.preventDefault(); });
/* Enter moves on, the way people expect */
document.querySelectorAll('.step input').forEach(i => i.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); if (i.id === 'name' && S.name.trim() && !S.from.trim()) id('from').focus(); else if (step === 0) id('next').click(); else i.blur(); }));
id('tip').onkeydown = id('wish').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.blur(); } };

/* ---------- typing ---------- */
const bind = (k, fn) => { id(k).oninput = e => { S[k] = e.target.value; if (fn) fn(); nag(''); redraw(); save(); }; };
bind('name', () => { filmOff(); if (S.name && step === 0) { const z = SAMPLES[demo % SAMPLES.length]; if (!S.picked) { S.picked = true; S.emblem = z.emblem; S.way = z.way; S.known = z.known; } clearInterval(timer); make.classList.add('typed'); } M.dress(shown().way); });
bind('from', () => { filmOff(); if (S.from) { clearInterval(timer); make.classList.add('typed'); } }); bind('known', () => { S.mine = !!S.known.trim(); }); bind('toCity'); bind('fromCity'); bind('since', () => { S.since = S.since.replace(/\D/g, '').slice(0, 4); id('since').value = S.since; });
id('wish').oninput = e => { S.wish = e.target.value; skyText(); nag(''); save(); };
id('knownMore').onclick = () => { const all = M.EMBLEMS[S.emblem].known; ideaAt.known = ((ideaAt.known || 0) + 1) % all.length; S.known = all[ideaAt.known]; S.mine = false; id('known').value = S.known; M.sound.tap(); redraw(); save(); };
id('cities').replaceChildren(...M.PLACES.filter(p => !['Bangalore', 'Gurgaon', 'New Delhi'].includes(p[0])).map(p => { const o = $('option'); o.value = p[0]; return o; }));
radios(id('tiles'), '[role=radio]'); radios(id('ways'), 'button'); radios(id('whens'), '.when');

/* ---------- drafts ---------- */
const packed = () => ({ ...S, face: null, faceBytes: S.faceBytes ? [...S.faceBytes] : null, step, tip });
let sv = 0; const save = () => { clearTimeout(sv); sv = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(packed())); } catch (e) {} }, 250); };
const load = d => { if (!d || !Array.isArray(d.tips) || d.tips.length !== 3) return 0; S = { ...fresh(), ...d }; if (S.faceBytes) { S.faceBytes = Uint8Array.from(S.faceBytes); try { S.face = M.unpackFace(S.faceBytes); } catch (e) { S.face = S.faceBytes = null; } } S.way = M.way(S.way).id; if (!M.EMBLEMS[S.emblem]) S.emblem = 'tiger'; return Math.min(reach(), d.step | 0); };
/* start a new box, filled in the other way round */
M.makeFor = d => { ready = true; S = { ...fresh(), name: d.from, from: d.name, toCity: d.fromCity, fromCity: d.toCity, since: d.since, pair: (d.pair || M.PAIR).slice(3) + (d.pair || M.PAIR).slice(0, 3), picked: true }; const w = M.WAYS.filter(q => q.id !== d.way), e = M.EMBLEM_IDS.filter(q => q !== d.emblem); S.way = w[Math.random() * w.length | 0].id; S.emblem = e[Math.random() * e.length | 0]; crop = null; id('name').value = S.name; id('from').value = S.from; make.hidden = false; go(1); save(); };

/* ---------- open the shop ---------- */
const fonts = () => Promise.race([Promise.all(['400 20px Shrikhand', '400 20px Rakkas', '800 condensed 20px "Anek Latin"', '700 condensed 20px "Anek Latin"', '600 condensed 20px "Anek Latin"', '600 20px "Anek Latin"'].map(f => document.fonts.load(f, 'Radhika 2027'))), new Promise(r => setTimeout(r, 3500))]);
M.deva = text => M.DEVA.test(text) ? Promise.all(['400 20px "Rozha One"', '800 20px "Anek Devanagari"'].map(f => document.fonts.load(f, text))).catch(() => 0) : Promise.resolve();
const fit = () => { const r = id('pBox').getBoundingClientRect(); if (r.width) box.size(Math.max(.3, Math.min(r.width / 390, r.height / 500, 1.5))); };
const start = async saved => {
  if (root.classList.contains('intro')) filmOn(); root.classList.remove('intro');
  box = new M.Box(id('pBox')); box.follow(id('stage'), 1); M.dress('rani'); await fonts(); fit(); new ResizeObserver(fit).observe(id('pBox'));
  const h = location.hash.slice(1);
  if (M.isBox(h) || /^b-.+/.test(h)) { let d = null; try { d = h[1] === '-' ? await fetchBox(h) : M.unpack(h); } catch (e) {} root.classList.remove('gift'); if (d) { make.hidden = true; document.title = `A New Year surprise for ${d.name}`; await M.deva(d.name + d.from + d.wish + d.tips.map(t => t.text).join('')); M.openGift(d, { token: h }); return; } ready = true; make.hidden = false; go(0); nag('That link didn’t open. Ask them to send it again.'); return; }
  root.classList.remove('gift');
  let d = saved; try { localStorage.removeItem('maachis.draft.1'); } catch (e) {} if (!d) try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  const typed = { name: id('name').value, from: id('from').value }; const at = load(d); ready = true; if (typed.name) S.name = typed.name; if (typed.from) S.from = typed.from; await M.deva(S.name + S.from + S.known + S.wish); id('name').value = S.name; id('from').value = S.from; go(at, true);
};
document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { if (ready && !make.hidden) { redraw(); if (step === 2) posterSoon(); } });
let late = 0; document.addEventListener('input', e => { if (M.DEVA.test(e.target.value || '')) { clearTimeout(late); late = setTimeout(() => M.deva(e.target.value).then(redraw), 60); } });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (M.isBox(h) || /^b-.+/.test(h)) location.reload(); });
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(packed); if (hot && hot.ready) hot.ready(d => start(d && d.tips ? d : null)); else start(hot && hot.data && hot.data.tips ? hot.data : null);
})();
