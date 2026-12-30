/* pack.js: folds a whole matchbox, photo included, into the end of a link.
   Nothing is stored on a server: whoever has the link has the box. */
(() => {
'use strict';
const M = window.M;
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/* letters, digits and hyphens only, so no app mangles the link */
const toText = bytes => { let s = '', a = 0, n = 0; const put = v => { s += v < 62 ? ABC[v] : v === 62 ? '-A' : '-B'; }; for (const b of bytes) { a = a << 8 | b; n += 8; while (n >= 6) { n -= 6; put(a >> n & 63); } a &= (1 << n) - 1; } if (n) put(a << 6 - n & 63); return s; };
const toBytes = s => { const out = []; let a = 0, n = 0; for (let i = 0; i < s.length; i++) { let v; if (s[i] === '-') { v = { A: 62, B: 63 }[s[++i]]; } else v = ABC.indexOf(s[i]); if (v === undefined || v < 0) throw Error('bad letter'); a = a << 6 | v; n += 6; if (n >= 8) { n -= 8; out.push(a >> n & 255); a &= (1 << n) - 1; } } return Uint8Array.from(out); };

const deflate = async bytes => { try { const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); } catch (e) { return null; } };
/* our own unpacker, so the box also opens on older phones */
const inflate = src => {
  const out = []; let pos = 0, bit = 0, buf = 0;
  const bits = n => { while (bit < n) { if (pos >= src.length) throw Error('short'); buf |= src[pos++] << bit; bit += 8; } const v = buf & (1 << n) - 1; buf >>>= n; bit -= n; return v; };
  const tree = l => { const c = new Uint16Array(16), o = new Uint16Array(17), s = new Uint16Array(l.length); for (const v of l) c[v]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i + 1] = o[i] + c[i]; l.forEach((v, i) => { if (v) s[o[v]++] = i; }); return { c, s }; };
  const sym = t => { let code = 0, first = 0, at = 0; for (let i = 1; i < 16; i++) { code |= bits(1); const c = t.c[i]; if (code - c < first) return t.s[at + code - first]; at += c; first = first + c << 1; code <<= 1; } throw Error('code'); };
  const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0], DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  for (let last = 0; !last;) {
    last = bits(1); const type = bits(2);
    if (type === 0) { bit = 0; buf = 0; const n = src[pos] | src[pos + 1] << 8; pos += 4; for (let i = 0; i < n; i++) out.push(src[pos++]); continue; }
    let L, D;
    if (type === 1) { const a = []; for (let i = 0; i < 288; i++) a.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); L = tree(a); D = tree(Array(30).fill(5)); }
    else if (type === 2) { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = Array(19).fill(0); for (let i = 0; i < nc; i++) cl[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]] = bits(3); const C = tree(cl), a = []; while (a.length < nl + nd) { const s = sym(C); if (s < 16) a.push(s); else { const p = s === 16 ? a[a.length - 1] : 0; for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r--;) a.push(p); } } L = tree(a.slice(0, nl)); D = tree(a.slice(nl, nl + nd)); }
    else throw Error('block');
    for (;;) { let s = sym(L); if (s < 256) out.push(s); else if (s === 256) break; else { s -= 257; const n = LB[s] + bits(LX[s]), q = sym(D), d = DB[q] + bits(DX[q]); if (d > out.length) throw Error('far'); for (let i = 0; i < n; i++) out.push(out[out.length - d]); } if (out.length > 60000) throw Error('big'); }
  }
  return Uint8Array.from(out);
};

/* ---------- a face in about 500 bytes: 64 by 64 greys, squeezed the way a photo file is ---------- */
const N = 64, C8 = [...Array(8)].map((_, u) => [...Array(8)].map((_, x) => Math.cos((2 * x + 1) * u * Math.PI / 16) * (u ? .5 : Math.SQRT1_2 / 2)));
const ZZ = (() => { const z = []; for (let s = 0; s < 15; s++) for (let i = 0; i <= s; i++) { const a = s % 2 ? i : s - i, b = s - a; if (a < 8 && b < 8) z.push(a * 8 + b); } return z; })();
const QT = ZZ.map((k, i) => i ? 15 + ((k >> 3) + (k & 7)) * 8.4 : 13);
const packFace = px => {
  const out = []; let prev = 0;
  for (let by = 0; by < N; by += 8) for (let bx = 0; bx < N; bx += 8) {
    const c = []; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += (px[(by + y) * N + bx + x] - 128) * C8[v][y] * C8[u][x]; c.push(s); }
    const q = ZZ.map((k, i) => Math.round(c[k] / QT[i])), dc = Math.max(-127, Math.min(127, q[0] - prev)); prev += dc; out.push(dc + 128);
    let run = 0; for (let i = 1; i < 64; i++) { let l = q[i]; if (!l) { run++; continue; } while (run > 14) { out.push(0x1f); run -= 15; } if (l > 7 || l < -7) { l = Math.max(-127, Math.min(127, l)); out.push(run << 4 | 14, l + 128); } else out.push(run << 4 | (l < 0 ? l + 7 : l + 6)); run = 0; } out.push(0x0f);
  }
  return Uint8Array.from(out);
};
const unpackFace = b => {
  const px = new Float32Array(N * N); let p = 0, prev = 0;
  for (let by = 0; by < N; by += 8) for (let bx = 0; bx < N; bx += 8) {
    const c = new Float32Array(64); prev += b[p++] - 128; c[0] = prev * QT[0];
    for (let i = 1; p < b.length;) { const t = b[p++]; if (t === 0x0f) break; if (t === 0x1f) { i += 15; continue; } i += t >> 4; let l = t & 15; l = l === 14 ? b[p++] - 128 : l < 7 ? l - 7 : l - 6; if (i < 64) c[ZZ[i]] = l * QT[i]; i++; }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let s = 128; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) if (c[v * 8 + u]) s += c[v * 8 + u] * C8[v][y] * C8[u][x]; px[(by + y) * N + bx + x] = Math.max(0, Math.min(255, s)); }
  }
  return { n: N, px };
};
Object.assign(M, { FACE: N, packFace, unpackFace });

/* ---------- the box itself ---------- */
M.MAX = { name: 18, from: 24, known: 34, city: 24, text: 84, custom: 26, wish: 150 };
const cut = (s, n) => [...String(s == null ? '' : s).replace(/[\u0000-\u001f]+/g, ' ')].slice(0, n).join('').trim();
M.clean = d => ({
  year: Math.min(2100, Math.max(2024, d.year | 0 || 2027)), name: cut(d.name, M.MAX.name), from: cut(d.from, M.MAX.from), emblem: M.EMBLEMS[d.emblem] ? d.emblem : 'tiger', way: M.way(d.way).id,
  known: cut(d.known, M.MAX.known), since: +d.since > 1900 && +d.since < 2100 ? +d.since : '', toCity: cut(d.toCity, M.MAX.city), fromCity: cut(d.fromCity, M.MAX.city),
  tips: [0, 1, 2].map(i => { const t = (d.tips || [])[i] || {}; return { when: M.WHENS[t.when] || t.when === 'own' ? t.when : ['any', 'rain', 'diwali'][i], custom: cut(t.custom, M.MAX.custom), text: cut(t.text, M.MAX.text) }; }),
  wish: cut(d.wish, M.MAX.wish), pair: /^[0-7][0-3][0-5][0-7][0-3][0-5]$/.test(d.pair || '') ? d.pair : M.PAIR, lock: d.lock ? 1 : 0, faceBytes: d.faceBytes || null, face: d.face || null,
});
M.pack = async raw => {
  const d = M.clean(raw), j = [d.year, d.name, d.from, d.emblem, d.way, d.known, d.since, d.toCity, d.fromCity, d.tips.map(t => t.when === 'own' ? [t.when, t.text, t.custom] : [t.when, t.text]), d.wish, d.lock, d.pair];
  const t = new TextEncoder().encode(JSON.stringify(j)), f = raw.faceBytes || new Uint8Array(0), all = new Uint8Array(2 + t.length + f.length); all[0] = t.length >> 8; all[1] = t.length & 255; all.set(t, 2); all.set(f, 2 + t.length);
  const z = await deflate(all), body = z && z.length < all.length ? z : all, out = new Uint8Array(body.length + 2); let sum = 7; for (const b of body) sum = sum * 31 + b & 255; out[0] = body === z ? 1 : 0; out[1] = sum; out.set(body, 2);
  return 'm' + toText(out);
};
M.unpack = s => {
  const b = toBytes(s.slice(1)), body = b.slice(2); let sum = 7; for (const v of body) sum = sum * 31 + v & 255; if (sum !== b[1]) throw Error('cut short');
  const all = b[0] === 1 ? inflate(body) : body, n = all[0] << 8 | all[1], j = JSON.parse(new TextDecoder().decode(all.slice(2, 2 + n))), f = all.slice(2 + n);
  const [year, name, from, emblem, way, known, since, toCity, fromCity, tips, wish, lock, pair] = j;
  return M.clean({ year, name, from, emblem, way, known, since, toCity, fromCity, tips: tips.map(t => ({ when: t[0], text: t[1], custom: t[2] })), wish, lock, pair, faceBytes: f.length > 60 ? f : null, face: f.length > 60 ? unpackFace(f) : null });
};
M.isBox = h => /^m[A-Za-z0-9-]{40,}$/.test(h);
})();
