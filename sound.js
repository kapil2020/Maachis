/* sound.js: every sound is made on the spot. No audio files */
(() => {
'use strict';
const M = window.M; let A, out, hiss, flameNode, song;
const S = M.sound = {
  on: true,
  wake() { try { if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); const c = A.createDynamicsCompressor(); out = A.createGain(); out.gain.value = S.on ? .9 : 0; out.connect(c); c.connect(A.destination); hiss = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.state === 'suspended') A.resume(); } catch (e) { A = null; } },
  toggle() { S.on = !S.on; S.wake(); if (out) out.gain.setTargetAtTime(S.on ? .9 : 0, A.currentTime, .05); return S.on; },
};
const live = () => A && S.on && A.state === 'running';
const noise = ({ type = 'bandpass', f0 = 1000, f1 = f0, q = 1, dur = .3, gain = .3, attack = .005, at = 0 }) => {
  if (!live()) return; const t = A.currentTime + at, n = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); n.buffer = hiss; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random()); n.stop(t + dur + .05);
};
const tone = ({ type = 'sine', f0 = 440, f1 = f0, dur = .3, gain = .2, attack = .004, at = 0 }) => { if (!live()) return; const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); };
Object.assign(S, {
  tap() { noise({ f0: 1900, f1: 700, q: 2, dur: .06, gain: .16 }); },
  rattle() { for (let i = 0; i < 9; i++) { const at = i * .045 + Math.random() * .03; noise({ f0: 2300 + Math.random() * 1700, f1: 1100, q: 5, dur: .05, gain: .34 * (1 - i / 12), at }); tone({ type: 'triangle', f0: 620 + Math.random() * 380, f1: 300, dur: .04, gain: .05, at }); } },
  slide() { noise({ type: 'lowpass', f0: 500, f1: 1700, q: .6, dur: .42, gain: .3, attack: .12 }); noise({ f0: 2600, f1: 1500, q: 3, dur: .06, gain: .2, at: .4 }); },
  tear() { for (let i = 0; i < 26; i++) noise({ type: 'highpass', f0: 2200 + Math.random() * 2600, dur: .025 + Math.random() * .03, gain: .1 + Math.random() * .2, at: i * .013 }); },
  scratch(v) { noise({ f0: 2100 + v * 1500, f1: 1500, q: .8, dur: .05, gain: Math.min(.34, .05 + v * .17) }); },
  light() { noise({ type: 'highpass', f0: 1200, f1: 5200, q: .4, dur: .3, gain: .5 }); noise({ type: 'lowpass', f0: 5200, f1: 380, q: .8, dur: .85, gain: .5, attack: .03 }); for (let i = 0; i < 12; i++) noise({ type: 'highpass', f0: 3600, dur: .012, gain: .3 * Math.random(), at: .1 + Math.random() * .6 }); },
  flame(go) { if (flameNode) { const f = flameNode; flameNode = null; clearInterval(f.id); if (A) { f.g.gain.setTargetAtTime(0, A.currentTime, .06); setTimeout(() => { try { f.n.stop(); } catch (e) {} }, 500); } } if (!go || !live()) return; const n = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); n.buffer = hiss; n.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .05; n.connect(f); f.connect(g); g.connect(out); n.start(); flameNode = { n, g, id: setInterval(() => { if (!live()) return; g.gain.setTargetAtTime(.03 + Math.random() * .05, A.currentTime, .1); if (Math.random() < .35) noise({ type: 'highpass', f0: 3000, dur: .012, gain: .12 * Math.random() }); }, 170) }; },
  blow() { noise({ f0: 900, f1: 260, q: .5, dur: .42, gain: .42, attack: .07 }); noise({ type: 'highpass', f0: 4200, dur: .5, gain: .035, at: .3, attack: .1 }); },
  fuse(sec) { for (let i = 0; i < sec * 30; i++) noise({ type: 'highpass', f0: 3000 + Math.random() * 3000, dur: .03, gain: .05 + Math.random() * .12, at: i / 30 }); },
  launch() { noise({ f0: 500, f1: 2600, q: .7, dur: 1.25, gain: .4, attack: .05 }); tone({ f0: 700, f1: 2300, dur: 1.1, gain: .045 }); },
  boom(k = 1) { tone({ f0: 150, f1: 38, dur: .75 * k, gain: .55 * k }); noise({ type: 'lowpass', f0: 2400, f1: 160, q: .4, dur: .9 * k, gain: .45 * k }); for (let i = 0; i < 26 * k; i++) noise({ type: 'highpass', f0: 3800 + Math.random() * 2400, dur: .015, gain: .16 * Math.random() * k, at: .25 + Math.random() * .9 }); },
  /* Auld Lang Syne, the old tune, on a music box */
  song() {
    if (!live()) return; S.hush(); const n = { C4: 523.25, D4: 587.33, F4: 698.46, G4: 783.99, A4: 880, C5: 1046.5, D5: 1174.66 }, B = .56, g = A.createGain(); g.gain.value = .9; g.connect(out); song = g;
    const pluck = (f, t, v) => { for (const [m, a, l] of [[1, v, 1.7], [2, v * .22, .9], [4.02, v * .1, .3]]) { const o = A.createOscillator(), e = A.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(a, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + l); o.connect(e); e.connect(g); o.start(t); o.stop(t + l + .05); } };
    let t = A.currentTime + .15; const bars = [174.61, 130.81, 174.61, 116.54, 174.61, 130.81, 146.83, 174.61], t0 = t + B;
    for (const w of ['C4 1', 'F4 1.5', 'F4 .5', 'F4 1', 'A4 1', 'G4 1.5', 'F4 .5', 'G4 1', 'A4 1', 'F4 1.5', 'F4 .5', 'A4 1', 'C5 1', 'D5 3', 'D5 1', 'C5 1.5', 'A4 .5', 'A4 1', 'F4 1', 'G4 1.5', 'F4 .5', 'G4 1', 'A4 1', 'F4 1.5', 'D4 .5', 'D4 1', 'C4 1', 'F4 3']) { const [k, l] = w.split(' '); pluck(n[k], t, .13); t += l * B; }
    bars.forEach((f, i) => { pluck(f * 2, t0 + i * 4 * B, .07); pluck(f * 3, t0 + (i * 4 + 2) * B, .045); });
  },
  hush() { if (song && A) { song.gain.setTargetAtTime(0, A.currentTime, .15); song = null; } },
});
document.addEventListener('visibilitychange', () => { if (!A) return; if (document.hidden) A.suspend(); else A.resume(); });
})();
