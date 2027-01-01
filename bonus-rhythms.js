// ===== Bonus Rhythms =====
// Bryant (Jan 1, 2027): "Add this to one path under scales ... separate the patterns out so you can practice like pattern
// one, practice pattern two and so on", with his sheet "Bonus Rhythms". These are the ten patterns, note for note, as the
// sheet has them in C major. Each one opens as its own page with Learn, Practice and Play (songs.js draws and plays it),
// in all 12 keys, and from a scale's page in that scale.
//
// Written as songs.js reads songs (see songbooks.js): | splits the bars, ' is an octave up, e eighth, u dotted sixteenth,
// i thirty-second, x an eighth of a triplet, :s6/4 a sixteenth of a sextuplet, :s5/4 of a quintuplet; no letter is a
// quarter. The letters stand for steps of the scale (C is its first note), so the patterns move to any key and scale.
// m is the quarter notes in a bar. Pattern 5 changes meter every bar, so it lists each bar's, and clicks in eighth notes.
const BR_PATTERNS = [
  { m: 3, rh: "C De Ee F:s6/4 G:s6/4 A:s6/4 B:s6/4 C':s6/4 D':s6/4 | E' F'e G'e A':s6/4 B':s6/4 C'':s6/4 B':s6/4 A':s6/4 G':s6/4" },
  { m: 2, rh: "Cu Di Eu Fi G:s6/4 A:s6/4 B:s6/4 C':s6/4 D':s6/4 E':s6/4 | F'u G'i A'u B'i C'':s6/4 B':s6/4 A':s6/4 G':s6/4 F':s6/4 E':s6/4" },
  { m: 2, rh: "C D:s6/4 E:s6/4 F:s6/4 G:s6/4 A:s6/4 B:s6/4 | C' D':s6/4 E':s6/4 F':s6/4 G':s6/4 A':s6/4 B':s6/4" },
  { m: 3, rh: "Cx Dx Ex Fe Ge Ae Be | C'x D'x E'x F'e G'e A'e B'e" },
  { sig: '6/8', bt: 1, meters: ['6/8', '5/8', '6/8', '5/8'], rh: "C De E Fe | Ge Ae Be C'e D'e | E' F'e G' A'e | B'e C''e B'e A'e G'e" },
  { m: 6, rh: "C De Ee Fx Gx Ax Bs C's D's E's F':s5/4 G':s5/4 A':s5/4 B':s5/4 C'':s5/4 B':s6/4 A':s6/4 G':s6/4 F':s6/4 E':s6/4 D':s6/4 | C' Be Ae Gx Fx Ex Ds Cs Ds Es F:s5/4 G:s5/4 A:s5/4 B:s5/4 C':s5/4 D':s6/4 E':s6/4 F':s6/4 G':s6/4 A':s6/4 B':s6/4" },
  { m: 4, rh: "Ce De Ex Fx Gx As Bs C's D's E'x F'x G'x | A'e B'e C''x B'x A'x G's F's E's D's C'x Bx Ax" },
  { m: 3, rh: "Ce De E F | G Ae Be C' | D'e E'e F' G' | A' B'e C''e B'" },
  { m: 4, rh: "C:s5/4 D:s5/4 E:s5/4 F:s5/4 G:s5/4 Ae Be C'e D'e E'x F'x G'x | A':s5/4 B':s5/4 C'':s5/4 B':s5/4 A':s5/4 G'e F'e E'e D'e C'x Bx Ax" },
  { m: 5, rh: "Cx Dx Ex Fe Ge Ae Be C'e D'e E'x F'x G'x | A'x B'x C''x B'e A'e G'e F'e E'e D'e C'x Bx Ax" }
];
const brSig = p => p.meters ? p.meters.slice(0, 2).join(' and ') : p.m + '/4';
// a book of its own that never shows among the songs (hidden): songs.js gives its pages Learn, Practice and Play
SG_BOOKS.push({ id: 'BR', br: true, hidden: true, sec: 'Bonus Rhythms', c: '#2f9e78', what: 'Rhythm patterns for your scales',
  songs: BR_PATTERNS.map((p, i) => Object.assign({ t: 'Pattern ' + (i + 1), br: true, key: 'br-' + (i + 1), by: 'rh', from: 'Bonus Rhythms', how: '' }, p)) });
const BR_BOOK = SG_BOOKS.length - 1;
const brMajor = () => HOUSES.findIndex(h => h.name === 'Ionian (Major)');
// the patterns walk two octaves of a seven-note scale; the other scale types don't have the steps they are written on
const brFits = i => { const h = HOUSES[i]; return !!h && !h.arp && h.scale.length === 8; };
// The pattern's letters stand for steps of the scale picked: the same step of that scale in the key on screen, spelled and
// fingered as its own page does it, the right hand starting where the scale page's right hand starts
function brMap(ev, house, pc){
  const H = HOUSES[house], s = { H, r1: pc, sc: scaleMidiOct(pc, H.scale, 1) }, hm = handMap(s, 2), spell = scaleSpelling(s, hm.midis.rh);
  ev.forEach(e => {
    const o = Math.floor((e.n - 60) / 12), k = o * 7 + [0, 2, 4, 5, 7, 9, 11].indexOf(e.n - 60 - 12 * o), x = spell[k];
    e.n = x.m; e.dia = x.dia; e.acc = x.acc; e.nm = LETTERS[((x.dia % 7) + 7) % 7] + (x.acc > 0 ? '#' : x.acc < 0 ? 'b' : ''); e.f = hm.fing.rh[k];
  });
}
// where each bar starts and where the beats inside it group, for a pattern that changes meter (beats are quarter notes)
function brBars(meters){
  const at = [0], groups = [];
  meters.forEach((sig, b) => { const g = sig === '5/8' ? [1, 1.5] : sig === '6/8' ? [1.5, 1.5] : [parseInt(sig, 10)]; let t = at[b]; g.forEach(d => { groups.push(t); t += d; }); at.push(t); });
  return { at, groups };
}
// the metronome for it: every eighth note, louder where a group starts, and three beats of eighths to count in
function brClicks(M, from, lead, to){
  const out = [];
  for (let t = from - lead; t < to - 1e-6; t += .5) {
    const bar = M.barsAt.at.some(x => Math.abs(x - t) < 1e-6), grp = t < from ? Math.abs((from - t) % 1) < 1e-6 : M.barsAt.groups.some(x => Math.abs(x - t) < 1e-6);
    out.push({ t, one: t < from ? Math.abs(t - (from - lead)) < 1e-6 : bar, lv: grp ? .9 : .45 });
  }
  return out;
}
// ----- opening a pattern -----
function brOpen(n, house, pc, back){
  sgStop(); const S = SG_BOOKS[BR_BOOK].songs[n]; if (!S) return;
  if (!sgSong().br) SONGS.songPc = SONGS.pc; // the songs keep the key they were in
  sgPiano(false);
  Object.assign(SONGS, { book: BR_BOOK, n, pc, scale: brFits(house) ? house : brMajor(), brBack: back || '#library', part: null, id: '', hand: '', group: null, done: null, lit: {} });
  sgSay(''); sgAct(''); go('songplay');
}
// ----- the ten of them on the Scales page, and on each scale's page -----
const BR_CSS = '.br-box{display:grid;gap:10px;padding:16px;border-radius:24px;background:linear-gradient(135deg,#1f6f55,#2f9e78);color:#fff}.br-box[hidden]{display:none}.br-box h3{margin:0;font-size:20px;color:#fff}.br-box p{margin:0;font-size:14px;color:#fff;opacity:.92}' +
  '.br-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.br-grid button{display:grid;gap:2px;justify-items:center;padding:10px 4px;border:0;border-radius:14px;background:#fff;color:#1b1f4b;font:700 14px Montserrat,system-ui,sans-serif;cursor:pointer}.br-grid button small{font-weight:600;font-size:11px;color:#565b86}.br-grid button i{font-style:normal;font-size:12px;letter-spacing:1px;color:#d9a13a;min-height:15px}' +
  '@media (max-width:520px){.br-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}.br-chips{display:flex;flex-wrap:wrap;gap:8px}.br-chips[hidden]{display:none}';
document.head.insertAdjacentHTML('beforeend', '<style>' + BR_CSS + '</style>');
function brStars(n){
  if (typeof sgBest !== 'function') return 0;
  const was = SONGS.scale; SONGS.scale = brMajor(); const k = sgBest(BR_BOOK, n); SONGS.scale = was; return k;
}
function brCard(){
  const box = document.getElementById('libBonus'); if (!box) return;
  box.innerHTML = '<h3>Bonus Rhythms</h3><p>Ten rhythm patterns for your scales. Pick one to learn, practice and play it.</p><div class="br-grid">' +
    BR_PATTERNS.map((p, i) => { const k = brStars(i); return '<button type="button" data-br="' + i + '" aria-label="Pattern ' + (i + 1) + ', ' + brSig(p) + (k ? ', ' + k + (k === 1 ? ' star' : ' stars') : '') + '">Pattern ' + (i + 1) + '<small>' + brSig(p) + '</small><i>' + '★'.repeat(k) + '</i></button>'; }).join('') + '</div>';
}
function brRow(){
  const row = document.getElementById('brRow'); if (!row) return;
  const on = brFits(Number(scaleSel.value)); row.hidden = !on; document.getElementById('brRowT').hidden = !on;
  if (on && !row.firstChild) row.innerHTML = BR_PATTERNS.map((p, i) => '<button type="button" class="ng-chip" data-brs="' + i + '">Pattern ' + (i + 1) + '</button>').join('');
}
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('[data-br],[data-brs]'); if (!c) return;
  if (c.dataset.br != null) brOpen(Number(c.dataset.br), brMajor(), 0, '#library');
  else { try { if (playing) stopPlayback(); } catch (er) {} brOpen(Number(c.dataset.brs), Number(scaleSel.value), Number(keySel.value), '#practice'); }
});
scaleSel.addEventListener('change', brRow);
addEventListener('hashchange', () => setTimeout(() => { brRow(); if (location.hash === '#library') brCard(); }, 0));
// after songs.js has loaded, so the stars can be counted
setTimeout(() => { brCard(); brRow(); }, 0);
