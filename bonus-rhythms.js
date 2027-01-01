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
  Object.assign(SONGS, { book: BR_BOOK, n, pc, scale: brFits(house) ? house : brMajor(), brBack: back || '#practice', part: null, id: '', hand: '', group: null, done: null, lit: {} });
  sgSay(''); sgAct(''); go('songplay');
}
// ----- the ten of them under the rhythm choices on each scale's page -----
// Bryant (Jan 1): "just take them off of ... that first page" of the Path of Scales, so there is no card there
document.head.insertAdjacentHTML('beforeend', '<style>.br-chips{display:flex;flex-wrap:wrap;gap:8px}.br-chips[hidden]{display:none}.br-opts[hidden]{display:none}.br-opts .play-opts{margin:0}</style>');
// ----- the scales' own play options on a pattern's page -----
// Bryant (Jan 1): "the same options that we have for all the other scales ... repeat the scale ... play the scale in every
// key, all those things. And it actually should loop on its own by default"
const BR_OPT = { rep: true, scales: false, modes: false, keys: false, pats: false };
let BR_RUN = { n0: 0, scale0: 0, parent: 0, idx: 0 };
function brLoops(){ return BR_OPT.rep || BR_OPT.scales || BR_OPT.modes || BR_OPT.keys || BR_OPT.pats; }
const brScales = () => HOUSES.map((h, i) => i).filter(brFits);
// Play was pressed: where the rounds through patterns, scales and modes start from, and come back to
function brFresh(){
  BR_RUN = { n0: SONGS.n, scale0: SONGS.scale, parent: SONGS.pc, idx: 0 };
  if (BR_OPT.modes) { SONGS.scale = MODE_H[0]; sgRender(); }
}
// what comes after this pass, in the scale page's order: pattern, then mode, then scale, then key (up a fourth)
function brNext(){
  let n = SONGS.n, scale = SONGS.scale, pc = SONGS.pc, wrapped = true;
  if (BR_OPT.pats) { n = (n + 1) % BR_PATTERNS.length; wrapped = n === BR_RUN.n0; }
  if (BR_OPT.modes && wrapped) {
    BR_RUN.idx = (BR_RUN.idx + 1) % 7; if (!BR_RUN.idx && BR_OPT.keys) BR_RUN.parent = (BR_RUN.parent + 5) % 12;
    scale = MODE_H[BR_RUN.idx]; pc = (BR_RUN.parent + MODE_STEPS[BR_RUN.idx]) % 12; wrapped = false;
  }
  if (BR_OPT.scales && wrapped) { const g = brScales(); scale = g[(g.indexOf(scale) + 1) % g.length]; wrapped = scale === BR_RUN.scale0; }
  if (BR_OPT.keys && wrapped) pc = (pc + 5) % 12;
  return { n, scale, pc };
}
// the next pass of a loop: move on if a box says so, say what is coming, count in and play
function brAgain(msg){
  const nx = brNext(), pat = nx.n !== SONGS.n, moved = pat || nx.scale !== SONGS.scale || nx.pc !== SONGS.pc;
  SONGS.run = null;
  if (moved) {
    Object.assign(SONGS, { n: nx.n, scale: nx.scale, pc: nx.pc, done: null, lit: {} });
    if (pat) Object.assign(SONGS, { part: null, id: '', hand: '', group: null });
    sgRender();
  }
  const name = moved ? annKey(nx.scale, nx.pc) + ' ' + annHouse(nx.scale) : '';
  sgStart('play', { msg, txt: name + (pat ? ' \u00b7 Pattern ' + (nx.n + 1) : ''), say: name + (pat ? ' pattern ' + (nx.n + 1) : '') });
}
function brPanel(){
  const card = document.getElementById('sgCard'); if (!card) return;
  let box = document.getElementById('brOpts');
  if (!box) { card.querySelector('.kp-wrap').insertAdjacentHTML('beforebegin', '<div class="play-panel br-opts" id="brOpts" hidden></div>'); box = document.getElementById('brOpts'); }
  const S = sgSong(); box.hidden = !S.br; if (!S.br) return;
  const key = pc => prettyKey(cardKeyName(brMajor(), pc));
  const chk = (k, t) => '<label class="check"><input type="checkbox" data-bropt="' + k + '"' + (BR_OPT[k] ? ' checked' : '') + '> ' + t + '</label>';
  const other = (cls, on, t) => '<label class="check"><input type="checkbox" class="' + cls + '"' + (on ? ' checked' : '') + '> ' + t + '</label>';
  const slider = (id, label) => '<input type="range" data-brvol="' + id + '" min="0" max="1" step="0.01" value="' + document.getElementById(id).value + '" aria-label="' + label + '">';
  // partway round the modes, the label keeps naming the major scale they come from
  const inModes = BR_OPT.modes && MODE_H[BR_RUN.idx] === SONGS.scale && (BR_RUN.parent + MODE_STEPS[BR_RUN.idx]) % 12 === SONGS.pc;
  box.innerHTML = '<div class="play-opts">' + chk('rep', 'Repeat until I press Stop') +
    chk('scales', 'Play every seven-note scale starting on ' + key(SONGS.pc)) +
    chk('modes', 'Play the 7 modes of ' + key(inModes ? BR_RUN.parent : SONGS.pc) + ' major') +
    chk('keys', 'Play in all 12 keys') + chk('pats', 'Play all ten patterns') +
    other('voice-chk', voiceOn, 'Say &ldquo;1, 2, ready, go&rdquo; before each new pattern or key') +
    other('ann-chk', annOn, 'Say the next key, scale and pattern before it starts') + '</div>' +
    (sgDrumFits() ? '<div class="group-title">Drum loop</div><div class="tiles drum-pick"><button class="tile' + (DRUM.on ? ' on' : '') + '" type="button" data-brdrum aria-pressed="' + DRUM.on + '">Drum loop: ' + (DRUM.on ? 'On' : 'Off') + '<small>(tap to turn the drum loop ' + (DRUM.on ? 'off' : 'back on') + ')</small></button></div>' +
      '<div class="volume drum-vol"' + (DRUM.on ? '' : ' hidden') + '><span class="label">Drum volume</span>' + slider('drumVol', 'Drum volume') + '</div>' : '') +
    '<div class="group-title">Volume</div><div class="volume">' + slider('vol', 'Volume') + '</div>';
}
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.bropt; if (!k) return;
  BR_OPT[k] = e.target.checked;
  // every scale and the 7 modes are two different rounds, so one turns the other off, as on the scale page
  if (e.target.checked && (k === 'scales' || k === 'modes')) BR_OPT[k === 'scales' ? 'modes' : 'scales'] = false;
  if (k === 'pats') BR_RUN.n0 = SONGS.n;
  if (k === 'scales') BR_RUN.scale0 = SONGS.scale;
  if (k === 'modes') Object.assign(BR_RUN, { parent: SONGS.pc, idx: 0 });
  brPanel();
});
document.addEventListener('input', e => {
  const id = e.target.dataset && e.target.dataset.brvol; if (!id) return;
  const o = document.getElementById(id); o.value = e.target.value; o.dispatchEvent(new Event('input', { bubbles: true }));
});
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-brdrum]')) { setDrums(!DRUM.on); brPanel(); } });
function brRow(){
  const row = document.getElementById('brRow'); if (!row) return;
  const on = brFits(Number(scaleSel.value)); row.hidden = !on; document.getElementById('brRowT').hidden = !on;
  if (on && !row.firstChild) row.innerHTML = BR_PATTERNS.map((p, i) => '<button type="button" class="ng-chip" data-brs="' + i + '">Pattern ' + (i + 1) + '</button>').join('');
}
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('[data-brs]'); if (!c) return;
  try { if (playing) stopPlayback(); } catch (er) {}
  brOpen(Number(c.dataset.brs), Number(scaleSel.value), Number(keySel.value), '#practice');
});
scaleSel.addEventListener('change', brRow);
addEventListener('hashchange', () => setTimeout(brRow, 0));
// opened straight on a pattern (a saved place): its options are drawn once everything has loaded
setTimeout(() => { brRow(); if (location.hash === '#songplay') brPanel(); }, 0);
