// ===== Swing for the Jazz Standards =====
// Bryant (Dec 30): "On the jazz section, find some realistic, like swing drums that we can use for those songs."
// The drums are a real jazz kit: Virtuosity Drums by Versilian Studios and Karoryfer Samples, played by Austin McMahon and
// recorded at Virtuosity Musical Instruments in Boston, in the public domain (CC0). drums/swing-kit.mp3 holds single hits of it,
// several of each, soft and loud, so no two in a row are the same recording. The beat they play is written here the way a
// jazz drummer keeps time: the ride cymbal's "ding, ding-a, ding, ding-a", the hi-hat foot on 2 and 4, a bass drum you feel
// more than hear, a few soft snare answers, and a small fill and a cymbal every eight bars. It follows the song, so a fill
// leads into a new line and the last bar ends with a cymbal that rings.
// The piano swings with them: two eighth notes are played long and short, as jazz players read them. The slower the beat, the
// longer the long one. Songs written in sixteenth notes swing those instead, and the drums play twice as fast under them.
const SWING = {
  file: 'drums/swing-kit.mp3', raw: null, buf: null, start: 0, started: false, last: {}, vol: 1.7, loud: 1,
  // where each hit is in the file, in seconds after the short click at its start, and how long it rings
  kit: {
    ride: [[.204, 1.993], [2.2613, 1.993], [4.3185, 1.996], [6.3785, 1.996], [8.4385, 1.996], [10.4985, 1.996]],
    hat: [[12.5585, .341], [12.9636, .337], [13.3647, .345], [13.7736, .315]],
    kick: [[14.1523, .446], [14.6623, .446], [15.1723, .446], [15.6823, .446], [16.1923, .446], [16.7023, .446]],
    ghost: [[17.2123, .446], [17.7223, .446], [18.2323, .446], [18.7423, .446], [19.2523, .446], [19.7623, .446]],
    snare: [[20.2723, .596], [20.9323, .596], [21.5923, .596], [22.2523, .596]],
    stick: [[22.9123, .346], [23.3222, .346], [23.7322, .346], [24.1422, .346]],
    crash: [[24.5522, 2.996], [27.6122, 2.996], [30.6722, 2.996]],
    hi: [[33.7322, .996], [34.7922, .996]], mid: [[35.8522, 1.096], [37.0122, 1.096]], low: [[38.1722, 1.196], [39.4318, 1.196]]
  },
  trim: { ride: 1, hat: .6, kick: .48, ghost: .5, snare: .5, stick: .5, crash: .75, hi: .5, mid: .5, low: .5 }
};
function swingLoad(){
  if (SWING.started || typeof fetch !== 'function') return; SWING.started = true;
  fetch(SWING.file).then(r => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(d => { SWING.raw = d; if (ctx) swingDecode(); }).catch(() => { SWING.started = false; });
}
function swingDecode(){
  const d = SWING.raw; if (!d) return; SWING.raw = null;
  try { const p = ctx.decodeAudioData(d, b => { if (b && b.length) { SWING.start = loopStart(b) + .001; SWING.buf = b; } }, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
// How far into the beat the second eighth note comes: a straight one is .5. d is the length of the swung beat in seconds.
const swingAt = d => Math.max(.58, Math.min(.7, .7 - (60 / d - 60) * .0006));
// How a song swings: u is the beat that is cut in long and short (1, or half a beat in a song full of sixteenth notes)
function swingOf(M, q){
  const part = e => ((e.t % 1) + 1) % 1, near = (a, b) => Math.abs(a - b) < .01, u = M.ev.filter(e => near(part(e), .25)).length > 20 ? .5 : 1, three = new Set(), half = new Set();
  M.ev.forEach(e => { const f = part(e), b = Math.floor(e.t + 1e-6); if (near(f, 1 / 3) || near(f, 2 / 3) || near(f, 1 / 6) || near(f, 5 / 6)) three.add(b); const k = Math.floor((e.t + 1e-6) / u), g = (e.t / u % 1 + 1) % 1; if (near(g, .5)) half.add(k); });
  // a drummer plays up to a fuller piano: more notes to a beat, a little more drums
  const full = M.ev.length / Math.max(1, M.end);
  return { u, s: swingAt(q * u), three, half, loud: Math.max(1, Math.min(1.8, Math.sqrt(full / 1.2))) };
}
// Beat t of the written music, where it is played
function swingT(W, t){
  if (W.three.has(Math.floor(t + 1e-6))) return t; // triplets are even already
  const k = Math.floor((t + 1e-6) / W.u), g = t / W.u - k; if (g < .01 || g > .99) return t;
  return (k + (g <= .51 ? g * 2 * W.s : W.half.has(k) || g < .74 ? W.s + (g - .5) * 2 * (1 - W.s) : Math.max(W.s, g - .25 + (W.s - .5)))) * W.u; // a dotted eighth and a sixteenth swing like two eighths
}
// The same "chance" every time the same bar of a song comes by
const swingRnd = (...a) => { let h = 2166136261; a.forEach(x => { h = Math.imul(h ^ (x + 7919), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; }); return (h >>> 0) / 4294967296; };
function swingHit(k, when, v){
  const a = audio(), L = SWING.kit[k]; let i = Math.floor(Math.random() * L.length);
  if (k === 'ride') i = Math.min(5, (v > .58 ? 4 : v > .42 ? 2 : 0) + (i % 2)); // the tip of the stick for the soft ones
  if (i === SWING.last[k]) i = k === 'ride' ? i ^ 1 : (i + 1) % L.length; SWING.last[k] = i;
  const at = Math.max(a.currentTime, when - .004), src = a.createBufferSource(), g = a.createGain(); src.buffer = SWING.buf;
  src.playbackRate.value = 1 + (Math.random() - .5) * (k === 'ride' || k === 'crash' ? .012 : .006); g.gain.value = v * SWING.trim[k] * SWING.vol * SWING.loud * (.94 + Math.random() * .12);
  src.connect(g).connect(drumGate(out)); src.start(at, SWING.start + L[i][0] - .004, L[i][1] + .004);
}
// One beat of the song. T is when it sounds, q its length in seconds, k its number (0 is the first full bar's beat 1).
function swingBeat(T, k, q, o){
  swingLoad(); if (!SWING.buf) { if (ctx && SWING.raw) swingDecode(); woodBlock(T, k % 4 === 0, .6); return; }
  const W = o.W, n = 1 / W.u; SWING.loud = W.loud; for (let i = 0; i < n; i++) swingOne(T + i * q * W.u, k * n + i, q * W.u, o, n);
}
// what the left hand and the bass drum answer with, in eighth notes of the bar (0 is beat 1, 1 is the "and" of 1): s snare, k bass drum, x the rim
const SWING_COMP = ['', '', '7s', '3s', '1s 4s', '3s 6k', '5s', '1s 3k', '7k', '2s 7s', '3k 5s', '1s 7s', '5k', '3s 7k'], SWING_SLOW = ['6x', '6x', '6x', '6x 3s', '2x 6x', '6x 7k', '7s', '6x 5s'];
const SWING_FILL = [[[4, 's', .3], [5, 's', .38], [6, 'hi', .45], [7, 'low', .5]], [[6, 's', .4], [6.67, 's', .3], [7.33, 'mid', .46]], [[5, 's', .3], [6, 'S', .42], [7, 'k', .5]], [[4, 'S', .34], [4.67, 's', .32], [5.33, 's', .36], [6, 'hi', .42], [6.67, 'mid', .44], [7.33, 'low', .48]], [[3, 's', .3], [5, 's', .36], [7, 'S', .42]]];
function swingOne(T, k, q, o, n){
  const b = ((k % 4) + 4) % 4, bar = Math.floor(k / 4), seed = o.seed, R = (...x) => swingRnd(seed, ...x), off = q * o.W.s, end = o.last * n, slow = q > .7, quick = q < .3;
  const late = (d, x) => (d + (Math.random() - .5) * (x || 6)) / 1000;
  if (k < o.first * n) { // the count: the sticks and the foot
    if (n === 1 || k % n === 0) swingHit('stick', T, .7); if (b % 2) swingHit('hat', T + late(1), .6);
    if (k === o.first * n - 1) swingHit('ghost', T + off + late(3), .3); return;
  }
  if (k >= end) { if (k === end) { swingHit('crash', T, .5); swingHit('kick', T + late(0, 2), .6); } return; } // the last bar: one cymbal, left to ring
  const len = 8 * (n > 1 ? 2 : 1), at = ((bar % len) + len) % len, fill = at === len - 1 && k + 4 < end + 4, top = at === 0 && b === 0 && k > 0 && k > o.first * n;
  // the ride leads
  if (top && R(bar, 1) < .7) { swingHit('crash', T + late(0, 3), .42); swingHit('kick', T + late(1, 3), .5); }
  else swingHit('ride', T + late(-1, 5), (b % 2 ? .64 : .54) + (R(k, 2) - .5) * .08);
  if (b % 2 ? R(k, 3) > (quick ? .25 : .06) : R(k, 3) > .93) swingHit('ride', T + off + late(-1, 6), .38 + R(k, 4) * .08);
  if (b % 2) swingHit('hat', T + late(1, 4), .62 + R(k, 5) * .08);
  // the bass drum, feathered on every beat
  if (!top) swingHit('kick', T + late(2, 4), .17 + R(k, 6) * .05);
  if (fill) { const F = SWING_FILL[Math.floor(R(bar, 7) * SWING_FILL.length)]; F.forEach(([e, w, v]) => { if (Math.floor(e / 2) !== b) return; const p = e % 2, d = e % 1 ? p / 2 * q : p ? off : 0; swingHit(w === 's' ? 'ghost' : w === 'S' ? 'snare' : w === 'k' ? 'kick' : w, T + d + late(4), v); }); return; }
  const C = slow ? SWING_SLOW : SWING_COMP, f = C[Math.floor(R(bar, 8) * C.length)]; if (!f) return;
  f.split(' ').forEach((x, i) => { const e = Number(x[0]), w = x[1]; if (Math.floor(e / 2) !== b) return; const t = T + (e % 2 ? off : 0) + late(6, 8), v = R(bar, 9, i);
    if (w === 'x') swingHit('stick', t, .62 + v * .1); else if (w === 'k') swingHit('kick', t, .36 + v * .12); else swingHit('ghost', t, .2 + v * .16); });
}
