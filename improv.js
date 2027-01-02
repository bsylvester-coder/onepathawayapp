// ===== The Path of Improvisation =====
// Bryant (Dec 25): "start editing these videos to be add to one path away ... Titled: Impro Lick #1 Blues/Gospel/Jazz Piano" and
// "Create The Path of Improvisation". The licks are his own. Impro Lick #1 is written down from his five videos: every note
// of both hands was read off the lit keys and the sheet on his screen, in all 12 keys, and the fingers off his hands. In his
// lesson it is played twice in a key (four measures) and then moves up a half step, C to C, so the keys go in that order here.
// His rule for the app is sound before sight: hear it, sing it, play it. Learn, Practice and Play work as on The Path of
// Scales and Chords. Answer the call and Your turn (the same four notes in new orders, then your own) were added around it.
//
// How a lick is written: rh is one list of half steps from middle C for each measure, a note a beat; lh is the low note of each
// octave, from the C below the bass staff's own C. rf are the right hand's fingers; the left hand's octaves take 5 and 1.
// It is written in C and moves up from there.
const IM_LICKS = [
  { id: '1', t: 'Impro Lick #1', style: 'Blues · Gospel · Jazz', c: '#3f86d8', rh: [[3, 0, -3, -5], [3, 0, -3, -5]], lh: [[0, -8, -7, -6], [-5, -3, -2, -1]], rf: [5, 3, 2, 1] }
];
// ----- One Path Away 1.1 to 1.4 (Bryant, Dec 25: digital lessons; later that day: "These video lessons right here should be under the
// path of chords"). Their card is on The Path of Chords, at the top, and their stars count there. Their pages stay in this file. What each one plays is read from his four videos:
// 1.1 his own sheet, The Path: Do Re, with its fingers; 1.2 the house and its two families, in the order of his handout;
// 1.3 the first six notes, each with its family under it; 1.4 the whole scale, C Dm C Dm C Dm G C, up and back down.
// A piece gives pages; a page is the music on the screen at one time: bars of notes {hand, b, t, d, ms, f, word, ch, fam}
const IM_SHARP = [2, 4, 9, 11], IM_HALF = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], IM_FAM = { maj: '#3f86d8', min: '#e08a3c', five: '#2f9a86' };
const IM_MAJOR = [0, 2, 4, 5, 7, 9, 11, 12], IM_SOLFA = ['do', 're', 'mi', 'fa', 'so', 'la', 'ti', 'do'];
const IM_DORE = { rh: [[60, 1, 2], [65, 1, 2], [70, 2, 1], [63, 2, 1], [68, 3, 4], [61, 2, 3], [66, 2, 3], [71, 1, 2], [64, 1, 2], [69, 1, 2], [62, 1, 2], [67, 1, 2], [60, 1, 2]], lh: [[36, 5], [41, 2], [46, 1], [39, 4], [44, 2], [37, 5], [42, 2], [47, 1], [40, 3], [45, 1], [38, 4], [43, 2], [36, 5]] };
// with six sharps in the key signature, ti of F sharp is written on E's line; its key is still called F
const imWrite = (B, m) => B.key && B.pc === 6 && m % 12 === 5 ? 'E#' : B.nm[m % 12];
function imPage(bars, o){ // bars: [{pc, nm, notes: [[hand, t, d, ms, f, word, chord, family]]}]
  const N = []; bars.forEach((B, b) => B.notes.forEach(([hand, t, d, ms, fg, word, ch, fam, root]) => N.push({ hand, b, t, d, ms, nm: B.nm[ms[0] % 12], f: fg || [], word: word || '', ch, fam, root,
    dia: ms.map(m => (Math.floor(m / 12) - 1) * 7 + 'CDEFGAB'.indexOf(imWrite(B, m)[0])), accs: ms.map(m => { const c = imWrite(B, m)[1]; return c === 'b' ? -1 : c === '#' ? 1 : 0; }) })));
  return Object.assign({ N, nb: bars.length, pcs: bars.map(B => B.pc), nms: bars.map(B => B.nm), key: bars.every(B => B.key) }, o);
}
// the chord under a note of the scale, that note on top: his families take turns, and ti takes the chord on so
function imUnder(pc, k, nm){
  const top = 60 + (pc > 5 ? pc : pc + 12) + IM_MAJOR[k], fam = k === 6 ? 'five' : k === 7 || k % 2 === 0 ? 'maj' : 'min', root = pc + (fam === 'maj' ? 0 : fam === 'min' ? 2 : 7), T = fam === 'min' ? [0, 3, 7] : [0, 4, 7], ms = [top];
  for (let m = top - 1; ms.length < 3; m--) if (T.includes((((m - root) % 12) + 12) % 12)) ms.unshift(m);
  return { ms, ch: nm[root % 12] + (fam === 'min' ? 'm' : ''), fam, root: 36 + root % 12, word: IM_SOLFA[k] };
}
const imChord = (pc, second, nm) => { const root = (pc > 7 ? 48 : 60) + pc + (second ? 2 : 0); return { ms: second ? [root, root + 3, root + 7] : [root, root + 4, root + 7], ch: nm[root % 12] + (second ? 'm' : ''), fam: second ? 'min' : 'maj', root: 36 + root % 12 }; };
const imSit = (X, t, d, hand, word, down) => [hand || 'rh', t, d, down ? X.ms.map(m => m - 12) : X.ms, hand === 'lh' ? [5, 3, 1] : [1, 3, 5], word == null ? X.word : word, X.ch, X.fam, X.root];
const imRow = (id, name, o) => Object.assign({ id, name, hand: '', part: null }, o);
const IM_LESSONS = [
  { id: 'P11', n: '1.1', t: 'Do Re', c: '#d9822b', line: 'The first two notes of every major scale', flow: true, order: () => KP_FOURTHS, flat6: true,
    rows: { pieces: [imRow('rh', 'Right hand', { hand: 'rh' }), imRow('lh', 'Left hand', { hand: 'lh' })], pairs: [imRow('m0', 'Both hands, first 6 keys', { bars: [0, 6] }), imRow('m1', 'Both hands, the rest', { bars: [6, 13] })], performance: [imRow('all', 'All 12 keys')] },
    pages(pc, row, all, nm){
      const bar = i => { const [m, a, b] = IM_DORE.rh[i], [l, g] = IM_DORE.lh[i], k = m % 12; return { pc: k, nm: nm(k), notes: [['rh', 0, 2, [m], [a], 'do'], ['rh', 2, 2, [m + 2], [b], 're'], ['lh', 0, 4, [l], [g], '']] }; };
      if (!all) { const i = KP_FOURTHS.indexOf(pc); return [imPage([bar(i), bar(i)], { sing: 'do re' })]; }
      const [a, z] = row.bars || [0, 13], out = []; for (let i = a; i < z;) { const n = z - i === 4 ? 2 : Math.min(3, z - i); out.push(imPage(Array.from({ length: n }, (_, j) => bar(i + j)), { sing: 'do re' })); i += n; } return out; } },
  { id: 'P12', n: '1.2', t: 'Two families', c: '#3f86d8', line: 'Six notes, two chords, in every key', order: () => KP_ORDER, rep: 2,
    rows: { pieces: [imRow('house', 'The house, six notes'), imRow('maj', 'The major family'), imRow('min', 'The minor family')], pairs: [imRow('whole', 'Whole notes'), imRow('half', 'Half notes')], performance: [imRow('all', 'Quarter notes')] },
    pages(pc, row, all, nm0){
      const nm = nm0(pc), A = imChord(pc, false, nm), B = imChord(pc, true, nm), id = row.id;
      if (id === 'house') { const lo = (pc > 7 ? 48 : 60) + pc, x = (k, t, d) => ['rh', t, d, [lo + IM_MAJOR[k]], [], IM_SOLFA[k]]; return [imPage([{ pc, nm, key: true, notes: [0, 1, 2, 3].map(k => x(k, k, 1)) }, { pc, nm, key: true, notes: [x(4, 0, 2), x(5, 2, 2)] }], { sing: 'do re mi fa so la' })]; }
      const d = id === 'half' ? 2 : id === 'all' ? 1 : 4, bar = X => ({ pc, nm, key: true, notes: Array.from({ length: 4 / d }, (_, i) => imSit(X, i * d, d, 'rh', '')) }), P = id === 'maj' ? [A, A] : id === 'min' ? [B, B] : [A, B];
      return [imPage(P.map(bar), { sing: id === 'maj' ? 'do mi so' : id === 'min' ? 're fa la' : 'do mi so, re fa la' })]; } },
  { id: 'P13', n: '1.3', t: 'Harmonize the melody', c: '#2f9a86', line: 'Every note has a family under it', order: () => KP_ORDER, oct: true,
    rows: { pieces: [imRow('maj', 'Major family, three ways'), imRow('min', 'Minor family, three ways'), imRow('mel', 'The melody alone')], pairs: [imRow('up', 'Chords going up'), imRow('down', 'Chords coming down')], performance: [imRow('all', 'Up and back down')] },
    pages(pc, row, all, nm0){
      const nm = nm0(pc), id = row.id, U = k => imUnder(pc, k, nm), page = (L, sing) => imPage(L.map(b => ({ pc, nm, key: true, notes: b.map((k, i) => { const X = U(k), d = 4 / b.length; return id === 'mel' ? ['rh', i * d, d, [X.ms[2]], [], X.word] : imSit(X, i * d, d); }) })), { sing });
      if (id === 'maj') return [page([[0], [2], [4]], 'do mi so')]; if (id === 'min') return [page([[1], [3], [5]], 're fa la')];
      const up = page([[0, 1], [2, 3], [4, 5]], 'do re mi fa so la'), down = page([[4, 3], [2, 1], [0]], 'so fa mi re do');
      return id === 'up' ? [up] : id === 'down' ? [down] : [up, down]; } },
  { id: 'P14', n: '1.4', t: 'Chords up the scale', c: '#8a5fd0', line: 'A chord on every note, up and back down', order: () => KP_ORDER, oct: true,
    rows: { pieces: [imRow('up', 'Right hand, going up', { hand: 'rh' }), imRow('down', 'Right hand, coming down', { hand: 'rh' })], pairs: [imRow('rh', 'Right hand, up and down', { hand: 'rh' }), imRow('lh', 'Left hand, up and down', { hand: 'lh' })], performance: [imRow('half', 'Both hands, half notes'), imRow('all', 'Both hands, quarter notes')] },
    pages(pc, row, all, nm0){
      const nm = nm0(pc), hs = row.hand ? [row.hand] : ['rh', 'lh'], q = row.id === 'all', D = q ? 1 : 2, sing = L => L.flat().map(k => IM_SOLFA[k]).join(' ');
      const page = (L, end) => imPage(L.map((b, bi) => ({ pc, nm, key: true, notes: b.flatMap((k, i) => { const X = imUnder(pc, k, nm), d = end && bi === L.length - 1 && i === b.length - 1 ? 4 - i * D : D; return hs.map(h => imSit(X, i * D, d, h, h === 'lh' && hs[1] ? '' : null, h === 'lh')); }) })), { sing: sing(L) });
      const up = q ? [page([[0, 1, 2, 3], [4, 5, 6, 7]])] : [page([[0, 1], [2, 3]]), page([[4, 5], [6, 7]])], down = q ? [page([[6, 5, 4, 3], [2, 1, 0]], true)] : [page([[6, 5], [4, 3]]), page([[2, 1], [0]], true)];
      return row.id === 'up' ? up : row.id === 'down' ? down : up.concat(down); } }
];
// The videos: Bryant's own lessons, edited, kept in Membership.io and played by the app's lesson page (fsVidOpen).
// for: the piece whose page has the button. A video shows once it is up (on: true)
const IM_VIDEOS = [
  { id: 'impro-1-right', for: '1', t: 'Right hand', d: '5:15', f: 'impro-lick-1-right-a', on: true }, { id: 'impro-1-left', for: '1', t: 'Left hand', d: '6:14', f: 'impro-lick-1-left-a', on: true },
  { id: 'impro-1-slow', for: '1', t: 'Slow it down', d: '1:33', f: 'impro-lick-1-slow-a', on: true }, { id: 'impro-1-keys', for: '1', t: 'All 12 keys', d: '1:46', f: 'impro-lick-1-keys-a', on: true },
  { id: 'impro-1-bass', for: '1', t: 'The bassline', d: '1:53', f: 'impro-lick-1-bass-a', on: true },
  { id: 'opa-1-1', for: 'P11', t: 'Do Re', d: '8:20', f: 'opa-1-1-a', on: true }, { id: 'opa-1-2', for: 'P12', t: 'Two families', d: '11:23', f: 'opa-1-2-a', on: true },
  { id: 'opa-1-3', for: 'P13', t: 'Harmonize the melody', d: '9:12', f: 'opa-1-3-a', on: true }, { id: 'opa-1-4', for: 'P14', t: 'Chords up the scale', d: '5:35', f: 'opa-1-4-a', on: true }];
const imVids = id => IM_VIDEOS.filter(v => v.on && v.for === id);
[...new Set(IM_VIDEOS.map(v => v.for))].forEach(id => { const L = imVids(id); L.forEach((v, i) => SC_VIDEOS.push({ id: v.id, t: v.t, d: v.d, f: v.f, ch: 1, hub: 1, set: L.length > 1 ? 'Impro Lick #1' : '', next: (L[i + 1] || {}).id })); });
// the button to the video on its piece's page, as on the scale pages
function imWatch(){
  const b = imEl('imWatch'), L = IMP.mode === 'lick' ? imVids(imLick().id) : []; b.hidden = !L.length; if (!L.length) return;
  const many = L.length > 1; b.dataset.fsvid = L[0].id; b.innerHTML = '<img src="lessons/' + L[0].f + '.jpg" alt="" width="144" height="81"><span><b>Watch the lesson' + (many ? 's' : '') + '</b><small>' + (many ? L.length + ' videos' : L[0].d) + '</small></span>';
}
// Answer the call: one measure each, made only of the lick's own notes. [beat, which note of the lick, how long]
const IM_CALLS = [
  [[0, 0, 1], [1, 1, 2]], [[0, 1, 1], [1, 2, 1], [2, 3, 2]], [[0, 3, 1], [1, 2, 1], [2, 1, 2]], [[0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 3, 1]],
  [[0, 3, 1], [1, 2, 1], [2, 1, 1], [3, 0, 1]], [[0, 0, .5], [.5, 1, .5], [1, 2, 1], [2, 3, 2]], [[0, 3, .5], [.5, 2, .5], [1, 1, 1], [2, 0, 1], [3, 1, 1]], [[0, 0, 1], [1.5, 1, .5], [2, 2, .5], [2.5, 3, .5], [3, 1, 1]]];
const IM_T = [60, 80, 100], IM_SPEED = ['Slow', 'Medium', 'Fast'], IM_PASS = 80, IM_GROUPS = ['pieces', 'pairs', 'performance'];
const IM_MODES = { call: { t: 'Answer the call', line: 'Listen, then play it back' }, jam: { t: 'Your turn', line: 'Four notes, your own ideas' } };
window.IMP = { lick: 0, pc: 0, bpm: 80, mode: 'lick', hand: '', part: null, id: '', group: null, all: false, piano: true, metro: true, mic: false, run: null, done: null, lit: {}, tick: 0, gen: 0, card: null, btn: null };
const imEl = id => document.getElementById(id), IM_SETS = IM_LICKS.concat(IM_LESSONS), imLick = () => IM_SETS[IMP.lick], imLes = () => !!imLick().rows, imEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Note names: all flats or all sharps in a key, never the two mixed (Bryant, Dec 23)
const imNames = pc => IM_SHARP.includes(pc) || (pc === 6 && !imLick().flat6) ? NAMES_SHARP : NAMES_FLAT, imPretty = s => s.replace('b', '♭').replace('#', '♯'), imKeyName = pc => imPretty(imNames(pc)[pc]);
const imWord = (iv, sharp) => ['1', '♭2', '2', '♭3', '3', '4', sharp ? '♯4' : '♭5', '5', '♭6', '6', '♭7', '7'][((iv % 12) + 12) % 12];
// the page or pages of the piece on the screen, in a key: a lick is one page of two measures
const imPages = pc => { const L = imLick(); return imLes() ? L.pages(pc, imNow(), IMP.all, imNames) : [Object.assign({ N: imNotes(pc), nb: 2, pcs: [pc, pc], nms: [imNames(pc), imNames(pc)] })]; };
const imPg = () => (IMP.run && IMP.run.pg) || (IMP.done && IMP.done.pg) || imPages(IMP.pc)[0];
const imOrder = () => imLes() ? imLick().order() : IM_HALF, imNextKey = (pc, k) => { const O = imOrder(); return O[(O.indexOf(pc) + k) % 12]; }, imPath = () => !!imLick().flow && IMP.all, imSpc = pc => imPath() ? 0 : pc;
// the lick in a key: one entry for each beat of each hand, with the keys it holds
function imNotes(pc){
  const L = imLick(), nm = imNames(pc), out = [];
  [['rh', L.rh], ['lh', L.lh]].forEach(([hand, bars]) => bars.forEach((bar, b) => bar.forEach((iv, i) => {
    const low = (hand === 'rh' ? 60 : 36) + iv + pc, ms = hand === 'rh' ? [low] : [low, low + 12];
    out.push({ hand, b, i, t: i, d: 1, ms, nm: nm[low % 12], word: imWord(iv, nm === NAMES_SHARP), f: hand === 'rh' ? [L.rf[i]] : [5, 1],
      dia: ms.map(m => (Math.floor(m / 12) - 1) * 7 + 'CDEFGAB'.indexOf(nm[m % 12][0])), accs: ms.map(m => nm[m % 12][1] === 'b' ? -1 : nm[m % 12][1] === '#' ? 1 : 0) });
  })));
  return out;
}
const imTones = pc => imLick().rh[0].map(iv => 60 + iv + pc);
// ----- stars, kept on the device and sent along with the other stars -----
const imWho = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me', imKey = n => 'tp:' + imWho() + ':lick:' + (IM_SETS[n].rows ? '' : 'L') + IM_SETS[n].id;
function imGet(n = IMP.lick){ let d = null; try { d = JSON.parse(localStorage.getItem(imKey(n))); } catch (e) {} d = d && typeof d === 'object' ? d : {}; d.s = d.s || {}; return d; }
function imPut(d){ if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return; try { localStorage.setItem(imKey(IMP.lick), JSON.stringify(d)); } catch (e) {} }
const imStars = (d, pc) => IM_T.filter(t => (d.s[pc + ':all:' + t] || 0) >= IM_PASS).length;
// for the stars on Home: how many keys have a star
window.imHome = () => { let n = 0; IM_LICKS.forEach((L, i) => { const d = imGet(i); for (let pc = 0; pc < 12; pc++) if (imStars(d, pc)) n++; }); return homeGems(n, IM_LICKS.length * 12); };
// The Path of Chords: its keys and these lessons together. The lessons can add to its stars, never take one away
window.imChordGems = keys => Math.max(homeGems(keys, 12), homeGems(keys + IM_LESSONS.filter((L, i) => imLesStars(IM_LICKS.length + i)).length, 12 + IM_LESSONS.length));
const imLesStars = n => { const d = imGet(n); return Math.max(...IM_HALF.map(pc => imStars(d, pc))); }; // a lesson's stars: the best key
// Learn's steps: part is the measures it uses, played twice
const IM_ROWS = {
  pieces: [{ hand: 'rh', id: 'rh', name: 'Right hand', part: [0, 1] }, { hand: 'lh', id: 'lh0', name: 'Left hand, measure 1', part: [0, 0] }, { hand: 'lh', id: 'lh1', name: 'Left hand, measure 2', part: [1, 1] }],
  pairs: [{ hand: '', id: 'm0', name: 'Both hands, measure 1', part: [0, 0] }, { hand: '', id: 'm1', name: 'Both hands, measure 2', part: [1, 1] }],
  performance: [{ hand: '', id: 'all', name: 'The whole lick', part: null }] };
const IM_ONE = { hand: '', id: 'one', name: 'One key', part: null }, imRows = () => imLick().rows || IM_ROWS, imWhole = () => { const P = imRows().performance; return P[P.length - 1]; }, imNow = () => { if (IMP.id === 'one' || (imLick().flow && !IMP.all)) return IM_ONE; for (const g of IM_GROUPS) for (const r of imRows()[g]) if (r.id === IMP.id) return r; return imWhole(); };
const imBest = (d, r, t) => d.s[(imLick().flow && r.id !== 'one' ? 0 : IMP.pc) + ':' + r.id + ':' + t] || 0;
function imNext(d, groups){ for (const g of groups || IM_GROUPS) for (const r of imRows()[g]) for (const t of IM_T) if (imBest(d, r, t) < IM_PASS) return { g, r, t }; return null; }
const imPct = (d, g) => { const R = imRows()[g]; let n = 0; R.forEach(r => IM_T.forEach(t => { if (imBest(d, r, t) >= IM_PASS) n++; })); return Math.round(100 * n / (R.length * 3)); };
// ----- the lessons' card, drawn at the top of The Path of Chords -----
window.imChords = () => lvCard('One Path Away', 'Find your way around every key', '#d9822b', IM_LESSONS.map((L, i) => lvRow('data-imlick="' + (IM_LICKS.length + i) + ':0"', i, L.t, L.n + ' ' + L.t, '', 0, { label: 'Lesson ' + L.n + ', ' + L.t }).map(x => Object.assign(x, { n: imLesStars(IM_LICKS.length + i) }))), { kick: 'Lessons 1.1 to 1.4' });
// ----- the front page -----
function imLandRender(){
  const box = imEl('imLand'); if (!box) return;
  const R = kpRoad(), licks = IM_LICKS.map((L, n) => { const d = imGet(n);
    return '<section class="lv-card lpath im-lick" style="--c:' + L.c + ';--kc:' + L.c + '">' + lvHead(L.style, L.t, Array.from({ length: 12 }, (_, pc) => imStars(d, pc) > 0), '4 notes and a walking bassline · 12 keys', 'data-imlick="' + n + ':0"', L.t + ', open the key of C') +
      '<div class="kp"><div class="kp-in" style="width:' + R.w + 'px">' + R.svg + Array.from({ length: 12 }, (_, pc) => '<button type="button" class="kp-stop" style="left:' + R.P[pc][0] + 'px;top:' + R.P[pc][1] + 'px" data-imlick="' + n + ':' + pc + '" aria-label="' + L.t + ' in ' + imKeyName(pc) + ', ' + imStars(d, pc) + ' of 3 stars">' + stopStars(imStars(d, pc)) + imKeyName(pc).replace(/(♭|♯)/, '<small>$1</small>') + '<i>' + kpTag(pc + 1) + '</i></button>').join('') + '</div></div></section>'; }).join('');
  const yours = lvCard('Make it yours', 'Take those four notes further', '#8a5fd0', Object.entries(IM_MODES).map(([k, M], i) => lvRow('data-immode="' + k + '"', i, M.t, M.t, '', 0, { plain: true, label: M.t + '. ' + M.line })), { kick: 'Improvise' });
  const on = imVids('1');
  const vids = on.length ? lvCard('Video lessons', 'Watch, then try it', '#2f9a86', on.map((v, i) => lvRow('data-fsvid="' + v.id + '"', i, v.t, v.t + ' <b>' + v.d + '</b>', '', 0, { plain: true, label: 'Lesson ' + (i + 1) + ', ' + v.t + ', ' + v.d })), { kick: 'Impro Lick #1' })
    : '<section class="im-soon" aria-label="Video lessons"><small>Impro Lick #1</small><b>Video lessons</b><span>Coming soon</span></section>';
  box.innerHTML = licks + yours + vids;
}
function imOpen(o){ imStop(true); Object.assign(IMP, { lick: 0, mode: 'lick', hand: '', part: null, id: '', group: null, done: null, lit: {}, all: false }, o); if (imLick().flow) IMP.all = true; imSay(''); if (location.hash === '#lickplay') imEnter(); else go('lickplay'); }
// ----- the page of a lick -----
function imEnter(){
  const play = location.hash === '#lickplay';
  imEl('imLand').hidden = play; imEl('imPlayer').hidden = !play; navDeep(imEl('libImprov'), play, imLes() ? '#paths' : '#improv', imLes() ? 'The Path of Chords' : 'The Path of Improvisation'); imEl('imNav').textContent = play ? (IMP.mode === 'lick' ? imLick().t : IM_MODES[IMP.mode].t) : 'The Path of Improvisation';
  if (play) { try { pianoLoad(); imLoad(); } catch (e) {} imRender(); imFitSoon(); } else { imStop(true); imSheet(''); imLandRender(); }
}
function imRender(){
  const L = imLick(), M = IM_MODES[IMP.mode], row = !M && IMP.id && IMP.id !== 'all' && IMP.id !== 'one' ? imNow() : null, d = imGet(), n = imStars(d, imSpc(IMP.pc)), c = M ? '#8a5fd0' : L.c, ban = imEl('imBanner');
  ban.style.setProperty('--g1', mixHex(c, '#1b1f4b', .3)); ban.style.setProperty('--g2', mixHex(c, '#ffffff', .12)); ban.style.setProperty('--c', c);
  ban.innerHTML = '<span class="lkick">' + (M ? L.t : L.n ? 'One Path Away ' + L.n : L.style) + '</span><span class="lname">' + (M ? M.t : L.t) + '</span>' + (M ? '' : '<span class="im-won" role="img" aria-label="' + n + ' of 3 stars in this key">' + stopStars(n) + '</span>') + '<span class="lfam">' + (M ? M.line : L.line || 'Key of ' + imKeyName(IMP.pc)) + '</span>';
  if (window.lvText) lvText(imEl('imLv'), M ? L.t : L.n ? 'One Path Away ' + L.n : L.style, M ? M.t : row ? row.name : L.t); if (window.lvMarks) lvMarks(imEl('imLv'), !M && L.n ? IM_LESSONS.map((_, i) => imLesStars(IM_LICKS.length + i) > 0) : null, IMP.lick - IM_LICKS.length, 'lessons'); if (window.barModes) barModes();
  imWatch(); imEl('imCard').classList.toggle('im-free', !!M); imEl('imTabs').hidden = !!M;
  imEl('imKey').textContent = imKeyName(IMP.pc); imEl('imBpm').textContent = IMP.bpm;
  const pct = Math.round(IM_GROUPS.reduce((a, g) => a + imPct(d, g), 0) / 3); imEl('imPct').textContent = pct; imEl('imRing').setAttribute('stroke-dasharray', pct * .9425 + ' 100');
  const sn = imEl('imStepNow'); sn.hidden = !row; sn.innerHTML = row ? '<b>' + row.name + '</b><button type="button" class="id-plain" data-imwhole="1">' + (L.rows ? 'Whole lesson' : 'Whole lick') + '</button>' : '';
  const chip = (v, t) => '<button type="button" class="ng-chip' + (IMP.all === v ? ' on' : '') + '" data-imall="' + (v ? 1 : 0) + '" aria-pressed="' + (IMP.all === v) + '">' + t + '</button>'; imEl('imKeys').innerHTML = chip(false, 'One key') + chip(true, 'All 12 keys');
  imEl('imStaff').hidden = !!M; if (!M) imStaff(); imKb(); if (!IMP.run && !IMP.done) imIdle();
  kpRender('imKeyPath', IMP.pc, imKeyName, pc => { imStop(true); IMP.pc = pc; IMP.done = null; if (imPath()) { IMP.all = false; IMP.id = 'one'; IMP.hand = ''; } imSay(''); imRender(); }, L.t + ' in all 12 keys', pc => L.t + ' in ' + imKeyName(pc), c);
}
// before anything is played: hear it, sing it (Bryant: "It's always sound before sight")
function imIdle(){
  if (IMP.mode === 'lick') imAct('<button type="button" class="id-plain" data-imdo="hear">1. Hear it</button><button type="button" class="id-plain" data-imdo="sing">2. Sing it</button><button type="button" class="id-plain" data-imdo="wait">3. Play it</button>');
  else { imAct(''); imSay(IMP.mode === 'call' ? 'You hear a measure. The next one is yours.' : 'Two measures of the lick, then two of your own. Use the lit keys any way you like.'); }
}
const imSay = (t, cls) => { const f = imEl('imFeed'); if (!f) return; f.className = 'ng-feed' + (cls ? ' ' + cls : ''); f.innerHTML = t; }, imAct = h => { const a = imEl('imActs'); if (a) a.innerHTML = h || ''; };
const imShown = r => !!r && r.kind !== 'call' && r.kind !== 'jam';
// one key's page of a lesson carries its key signature: [letter, sharp or flat, its place on the staff], in the order they are written
const IM_SIG = { 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5 };
function imSig(pg, pc){ const n = pg.key ? IM_SIG[pc] || 0 : 0; return (n > 0 ? [[3, 8], [0, 5], [4, 9], [1, 6], [5, 3], [2, 7]] : [[6, 4], [2, 7], [5, 3], [1, 6], [4, 2]]).slice(0, Math.abs(n)).map(([l, s]) => [l, n > 0 ? 1 : -1, s]); }
// The music: two measures, right hand over left hand, with the finger over each right-hand note and its number in the key under it
function imStaff(){
  const host = imEl('imStaff'), r = IMP.run || IMP.done, pg = imPg(), pc = pg.pcs[0], N = pg.N, les = imLes(), hs = ['rh', 'lh'].filter(h => N.some(n => n.hand === h)), box = (host.clientWidth > 120 ? host.clientWidth : Math.min(innerWidth - 40, 960)) - 20, wide = box > 640, sp = 10, k = wide ? Math.min(hs[1] ? 1.5 : 1.8, box / 560) : Math.min(1, box / 372), W = box / k, ink = '#1b1f4b';
  IMP.staffW = host.clientWidth;
  const F = 'font-family="OPA Music" font-size="' + 4 * sp + '"', T = 'font-family="Montserrat,system-ui,sans-serif"', sig = imSig(pg, pc), clef = 44 + sig.length * 8.5, x0 = clef + 20, bw = (W - x0 - 4) / pg.nb, chords = N.some(n => n.ms.length > 2), pad = 18, xOf = n => x0 + n.b * bw + pad + n.t * (bw - pad - 4) / 4;
  // room for the notes this key needs above, between and under the staves
  const st = N.map(n => n.dia.map(d => d - (n.hand === 'rh' ? 30 : 18))), of = h => st.filter((_, i) => N[i].hand === h).flat(), rTop = Math.max(8, ...of('rh')), rLow0 = Math.min(0, ...of('rh')), lTop = Math.max(8, ...of('lh')), lLow0 = Math.min(0, ...of('lh')), two = hs.length > 1, one = hs[0];
  const downs = h => les ? st.map((S, i) => N[i].hand === h && N[i].d < 4 && S[0] + S[S.length - 1] >= 8 ? Math.min(4, S[0] - 6.6) + 1 : 0) : [0], rLow = Math.min(rLow0, ...downs('rh')), lLow = Math.min(lLow0, ...downs('lh')), ups = h => les ? st.map((S, i) => N[i].hand === h && N[i].d < 4 && S[0] + S[S.length - 1] < 8 ? S[S.length - 1] + 5.2 : 0) : [0], top = one === 'rh' ? Math.max(rTop, ...ups('rh')) : Math.max(lTop, ...ups('lh')), y1 = 30 + top * sp / 2 + (top > 8 ? 4 : 0) + (les && chords ? 6 : 0), gap = Math.max(4 * sp, -rLow * sp / 2 + 36 + Math.max(lTop * sp / 2, ...st.map((S, i) => N[i].hand === 'lh' && N[i].d < 4 && S[0] + S[S.length - 1] < 8 ? S[S.length - 1] * sp / 2 + 35 : 0))), y2 = two ? y1 + gap + 4 : y1, low = one === 'rh' ? rLow : lLow, H = y2 - (two ? lLow : low) * sp / 2 + 34, wordY = two ? y1 - rLow * sp / 2 + 24 : H - 8, yb = h => h === 'rh' ? y1 : y2;
  const at = IMP.run && r.now != null ? r.now : null, col0 = n => { const q = r && r.look && r.look[N.indexOf(n)]; return q === 'ok' ? '#1f8a5b' : q === 'near' ? '#b7791f' : q === 'no' || q === 'miss' ? '#c53030' : ink; };
  let out = '';
  if (IMP.part && IMP.id !== 'rh') out += '<rect x="' + (x0 + IMP.part[0] * bw) + '" y="2" width="' + (bw * (IMP.part[1] - IMP.part[0] + 1)) + '" height="' + (H - 4) + '" rx="10" fill="' + imLick().c + '" opacity=".13"/>';
  hs.forEach(h => {
    const y = yb(h), on = !IMP.hand || IMP.hand === h; out += '<g' + (on ? '' : ' opacity=".28"') + '>';
    for (let i = 0; i < 5; i++) out += '<line x1="4" x2="' + (W - 4) + '" y1="' + (y - i * sp) + '" y2="' + (y - i * sp) + '" stroke="' + ink + '" stroke-width="1"/>';
    out += '<text x="9" y="' + (h === 'rh' ? y - sp : y - 3 * sp) + '" ' + F + ' fill="' + ink + '">' + (h === 'rh' ? '\ue050' : '\ue062') + '</text><g font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="' + ink + '"><text x="' + (clef + 6) + '" y="' + (y - 2 * sp - 1) + '">4</text><text x="' + (clef + 6) + '" y="' + (y - 1) + '">4</text></g>';
    sig.forEach(([, a, s], i) => { out += '<text x="' + (38 + i * 8.5) + '" y="' + (y - (h === 'rh' ? s : s - 2) * sp / 2) + '" ' + F + ' fill="' + ink + '">' + (a < 0 ? '\ue260' : '\ue262') + '</text>'; });
    const held = {}, base = d => { const g = sig.find(x => x[0] === d % 7); return g ? g[1] : 0; }; let hb = -1;
    N.forEach((n, ix) => {
      if (n.hand !== h) return; if (n.b !== hb) { hb = n.b; for (const q in held) delete held[q]; }
      const x = xOf(n), now = at !== null && at.has(ix) && on, col = now ? '#c2410c' : col0(n), w = n.d >= 4 ? 16.5 : 11.8,  S = st[ix], up = S[0] + S[S.length - 1] < 8, ys = S.map(s => y - s * sp / 2);
      const cols = []; S.forEach((s, j) => { const ny = ys[j];
        for (let q = -2; q >= s; q -= 2) out += '<line x1="' + (x - 4) + '" x2="' + (x + w + 4) + '" y1="' + (y - q * sp / 2) + '" y2="' + (y - q * sp / 2) + '" stroke="' + ink + '" stroke-width="1.3"/>';
        for (let q = 10; q <= s; q += 2) out += '<line x1="' + (x - 4) + '" x2="' + (x + w + 4) + '" y1="' + (y - q * sp / 2) + '" y2="' + (y - q * sp / 2) + '" stroke="' + ink + '" stroke-width="1.3"/>';
        if (now) out += '<ellipse cx="' + (x + w / 2) + '" cy="' + ny + '" rx="13" ry="11" fill="#f6c768" opacity=".55"/>';
        const ac = n.accs[j]; if (ac !== (held[n.dia[j]] == null ? base(n.dia[j]) : held[n.dia[j]])) { let c = 0; while (cols.some(z => z[0] === c && s - z[1] < 6)) c++; cols.push([c, s]); const push = c * 9.5; out += '<text x="' + (x - (ac > 0 ? 13 : 11) - push) + '" y="' + ny + '" ' + F + ' fill="' + col + '">' + (ac < 0 ? '\ue260' : ac > 0 ? '\ue262' : '\ue261') + '</text>'; } held[n.dia[j]] = ac;
        out += '<text x="' + x + '" y="' + ny + '" ' + F + ' fill="' + col + '" data-imn="' + ix + '">' + (n.d >= 4 ? '\ue0a2' : n.d >= 2 ? '\ue0a3' : '\ue0a4') + '</text>'; });
      const lo = ys[0], hi = ys[ys.length - 1], sx = up ? x + w - .6 : x + .6;
      if (n.d < 4) out += '<line x1="' + sx + '" x2="' + sx + '" y1="' + (up ? lo - 1.7 : hi + 1.7) + '" y2="' + (up ? Math.min(hi - 33, y - 2 * sp) : Math.max(lo + 33, y - 2 * sp)) + '" stroke="' + col + '" stroke-width="1.2"/>';
      const tag = n.ch ? (h === one && (n.t === 0 || les) && !(n.t && N[ix - 1] && N[ix - 1].ch === n.ch && N[ix - 1].b === n.b) ? imPretty(n.ch) : '') : n.f[0];
      if (n.ch ? tag : h === 'rh' && tag) out += '<text x="' + (x + w / 2) + '" y="' + (Math.min(y - 4 * sp, up ? Math.min(hi - 33, y - 2 * sp) : hi - 6) - 8) + '" text-anchor="middle" ' + T + ' font-size="13" font-weight="800" fill="' + (now ? '#c2410c' : '#6b5bd6') + '">' + tag + '</text>';
      if (h === 'lh' && !n.ch && n.ms.length === 1) out += '<text x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle" ' + T + ' font-size="13" font-weight="800" fill="' + (now ? '#c2410c' : '#6b5bd6') + '">' + n.f[0] + '</text>';
      else if (n.word) out += '<text x="' + (x + w / 2) + '" y="' + (h === 'rh' ? wordY : H - 8) + '" text-anchor="middle" ' + T + ' font-size="12.5" font-weight="700" fill="' + (now ? '#c2410c' : '#5a6080') + '">' + n.word + '</text>';
    });
    out += '</g>';
  });
  for (let i = 1; i <= pg.nb; i++) { const end = i === pg.nb, x = end ? W - 4 : x0 + i * bw - 2; out += '<line x1="' + (end ? x - 5 : x) + '" x2="' + (end ? x - 5 : x) + '" y1="' + (y1 - 4 * sp) + '" y2="' + y2 + '" stroke="' + ink + '" stroke-width="1.1"/>' + (end ? '<rect x="' + (x - 3) + '" y="' + (y1 - 4 * sp) + '" width="3.4" height="' + (y2 - y1 + 4 * sp) + '" fill="' + ink + '"/>' : ''); }
  out += '<path d="M4 ' + (y1 - 4 * sp) + 'V' + y2 + '" stroke="' + ink + '" stroke-width="1.3"/>';
  host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + imEsc(imLick().t) + ' in ' + imKeyName(pc) + ', sheet music">' + out + '</svg>';
}
// The keyboard. The lick: the keys of the beat to play now, with their names and fingers, one keyboard a hand on a phone.
// Answer the call and Your turn: the lick's four keys stay lit, with room on both sides to play around them
function imPal(h){ const c = IMP.mode !== 'lick' ? '#8a5fd0' : IM_FAM[h] ? IM_FAM[h] : h === 'rh' ? '#e08a3c' : '#3f86d8', p = [mixHex(c, '#ffffff', .25), c], key = mixHex(p[0], p[1], .5); PAL_GRAD[key] = p; return key; }
function imKb(){
  IMP.kbW = imEl('imKb').clientWidth;
  const host = imEl('imKb'), r = IMP.run, pc = r && r.pc != null ? r.pc : IMP.pc, narrow = (host.clientWidth || innerWidth) < BIG_KB_NARROW, nm = imNames(pc), size = o => narrow || innerWidth < 700 ? o : Object.assign({}, o, {});
  if (IMP.mode !== 'lick') {
    const T = imTones(pc), tags = {}, colors = {}, col = imPal('rh'); T.forEach(m => { tags[m] = [imPretty(nm[m % 12]), '']; colors[m] = col; });
    host.innerHTML = keyboardSVG(T, -1, tags, colors, false, Object.assign({}, narrow ? BIG_KB_PHONE : BIG_KB, { span: [Math.min(...T) - 3, Math.max(...T) + 5] }));
  } else {
    const pg = imPg(), N = pg.N, whole = imLes() ? (r && r.plan ? r.plan.filter(p => p.pc === r.pc || imPath()).map(p => p.pg) : imPages(pc)) : [pg], first = N.filter((n, i) => (!IMP.part || (n.b >= IMP.part[0] && n.b <= IMP.part[1])) && (!IMP.hand || n.hand === IMP.hand)), b0 = Math.min(...first.map(n => n.b)), due = r && r.now ? N.filter((n, i) => r.now.has(i) && (!IMP.hand || n.hand === IMP.hand)) : r ? [] : first.filter(n => n.b === b0 && n.t === 0);
    const board = (hs, o) => { const all = whole.flatMap(g => g.N).filter(n => hs.includes(n.hand)).flatMap(n => n.ms), tags = {}, colors = {}, on = []; let lo = Math.min(...all), hi = Math.max(...all);
      while (hi - lo < 14) { hi++; if (hi - lo < 14) lo--; }
      due.filter(n => hs.includes(n.hand)).forEach(n => n.ms.forEach((m, j) => { on.push(m); tags[m] = [imPretty(pg.nms[n.b][m % 12]), String(n.f[j] || '')]; colors[m] = imPal(n.fam || n.hand); }));
      const z = {}; if (r) { const w = narrow ? (host.clientWidth || 320) / 252 : 1; z.H = Math.round(Math.max(78, Math.min(o.H, innerHeight * (narrow && hs.length === 1 && !IMP.hand ? .15 : .24) / w))); z.BH = Math.round(z.H * .6); }
      return keyboardSVG(on, -1, tags, colors, false, Object.assign({}, o, z, { span: [lo, hi] })); };
    const hs = (IMP.hand ? [IMP.hand] : ['lh', 'rh']).filter(h => N.some(n => n.hand === h));
    host.innerHTML = narrow ? hs.slice().reverse().map(h => '<div class="kb-' + h + '"><div class="kb-hand">' + (h === 'rh' ? 'Right hand' : 'Left hand') + '</div>' + board([h], BIG_KB_PHONE) + '</div>').join('') : board(hs, BIG_KB);
  }
  if (!narrow) host.innerHTML = host.innerHTML.replace(/^<svg viewBox="0 0 ([\d.]+)/, (a, w) => '<svg style="width:100%;max-width:' + Math.round(w * 1.3) + 'px" viewBox="0 0 ' + w);
  Object.entries(IMP.lit).forEach(([m, cls]) => host.querySelectorAll('rect[data-m="' + m + '"]').forEach(x => x.classList.add('sg-' + cls)));
}
function imLight(m, cls, ms){ IMP.lit[m] = cls; imKb(); setTimeout(() => { if (IMP.lit[m] === cls) { delete IMP.lit[m]; if (location.hash === '#lickplay') imKb(); } }, ms || 300); }
// ----- the band: his Let It Be Known drums and the recorded bass guitar from Bass line and drums, at this page's tempo -----
function imJam(fn){ const b = JAM.bpm, j = PG.jam, on = JAM.bass; JAM.bpm = IMP.bpm; PG.jam = null; JAM.bass = true; try { return fn(); } finally { JAM.bpm = b; PG.jam = j; JAM.bass = on; } }
const imLoad = () => imJam(() => { jamLoad(); jamBassLoad(); jamSayLoad(); });
function imSayKey(name, at){ // Imogen says the next key, on beat 3 of the measure before it
  const V = jamSayLoad(), a = audio(), k = V.names.indexOf(name); if (!V.buf || k < 0 || at < a.currentTime + .01) return;
  const src = a.createBufferSource(), g = a.createGain(); src.buffer = V.buf; g.gain.value = V.level; src.connect(g).connect(chordOutput()); src.start(at - V.beat, V.t0 + V.first + k * V.slot, V.slot - .01);
}
// ----- a round -----
function imStop(quiet){
  const r = IMP.run; IMP.run = null; rsSync('im'); clearInterval(IMP.tick); document.documentElement.classList.remove('sg-on'); if (chordNow === IMP) stopChordPlayer(); if (r) try { lppMicOff(); } catch (e) {}
  if (imEl('imPlay')) imEl('imPlay').innerHTML = '&#9654; Play';
  if (r && !quiet && location.hash === '#lickplay') { IMP.done = null; if (r.kind === 'jam' && r.free) { imSay('That was yours. Try it again with one note fewer, or one held longer.', 'ok'); imAct('<button type="button" class="id-main" data-imdo="jam">Go again</button>'); imKb(); } else { imSay(''); imRender(); } }
}
// what each measure holds: the key, which measure of the lick, and who plays it
function imPlan(kind){
  if (imLes() && kind !== 'call' && kind !== 'jam') { // a lesson: its pages, key after key when all 12 are on; to sing, the app plays a page and the student gives it back
    const keys = IMP.all && !imPath() ? Array.from({ length: 13 }, (_, i) => imNextKey(IMP.pc, i)) : [IMP.pc], out = [], times = kind === 'sing' || imPath() ? 1 : imLick().rep || 1;
    keys.forEach(pc => { const G = imPages(pc); for (let k = 0; k < times; k++) G.forEach(pg => (kind === 'sing' ? ['app', 'you'] : ['you']).forEach(who => { for (let b = 0; b < pg.nb; b++) out.push({ pc: pg.pcs[b], b, who, pg, start: b === 0 }); })); }); return out;
  }
  const pcs = IMP.all && (IMP.mode !== 'lick' || !IMP.id || IMP.id === 'all') ? Array.from({ length: 13 }, (_, i) => (IMP.pc + i) % 12) : [IMP.pc], P = IMP.part, out = [], G = {}, pgOf = pc => G[pc] || (G[pc] = imPages(pc)[0]), seal = L => L.map((p, n) => Object.assign(p, { pg: pgOf(p.pc), start: IMP.part ? n % (IMP.part[1] - IMP.part[0] + 1) === 0 : n % 2 === 0 }));
  if (kind === 'call') { IM_CALLS.forEach((C, i) => { const pc = IMP.all ? (IMP.pc + i) % 12 : IMP.pc; out.push({ pc, b: 0, call: i, who: 'app' }, { pc, b: 1, call: i, who: 'you' }); }); return seal(out); }
  pcs.forEach(pc => { if (kind === 'jam') [0, 1, 0, 1].forEach((b, i) => out.push({ pc, b, who: i < 2 ? 'app' : 'you' }));
    else if (kind === 'sing') [0, 1, 0, 1].forEach(b => out.push({ pc, b, who: b ? 'you' : 'app' }));
    else (P ? P[0] === P[1] ? [P[0], P[0]] : [0, 1] : [0, 1, 0, 1]).forEach(b => out.push({ pc, b, who: 'you' })); });
  return seal(out);
}
// practice moves to its next notes, and turns the page when they are on the next one
function imAt(r){ const G = r.groups[r.g]; if (r.pg !== G.pg) { r.pg = G.pg; r.look = {}; } r.N = G.pg.N; r.now = new Set(G.ix); if (r.pc !== G.pc) { r.pc = IMP.pc = G.pc; imEl('imKey').textContent = imKeyName(G.pc); imKeyLit(); } }
async function imStart(kind){
  imStop(true); imSheet(''); Object.assign(IMP, { done: null, lit: {} }); try { if (playing) stopPlayback(); } catch (e) {}
  stopChordPlayer(); audio(); try { pianoLoad(); imLoad(); } catch (e) {}
  if (imPath()) IMP.pc = 0;
  const plan = imPlan(kind), r = IMP.run = { kind, plan, pg: plan[0].pg, look: {}, res: [], now: null, pc: plan[0].pc, wrong: 0, hits: 0, bar: -1 };
  document.documentElement.classList.add('sg-on'); imAct(''); imEl('imPlay').innerHTML = '&#9632; Stop';
  if (IMP.mic && kind !== 'hear' && kind !== 'sing') { const ok = await lppMicOn(); if (IMP.run !== r) return; if (!ok) { IMP.mic = false; imSay('The microphone is off. Allow it for this page, or play the keys on the screen.', 'no'); } }
  const inHand = n => !IMP.hand || n.hand === IMP.hand;
  if (kind === 'wait') { // no clock: the music waits for the right notes
    r.groups = []; const P = IMP.part || [0, 9];
    r.plan.filter((p, n, A) => p.b >= P[0] && p.b <= P[1] && A.findIndex(x => x.pg === p.pg && x.b === p.b) === n && (imPath() || p.pc === IMP.pc)).forEach(p => { const N = p.pg.N; [...new Set(N.filter(x => x.b === p.b && inHand(x)).map(x => x.t))].sort((a, b) => a - b).forEach(t => r.groups.push({ pg: p.pg, pc: p.pc, ix: N.map((n, ix) => ix).filter(ix => N[ix].b === p.b && N[ix].t === t && inHand(N[ix])) })); });
    if (!imLes() && IMP.id === 'rh') r.groups.length = 4; r.g = 0; r.got = new Set(); r.first = r.groups.map(() => true); imAt(r);
    imAsk(r); imStaff(); imKb(); musicIntoView(imEl('imStaff'), imEl('imKb'), imEl('imBar')); return;
  }
  r.ev = []; // the notes to play, one for each key held, t in beats from the first measure
  if (kind === 'play') r.plan.forEach((p, n) => p.pg.N.forEach((x, ix) => { if (x.b === p.b && inHand(x)) x.ms.forEach(m => r.ev.push({ n: m, ix, bar: n, t: n * 4 + x.t, pc: p.pc })); }));
  const q = r.q = 60 / IMP.bpm; r.t0 = audio().currentTime + .35 + 4 * q; r.next = -4; r.set = 0; r.drums = r.t0; r.end = r.plan.length * 4;
  rsSync('im'); IMP.gen++; IMP.card = imEl('imCard'); IMP.btn = imEl('imPlay'); chordNow = IMP;
  vcPrime(); voiceCount(r.t0, q, '', () => IMP.run === r, 4);
  imSay(kind === 'hear' ? 'Listen first.' : kind === 'sing' ? 'Listen for a measure, then sing it back.' : kind === 'play' ? 'Play along with the beat. 80% earns a star.' : kind === 'call' ? 'Listen, then play it back.' : 'Hear the lick, then make up your own.');
  if (imShown(r)) imStaff(); imKb(); musicIntoView(IMP.mode === 'lick' ? imEl('imStaff') : imEl('imFeed'), imEl('imKb'), imEl('imBar')); IMP.tick = setInterval(() => imTick(r), 25);
}
function imTick(r){
  if (IMP.run !== r || chordNow !== IMP || location.hash !== '#lickplay') { clearInterval(IMP.tick); if (IMP.run === r) imStop(); return; }
  const now = audio().currentTime, q = r.q, K = r.kind;
  intoChordOut(() => {
    for (; r.next < r.end && r.t0 + r.next * q < now + .3; r.next++) { const T = r.t0 + r.next * q; if (T > now - .02 && (r.next < 0 || IMP.metro)) woodBlock(T, r.next % 4 === 0, r.next < 0 ? .9 : DRUM.on ? .35 : .8); }
    for (; r.set < r.plan.length && r.t0 + r.set * 4 * q < now + 1.2; r.set++) { // a whole measure at a time
      const p = r.plan[r.set], at = r.t0 + r.set * 4 * q, N = p.pg.N.filter(n => n.b === p.b), nx = r.plan[r.set + 1], bass = K === 'sing' || K === 'call' || K === 'jam' || (K === 'play' && IMP.hand === 'rh');
      N.forEach((n, i) => { const T = at + n.t * q; if (T < now) return;
        if (n.root && n.hand === N[0].hand && !(n.t && N[i - 1] && N[i - 1].root === n.root)) { let d = n.d; for (let j = i + 1; N[j] && N[j].root === n.root; j++) if (N[j].hand === n.hand) d += N[j].d; imJam(() => jamBass(n.root, T, d * q * .95, .9, false)); } // the bass guitar holds the root of the chord
        if (n.hand === 'lh' && bass) return imJam(() => jamBass(n.ms[0], T, .92 * n.d * q, .95, r.set % 4 > 1));
        const app = K === 'hear' || (K === 'play' ? IMP.piano && !IMP.mic && (!IMP.hand || n.hand === IMP.hand) : n.hand === 'rh' && p.who === 'app' && K !== 'call'); if (app) n.ms.forEach(m => tone(m, T, .9 * n.d * q, n.ms.length > 2 ? .7 : 1)); });
      if (K === 'call' && p.who === 'app') { const Z = imTones(p.pc); IM_CALLS[p.call].forEach(([t, k, d]) => { if (at + t * q > now) tone(Z[k], at + t * q, d * q * .92); }); }
      if (nx && nx.pc !== p.pc) imSayKey(imKeyName(nx.pc), at + (2 * q >= 1.19 ? 2 : 1) * q);
    }
    const to = r.t0 + Math.min(r.end, r.set * 4) * q, from = Math.max(r.drums, now + .01); if (to > from + .02 && imJam(() => jamGroove(r.t0, from, to, q))) r.drums = to;
  });
  const b = (now - r.t0) / q, bar = Math.max(-1, Math.floor(b + .02)), n = bar < 0 ? -1 : Math.min(r.plan.length - 1, Math.floor(bar / 4)); let ch = false;
  if (n !== r.bar && n >= 0) { // a new measure
    const p = r.plan[n], was = r.bar < 0 ? null : r.plan[r.bar]; if (K === 'call' && was && was.who === 'you') imCallMark(r, was);
    r.bar = n; ch = true; if (p.pc !== r.pc) { r.pc = p.pc; IMP.pc = p.pc; imEl('imKey').textContent = imKeyName(p.pc); imKeyLit(); }
    r.pg = p.pg; if (K === 'play' && p.start) r.look = {};
    if (K === 'call') { imSay(p.who === 'app' ? '<b>' + (p.call + 1) + ' of ' + IM_CALLS.length + '.</b> Listen.' : '<b>' + (p.call + 1) + ' of ' + IM_CALLS.length + '.</b> Your turn.', p.who === 'you' ? 'ok' : ''); if (p.who === 'you') r.ans = r.early || []; r.early = null; }
    if (K === 'jam') imSay(p.who === 'app' ? 'Listen to the lick.' : 'Your turn. Any of the four, any order, any rhythm.', p.who === 'you' ? 'ok' : '');
    if (K === 'sing') imSay(p.who === 'app' ? 'Listen.' : 'Sing <b>' + (p.pg.sing || 'me do la so') + '</b>.', p.who === 'you' ? 'ok' : '');
  }
  if (n >= 0) {
    const i = Math.min(3, bar % 4), p = r.plan[n], id = n * 4 + i; if (imShown(r) && r.at !== id && bar < r.end) { r.at = id; const N = p.pg.N; r.now = new Set(N.map((x, ix) => ix).filter(ix => N[ix].b === p.b && N[ix].t <= i && i < N[ix].t + N[ix].d && (K !== 'sing' || N[ix].hand === 'rh'))); ch = true; }
    const late = Math.max(.55, OPA_LATE / q); if (K === 'play' && r.hits) r.ev.forEach((e, j) => { if (!r.res[j] && b - e.t > late && b - e.t < late + 6) { r.res[j] = 'miss'; imMark(r, e, 'miss'); ch = true; } });
  }
  if (ch) { if (imShown(r)) imStaff(); imKb(); }
  // the round waits for the last notes as long as a late one can still count
  const waiting = r.hits && K === 'play' && r.ev.some((e, j) => !r.res[j] && b - e.t <= OPA_LATE / q) || K === 'call' && r.plan[r.plan.length - 1].who === 'you' && (b - r.end) * q < OPA_LATE;
  if (b >= r.end + .3 && !waiting) imFinish(r);
}
const imKeyLit = () => document.querySelectorAll('#imKeyPath .kp-stop').forEach(s => { const on = Number(s.dataset.kp) === IMP.pc; s.classList.toggle('on', on); s.setAttribute('aria-pressed', on); if (on) { const h = s.closest('.kp'); h.scrollLeft = parseFloat(s.style.left) - h.clientWidth / 2; } });
// both notes of an octave have to be right for it to show right
function imMark(r, e, v){ if (e.bar < r.bar && r.plan[e.bar].pg !== r.pg) return; if (e.bar > r.bar && !(v === 'miss' || e.bar === r.bar + 1)) return; const rank = { ok: 1, near: 2, no: 3, miss: 3 }, was = r.look[e.ix]; if (!was || rank[v] > rank[was]) r.look[e.ix] = v; }
const imSame = (m, n) => IMP.mic || imLick().rows ? (m - n) % 12 === 0 : m === n;
function imAsk(r, pre){
  const L = r.groups[r.g].ix.map(ix => r.N[ix]).filter(n => !n.ms.every(m => r.got.has(m))), nm = r.pg.nms[L[0] ? L[0].b : 0];
  if (L[0] && L[0].ch) return imSay((pre || '') + 'Play <b>' + imPretty(L[0].ch.replace('m', '')) + (L[0].fam === 'min' ? ' minor' : ' major') + '</b>, ' + L[0].ms.map(m => imPretty(nm[m % 12])).join(' ') + (L[1] ? ', in both hands' : L[0].hand === 'lh' ? ', in your left hand' : '') + '.');
  imSay((pre || '') + 'Play ' + L.map(n => '<b>' + imPretty(n.nm) + '</b>' + (!n.f.length ? '' : n.hand === 'lh' ? (n.ms[1] ? ' in octaves with your left hand' : ' with left finger ' + n.f[0]) : ' with right finger ' + n.f[0])).join(' and ') + '.');
}
// a note from the keyboard, the microphone or a tap on the screen's keys
IMP.input = (m, lat) => {
  if (window.opaPaused) return;
  const r = IMP.run; if (!r || r.kind === 'hear' || r.kind === 'sing') { imLight(m, 'hit'); return; }
  if (r.kind === 'wait') {
    const G = r.groups[r.g].ix, want = G.flatMap(ix => r.N[ix].ms), hit = want.find(n => !r.got.has(n) && imSame(m, n));
    if (hit == null) { if (want.some(n => imSame(m, n)) || (r.g && r.groups[r.g - 1].ix.flatMap(ix => r.groups[r.g - 1].pg.N[ix].ms).some(n => imSame(m, n)) && performance.now() - r.stamp < OPA_LATE * 1000)) return; if (window.opaAgain) return; r.first[r.g] = false; r.wrong++; imLight(m, 'bad'); return imAsk(r, 'Almost. '); }
    r.got.add(hit); if (IMP.mic) want.forEach(n => r.got.add(n)); imLight(m, 'hit');
    if (want.every(n => r.got.has(n))) { G.forEach(ix => { r.look[ix] = r.first[r.g] ? 'ok' : 'near'; }); r.g++; r.got = new Set(); r.stamp = performance.now(); if (r.g >= r.groups.length) return imWaitDone(r); imAt(r); }
    imAsk(r); imStaff(); imKb(); return;
  }
  const b = (audio().currentTime - (lat || 0) - r.t0) / r.q; if (b < -.5) { imLight(m, 'hit'); return; }
  if (r.kind === 'jam') { r.free = (r.free || 0) + 1; imLight(m, imTones(r.pc).some(n => (n - m) % 12 === 0) ? 'hit' : 'mine', 420); return; }
  if (r.kind === 'call') { const n = Math.floor(b / 4), p = r.plan[n], next = r.plan[n + 1]; imLight(m, 'hit');
    if (p && p.who === 'you' && b % 4 < 3.75) (r.ans = r.ans || []).push(m); else if (p && p.who === 'app' && next && b % 4 > 3.6) (r.early = r.early || []).push(m); // a hair early still counts
    else if (p && p.who === 'you') (r.ans = r.ans || []).push(m); // the very end of your measure counts too
    else if (!p && (b - r.end) * r.q < OPA_LATE && r.plan[r.plan.length - 1].who === 'you') (r.ans = r.ans || []).push(m);
    else if (!IMP.mic && r.last && r.last.bar === n - 1 && (b - n * 4) * r.q < OPA_LATE) imCallLate(r, m); // late into the app's next measure
    return; }
  // the oldest note of this key still waiting, up to OPA_LATE seconds late (or half a beat early)
  let best = -1; r.ev.forEach((e, j) => { if (r.res[j] && r.res[j] !== 'miss' || !imSame(m, e.n) || e.t - b > .5 || (b - e.t) * r.q > OPA_LATE) return; if (best < 0 || e.t < r.ev[best].t) best = j; });
  const okW = Math.max(.2, .13 / r.q) + (lat ? .05 / r.q : 0); r.hits++;
  if (best < 0) { if (window.opaAgain) return imLight(m, 'hit'); r.wrong++; (r.bad = r.bad || []).push(Math.max(0, Math.floor(b / 4))); imLight(m, 'bad'); return; }
  const e = r.ev[best], v = e.t - b <= okW ? 'ok' : 'near'; r.res[best] = v; if (IMP.mic) r.ev.forEach((x, j) => { if (x.bar === e.bar && x.ix === e.ix) r.res[j] = v; }); imMark(r, e, v); imLight(m, 'hit'); if (imShown(r)) imStaff();
};
IMP.midi = m => { if (location.hash !== '#lickplay' || imEl('libImprov').hidden) return false; if (IMP.mic) { IMP.mic = false; lppMicOff(); } IMP.input(m, 0); return true; };
// Answer the call: the right notes in the right order. How long each one lasts is left to the student
function imCallMark(r, p){
  const Z = imTones(p.pc), want = IM_CALLS[p.call].map(x => Z[x[1]]), got = r.ans || []; r.ans = [];
  const T = Array.from({ length: want.length + 1 }, () => new Array(got.length + 1).fill(0));
  for (let i = 1; i <= want.length; i++) for (let j = 1; j <= got.length; j++) T[i][j] = (got[j - 1] - want[i - 1]) % 12 === 0 ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1]);
  const k = T[want.length][got.length]; r.res.push(Math.round(100 * k / Math.max(want.length, got.length || 1))); if (got.length) r.hits++;
  r.last = { want, got: got.slice(), at: r.res.length - 1, bar: r.plan.indexOf(p) };
}
// a note of your answer that arrived after its measure ended: add it, if that makes the answer better
function imCallLate(r, m){
  const L = r.last, got = L.got.concat(m), T = Array.from({ length: L.want.length + 1 }, () => new Array(got.length + 1).fill(0));
  for (let i = 1; i <= L.want.length; i++) for (let j = 1; j <= got.length; j++) T[i][j] = (got[j - 1] - L.want[i - 1]) % 12 === 0 ? T[i - 1][j - 1] + 1 : Math.max(T[i - 1][j], T[i][j - 1]);
  const s = Math.round(100 * T[L.want.length][got.length] / Math.max(L.want.length, got.length));
  if (s > r.res[L.at]) { r.res[L.at] = s; L.got = got; r.hits++; }
}
function imWaitDone(r){
  imStop(true); r.now = null; IMP.done = r; const N = r.groups.length, ok = r.first.filter(Boolean).length; imRender();
  imSay(ok === N ? 'Every note right the first time!' : ok + ' of ' + N + ' right the first time.', 'ok'); imAct('<button type="button" class="id-main" data-imdo="play">Now play it with the beat</button><button type="button" class="id-plain" data-imdo="wait">Practice again</button>');
  try { opaRecord((imLes() ? 'chords-' : 'improv-') + 'practice', imLevel(), Math.round(100 * ok / N), 100, { wrong: r.wrong }); } catch (e) {}
}
const imLevel = pc => { const w = imNow(), L = imLick(); return (L.n ? 'One Path Away ' + L.n + ', ' : '') + L.t + (w === imWhole() || w === IM_ONE ? '' : ', ' + w.name.toLowerCase()) + (imPath() ? ', all 12 keys' : ', key of ' + imKeyName(pc == null ? IMP.pc : pc)); };
const imAgain = (kind, main, rest) => imAct('<button type="button" class="id-main" data-imdo="' + kind + '">' + main + '</button>' + (rest || ''));
function imFinish(r){
  const K = r.kind; if (K === 'call') imCallMark(r, r.plan[r.plan.length - 1]);
  imStop(true); r.now = null; r.pc = IMP.pc = r.plan[0].pc; if (imLes()) r.pg = r.plan[r.plan.length - 1].pg;
  if (K === 'hear') { imRender(); imSay('Now sing it.'); return imAgain('sing', 'Sing it', '<button type="button" class="id-plain" data-imdo="hear">Hear it again</button>'); }
  if (K === 'sing') { imRender(); imSay('Now find it on the keys.'); return imAgain('wait', 'Practice it', '<button type="button" class="id-plain" data-imdo="sing">Sing it again</button>'); }
  if (K === 'jam') { imRender(); imSay(r.free ? 'That was yours. Try it again with one note fewer, or one held longer.' : 'The space is yours. Start with one note.', 'ok'); return imAgain('jam', 'Go again'); }
  if (!r.hits) { imRender(); imSay('Now you: play along to ' + (K === 'call' ? 'get a score.' : 'earn a star.')); return imAgain(K, 'Try again', K === 'play' ? '<button type="button" class="id-plain" data-imdo="wait">Practice it first</button>' : ''); }
  if (K === 'call') { const s = Math.round(r.res.reduce((a, x) => a + x, 0) / r.res.length), d = imGet(); d.call = Math.max(d.call || 0, s); imPut(d); imRender(); imSay('<b>' + s + '%.</b> ' + (s >= 80 ? 'You heard it and you played it.' : 'Listen for the first note, then follow it.'), s >= 80 ? 'ok' : ''); imAgain('call', 'Go again', '<button type="button" class="id-plain" data-imgo="jam">Your turn</button>'); try { opaRecord('improv-call', imLick().t + ', key of ' + imKeyName(IMP.pc) + (IMP.all ? ' and up' : ''), s, 100, {}); } catch (e) {} return; }
  // every key played gets its own score and its own stars
  const d = imGet(), w = imNow(), got = [], scores = []; r.ev.forEach((e, j) => { if (!r.res[j]) r.res[j] = 'miss'; });
  const runs = []; r.plan.forEach((p, n) => { const L = runs[runs.length - 1]; if (L && (L.pc === p.pc || imPath())) L.to = n; else runs.push({ pc: p.pc, from: n, to: n }); });
  runs.forEach(R => { const E = r.ev.map((e, j) => j).filter(j => r.ev[j].bar >= R.from && r.ev[j].bar <= R.to), on = E.filter(j => r.res[j] === 'ok').length, near = E.filter(j => r.res[j] === 'near').length, bad = (r.bad || []).filter(b => b >= R.from && b <= R.to).length;
    const s = Math.round(100 * (on + near / 2) / E.length * (E.length / (E.length + bad))); scores.push(s); IM_T.forEach((t, i) => { if (t > IMP.bpm) return; const k = (imPath() ? 0 : R.pc) + ':' + w.id + ':' + t; if (s >= IM_PASS && !((d.s[k] || 0) >= IM_PASS)) got.push(IM_SPEED[i]); d.s[k] = Math.max(d.s[k] || 0, s); }); });
  imPut(d); IMP.done = r; const s = Math.round(scores.reduce((a, x) => a + x, 0) / scores.length), many = runs.length > 1, nx = imNext(d); imRender();
  imSay('<b>' + s + '%.</b> ' + (many ? runs.filter((x, i) => scores[i] >= IM_PASS && i < 12).length + ' of 12 keys at 80% or better.' : got.length ? (got.length > 2 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got.join(' and ')) + (got.length > 1 ? ' stars earned!' : ' star earned!') : s >= IM_PASS ? 'You already have this star.' : IMP.bpm < IM_T[0] ? 'Stars start at ' + IM_T[0] + '.' : '80% earns the star.'), s >= IM_PASS ? 'ok' : '');
  imAct(s < IM_PASS ? '<button type="button" class="id-main" data-imdo="play">Try again</button><button type="button" class="id-plain" data-imdo="wait">Practice</button>'
    : (many ? '' : (w === imWhole() || w === IM_ONE) && !imPath() ? '<button type="button" class="id-main" data-imkey="1">' + (imLes() ? 'Next key' : 'Up a half step') + '</button>' : nx ? '<button type="button" class="id-main" data-imdo="next">Next: ' + (nx.r === w ? IM_SPEED[IM_T.indexOf(nx.t)] : nx.r.name) + '</button>' : '') + '<button type="button" class="id-plain" data-imdo="play">Play again</button>');
  try { opaRecord((imLes() ? 'chords-' : 'improv-') + 'play', imLevel() + (many ? ' and on through all 12 keys' : '') + ', ' + IMP.bpm + ' BPM', s, 100, { wrong: r.wrong }); } catch (e) {}
}
// ----- Learn and Options, in the sheet from the bottom -----
function imPick(r, t){ Object.assign(IMP, { hand: r.hand, part: r.part, id: r.id, done: null, all: !!imLick().flow }); if (t) IMP.bpm = t; imSay(''); imAct(''); }
function imLearn(){
  const d = imGet(), nx = imNext(d); if (!IMP.group) IMP.group = nx ? nx.g : 'performance'; const here = imNext(d, [IMP.group]);
  imEl('imLearn').innerHTML = '<div class="lpp-sub" role="tablist" aria-label="Pieces, Pairs, Performance">' + IM_GROUPS.map(g => { const p = imPct(d, g); return '<button type="button" role="tab" data-imgroup="' + g + '" class="' + (g === IMP.group ? 'on' : '') + '" aria-selected="' + (g === IMP.group) + '"><b>' + g[0].toUpperCase() + g.slice(1) + '</b><span class="lpp-meter"><i style="width:' + p + '%"></i></span><small>' + p + '% complete</small></button>'; }).join('') + '</div>' +
    '<div class="lpp-grid"><span></span>' + IM_T.map((t, i) => '<span class="lpp-h">' + IM_SPEED[i] + '<small>' + t + ' BPM</small></span>').join('') +
    imRows()[IMP.group].map((r, i) => '<div class="lpp-step"><b>' + (i + 1) + '. ' + r.name + '</b></div>' + IM_T.map((t, j) => { const b = imBest(d, r, t), me = here && here.t === t && here.r === r;
      return '<div class="lpp-cell"><button type="button" class="lpp-star' + (b >= IM_PASS ? ' got' : '') + '" data-imstar="' + i + ':' + t + '" aria-label="' + r.name + ', ' + IM_SPEED[j] + ' ' + t + ' BPM' + (b >= IM_PASS ? ', star earned' : '') + ', best ' + b + '%">' + LPP_STAR + '<b>' + b + '</b></button>' + (me ? '<span class="lpp-here" data-imstar="' + i + ':' + t + '">Start here</span>' : '') + '</div>'; }).join('')).join('') + '</div>';
}
function imOpts(){
  const chip = (k, v, on, t) => '<button type="button" class="ng-chip' + (on ? ' on' : '') + '" data-imopt="' + k + ':' + v + '" aria-pressed="' + on + '">' + t + '</button>', row = (t, k, on) => '<div class="ng-row"><span class="field-label">' + t + '</span>' + chip(k, 1, on, 'On') + chip(k, 0, !on, 'Off') + '</div>';
  imEl('imOptions').innerHTML = (IMP.mode === 'lick' ? row('Piano plays along', 'piano', IMP.piano) : '') + row('Drums', 'drums', DRUM.on) + row('Metronome', 'metro', IMP.metro) + row('Listen with the microphone', 'mic', IMP.mic) + '<button type="button" class="id-plain" data-imopt="kb:1">' + (window.kbConnected ? 'Keyboard connected' : 'Connect keyboard') + '</button>';
}
function imSheet(v){
  const s = imEl('imSheet'); if (!s) return; s.hidden = !v; imEl('imShade').hidden = v !== 'learn'; s.classList.toggle('tall', v === 'learn'); document.documentElement.classList.toggle('lpp-open', v === 'learn'); imEl('imSheetT').textContent = v === 'learn' ? 'Learn' : 'Options';
  imEl('imLearn').hidden = v !== 'learn'; imEl('imOptions').hidden = v !== 'opts'; if (v === 'learn') imLearn(); if (v === 'opts') imOpts();
  imEl('imOpt').setAttribute('aria-expanded', String(v === 'opts')); imEl('imLearnB').setAttribute('aria-expanded', String(v === 'learn'));
}
const imPlayKind = () => IMP.mode === 'lick' ? 'play' : IMP.mode;
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('#imLand [data-imlick],#imLand [data-immode],#tpLand [data-imlick]'); if (!c) return; if (c.dataset.immode) return imOpen({ mode: c.dataset.immode, pc: 0 }); const [n, pc] = c.dataset.imlick.split(':').map(Number); imOpen({ lick: n, pc }); });
imEl('libImprov').addEventListener('click', e => {
  const t = e.target.closest('[data-imdo],[data-imgo],[data-imkey],[data-imwhole],[data-imall],[data-imgroup],[data-imstar],[data-imopt],[data-imk],#imPlay,#imLearnB,#imPracB,#imOpt,#imDone,#imShade'); if (!t) return; const D = t.dataset;
  const fresh = () => { imStop(true); IMP.done = null; imSay(''); };
  if (D.imdo === 'next') { const nx = imNext(imGet()); if (nx) { imPick(nx.r, nx.t); IMP.group = nx.g; imRender(); imStart('wait'); } }
  else if (D.imdo) imStart(D.imdo);
  else if (D.imgo) imOpen({ mode: D.imgo });
  else if (D.imkey) { fresh(); IMP.pc = imNextKey(IMP.pc, 1); imRender(); }
  else if (D.imwhole) { fresh(); imPick(imWhole()); imRender(); }
  else if (D.imall) { fresh(); IMP.all = D.imall === '1'; if (imLick().flow) { IMP.id = IMP.all ? '' : 'one'; IMP.hand = ''; } else if (IMP.all && IMP.mode === 'lick' && !imLes()) { IMP.id = ''; IMP.part = null; IMP.hand = ''; } imRender(); }
  else if (D.imgroup) { IMP.group = D.imgroup; imLearn(); }
  else if (D.imstar) { const [i, bpm] = D.imstar.split(':').map(Number); fresh(); imPick(imRows()[IMP.group][i], bpm); imRender(); imStart('wait'); }
  else if (D.imopt) { const [k, v] = D.imopt.split(':'), on = v === '1'; if (k === 'kb') { if (window.connectKeyboard) window.connectKeyboard(); return; } if (k === 'drums') setDrums(on); else IMP[k] = on; if (k === 'mic' && !on) lppMicOff(); imOpts(); }
  else if (D.imk) { const [k, v] = D.imk.split(':'); if (k === 'key') { fresh(); if (imPath()) { IMP.all = false; IMP.id = 'one'; IMP.hand = ''; } IMP.pc = (IMP.pc + Number(v) + 12) % 12; imRender(); } else { if (IMP.run && IMP.run.kind !== 'wait') { fresh(); imRender(); } IMP.bpm = Math.max(60, Math.min(140, IMP.bpm + Number(v))); imEl('imBpm').textContent = IMP.bpm; } }
  else if (t.id === 'imPlay') { if (IMP.run) imStop(); else imStart(imPlayKind()); }
  else if (t.id === 'imPracB') imStart('wait');
  else if (t.id === 'imLearnB') { if (IMP.run) imStop(); imSheet(imEl('imSheet').hidden || imEl('imLearn').hidden ? 'learn' : ''); }
  else if (t.id === 'imOpt') imSheet(imEl('imSheet').hidden || imEl('imOptions').hidden ? 'opts' : '');
  else imSheet('');
});
imEl('imKb').addEventListener('pointerdown', e => {
  const k = e.target.closest('rect[data-m],text[data-m]'); if (!k) return; e.preventDefault(); const m = Number(k.dataset.m); try { tone(m, audio().currentTime + .005, .7); } catch (er) {} IMP.input(m, 0);
});
document.addEventListener('click', e => { if (IMP.run && e.target.closest && e.target.closest('#imWatch')) imStop(); }, true); // the music stops for the video
addEventListener('hashchange', () => { if (location.hash !== '#lickplay' && imEl('imSheet')) { if (IMP.run) imStop(true); imSheet(''); } });
// Drawn again whenever its card has another width than it was drawn for: a turned phone, a resized window, or a page
// that was drawn while still hidden behind the sign-in, when it has no width at all
let imFitT = 0;
function imFit(){
  const wide = id => imEl(id).clientWidth, off = (id, w) => wide(id) && Math.abs(wide(id) - (w || 0)) > 2; if (location.hash !== '#lickplay') return;
  if (IMP.mode === 'lick' && off('imStaff', IMP.staffW)) imStaff(); if (off('imKb', IMP.kbW)) { imKb(); imKeyLit(); }
}
const imFitSoon = () => { clearTimeout(imFitT); imFitT = setTimeout(imFit, 30); };
if (window.ResizeObserver) { const see = new ResizeObserver(imFitSoon); see.observe(imEl('imStaff')); see.observe(imEl('imKb')); }
addEventListener('resize', imFitSoon); addEventListener('pageshow', imFitSoon);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (location.hash === '#lickplay' && IMP.mode === 'lick') imStaff(); });
if (!imEl('libImprov').hidden) imEnter();
if (window.tpReady && location.hash === '#paths') tpLandRender(); // opened straight on The Path of Chords
try { renderMenu(); } catch (e) {}
