// ===== The Path of Songs =====
// Bryant (Dec 24): "Let's Add the Paths of Songs", "Folk tunes first", and "1A Song Book to 1E Song Book then 2A Book TO
// 2E song Book ... EACH SONGS BOOK HAS 20 SONGS". Ten books on one path; a book opens once its 20 songs are ready. Dec 25: the
// books hold folk songs, and Gospel, Classical and Christmas are sections of their own beside them. Every tune
// here is in the public domain and was checked note by note against a printed source, named beside it (src). Nothing comes from
// another teaching method. The page looks and works like The Path of Chords: Learn has the steps and stars, Practice waits for
// the right notes with no clock, and Play is in time with the drums, the metronome and the piano.
//
// The songs, and how they are written down, are in songbooks.js.
const SG_RF = { C: 1, D: 2, E: 3, F: 4, G: 5, A: 5, B: 5 }, SG_LF = { C: 5, D: 4, E: 3, F: 2, G: 1, A: 1, B: 1 };
const SG_BY = { rh: 'Right hand', lh: 'Left hand', turns: 'Hands take turns', both: 'Both hands' };
const SG_T = [60, 80, 100], SG_SPEED = ['Slow', 'Medium', 'Fast'], SG_PASS = 80, SG_GROUPS = ['pieces', 'pairs', 'performance'];
const SONGS = window.SONGS = { card: null, btn: null, timer: 0, gen: 0, jam: null, book: 0, n: 0, pc: 0, bpm: 60, part: null, id: '', hand: '', group: null, tab: '', metro: true, piano: true, mic: false, run: null, lit: {}, done: null };
const sgEl = id => document.getElementById(id), sgSong = () => SG_BOOKS[SONGS.book].songs[SONGS.n];
const sgEsc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sgPretty = nm => nm.replace('b', '♭').replace('#', '♯');
const sgNames = S => keyNames(HOUSES.findIndex(h => h.name === (S.minor ? 'Aeolian (natural minor)' : 'Ionian (Major)')), SONGS.pc);
const sgTab = B => B.tab || (B.sec ? B.id : ''), sgSec = B => (B.tab ? B.tab + ', ' : '') + (B.sec || 'Book ' + B.id), sgTabs = () => [...new Set(SG_BOOKS.map(sgTab))];
const SG_LEN = { '': 1, h: 2, d: 3, w: 4, q: 1.5, t: .75, e: .5, s: .25, x: 1 / 3, y: 2 / 3 };
const sgHandsOf = S => ['rh', 'lh'].filter(h => S[h]);
// Every note and rest of a song in the key on screen: hand, bar, beat t (0 is the first full bar's downbeat), length, key, finger,
// word. ev holds what is played, each note once; dr holds what is drawn: a chord on one stem, a tied note in its pieces.
// beat is the length of one click: a quarter note, or a dotted quarter in 6/8 and 9/8.
function sgMusic(S, pc){
  const beat = S.sig ? 1.5 : 1, m = S.sig ? parseInt(S.sig, 10) / 2 : S.m || 4, pick = S.pick || 0, was = SONGS.pc; SONGS.pc = pc; const nm = sgNames(S); SONGS.pc = was;
  const ev = [], rests = [], dr = []; let bars = 0;
  sgHandsOf(S).forEach(hand => {
    const f = ((hand === 'rh' ? S.rf : S.lf) || '').split(' ').filter(Boolean); let i = 0, held = null;
    S[hand].split('|').forEach((bar, b) => {
      let t = b === 0 && pick ? -pick : (b - (pick ? 1 : 0)) * m; bars = Math.max(bars, b + 1);
      bar.trim().split(/\s+/).forEach(k => {
        if (k === 'R') { rests.push({ hand, bar: b, t, d: m, full: true }); held = null; return; }
        const x = /^(r|[A-G][b#]?[,']*(?:\+[A-G][b#]?[,']*)*)([hdwqtesxy]?)(-?)$/.exec(k), d = SG_LEN[x[2]];
        if (x[1] === 'r') { rests.push({ hand, bar: b, t, d }); held = null; }
        else {
          const c = { hand, bar: b, t, d, v: x[2], notes: [], from: held }; if (held) held.to = c;
          x[1].split('+').forEach((w, j) => {
            const y = /^([A-G])([b#]?)([,']*)$/.exec(w); let e;
            if (held) { e = held.notes[j].e; e.d += d; }
            else { e = { hand, bar: b, t, d, n: (hand === 'rh' ? 60 : 48) + LETTER_PC[LETTERS.indexOf(y[1])] + (y[2] === '#' ? 1 : y[2] ? -1 : 0) + 12 * ((y[3].match(/'/g) || []).length - (y[3].match(/,/g) || []).length), nm: y[1] + y[2], f: Number(f[i]) || (hand === 'rh' ? SG_RF : SG_LF)[y[1]] }; ev.push(e); i++; }
            c.notes.push({ e });
          });
          dr.push(c); held = x[3] ? c : null;
        }
        t += d;
      });
    });
  });
  // up to the key, or down to it when that keeps the notes nearer the staff
  const ns = h => ev.filter(e => e.hand === h).map(e => e.n), R = ns('rh'), L = ns('lh'), far = k => (R.length ? Math.max(0, Math.max(...R) + k - 82) + Math.max(0, 55 - Math.min(...R) - k) : 0) + (L.length ? Math.max(0, Math.max(...L) + k - 64) + Math.max(0, 36 - Math.min(...L) - k) : 0);
  let shift = pc > 7 ? pc - 12 : pc; const other = pc > 7 ? pc : pc - 12; if (pc && far(other) < far(shift)) shift = other;
  ev.forEach(e => { e.n += shift; const s = pc || S.minor ? nm[e.n % 12] : e.nm; e.nm = s; e.dia = (Math.floor(e.n / 12) - 1) * 7 + 'CDEFGAB'.indexOf(s[0]); e.acc = s[1] === 'b' ? -1 : s[1] === '#' ? 1 : 0; });
  ev.sort((a, b) => a.t - b.t || (a.hand === b.hand ? a.n - b.n : a.hand === 'rh' ? -1 : 1)); ev.forEach((e, i) => { e.i = i; });
  // the words go with the melody: the right hand, or whichever hand has it when the hands take turns
  if (S.w) { const w = S.w.split(' '); let i = 0, at = null; ev.forEach(e => { if (S.by === 'both' && e.hand === 'lh') return; if (at !== null && Math.abs(at - e.t) < 1e-6) return; at = e.t; e.w = w[i++] || ''; }); }
  const beatOf = b => pick ? (b ? (b - 1) * m : -pick) : b * m;
  return { ev, rests, dr, bars, m, beat, pick, beatOf, end: beatOf(bars - 1) + (pick ? m - pick : m), hands: sgHandsOf(S) };
}
// ----- stars, kept on the device and sent along with the other stars -----
const sgWho = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me';
// a piece keeps its stars when it moves to another level: key is its name for good
const sgId = (b, n) => { const B = SG_BOOKS[b], S = B && (B.songs || [])[n]; return S ? S.key || B.id + '-' + (n + 1) : ''; };
const sgKey = (b, n) => 'tp:' + sgWho() + ':song:' + sgId(b, n);
function sgGet(b = SONGS.book, n = SONGS.n){ let d = null; try { d = JSON.parse(localStorage.getItem(sgKey(b, n))); } catch (e) {} d = d && typeof d === 'object' ? d : {}; d.s = d.s || {}; return d; }
function sgPut(d){ if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return; try { localStorage.setItem(sgKey(SONGS.book, SONGS.n), JSON.stringify(d)); } catch (e) {} }
const sgStep = (hand, id) => hand + (id ? '@' + id : '');
const sgStars = (d, pc) => SG_T.filter(t => (d.s[pc + ':all:' + t] || 0) >= SG_PASS).length;
const sgBest = (b, n) => { const d = sgGet(b, n); let k = 0; for (let pc = 0; pc < 12; pc++) k = Math.max(k, sgStars(d, pc)); return k; };
// how many songs have a star, for the stars on Home
window.sgHome = () => { let n = 0; SG_BOOKS.forEach((B, b) => (B.songs || []).forEach((S, i) => { if (sgBest(b, i)) n++; })); return homeGems(n, SG_BOOKS.reduce((a, B) => a + (B.songs || []).length, 0)); };
// Learn's steps. Pieces: each hand alone when the hands play together, else a line at a time. Pairs: half the song. Performance: all of it.
function sgRows(g){
  const S = sgSong(), M = sgMusic(S, 0), both = S.by === 'both', full = M.pick ? 1 : 0, N = M.bars, bars = (a, b) => 'Bars ' + (Math.max(a, full) - full + 1) + ' to ' + (b - full + 1);
  if (g === 'performance') return [{ hand: 'all', id: '', name: 'The whole song' }];
  const cut = k => { const out = []; let a = 0; while (a < N) { let b = Math.min(N - 1, (a === 0 ? full - 1 : a - 1) + k); if (N - 1 - b < Math.min(2, k / 2)) b = N - 1; out.push([a, b]); a = b + 1; } return out; };
  if (g === 'pieces' && both) return [{ hand: 'rh', id: '', name: 'Right hand' }, { hand: 'lh', id: '', name: 'Left hand' }];
  const cuts = cut(g === 'pieces' ? 2 : Math.ceil((N - full) / 2));
  return cuts.map((p, i) => ({ hand: 'all', id: (g === 'pieces' ? 'c' : 'h') + i, part: p, name: g === 'pairs' && cuts.length === 2 ? (i ? 'Second half' : 'First half') : bars(p[0], p[1]) }));
}
function sgNext(d, groups){ for (const g of groups || SG_GROUPS) for (const r of sgRows(g)) for (const t of SG_T) if ((d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0) < SG_PASS) return { g, r, t }; return null; }
const sgRowPct = (d, g) => { let n = 0, a = 0; sgRows(g).forEach(r => SG_T.forEach(t => { a++; if ((d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0) >= SG_PASS) n++; })); return Math.round(100 * n / a); };
// ----- the front page: the books on their path -----
const SG_TUTOR = 'Oh How I Love Jesus'; // Bryant (Dec 25): "the tutorial that we did for Oh How I Love Jesus, that's for gospel repertoire"
const SG_TUTOR_ON = false; // the videos aren't on the private lesson list yet, so the card stays off; true puts it in Gospel
if (SG_TUTOR_ON) [['Part 1', '5:23'], ['Part 2', '5:52'], ['Part 3', '12:39']].forEach(([t, d], i) => { const id = 'oh-how-i-love-jesus-' + (i + 1); SC_VIDEOS.push({ id, set: SG_TUTOR, t, d, f: id, hub: 1, back: 'The Path of Songs', next: i < 2 ? 'oh-how-i-love-jesus-' + (i + 2) : undefined }); });
function sgLandRender(){
  const box = sgEl('sgLand'); if (!box) return; if (!sgTabs().includes(SONGS.tab)) SONGS.tab = '';
  const card = (B, b) => lvCard(B.tab ? B.sec : sgSec(B), B.songs.length + (B.tab ? ' pieces · ' : B.sec ? ' ' : ' folk songs · ') + B.what, B.c, B.songs.map((S, i) => { const n = sgBest(b, i); return lvRow('data-sgsong="' + b + ':' + i + '"', i, S.t, S.t, '', [0, .34, .67, 1][n], { label: 'Song ' + (i + 1) + ', ' + sgEsc(S.t) + ', ' + SG_BY[S.by].toLowerCase() + ', ' + n + (n === 1 ? ' star' : ' stars') }); }), { kick: B.tab || (B.sec ? 'Songs' : 'Song Book'), start: true });
  const here = SG_BOOKS.map((B, b) => B.songs && sgTab(B) === SONGS.tab ? card(B, b) : '').join(''), soon = SG_BOOKS.filter(B => !B.songs && sgTab(B) === SONGS.tab);
  const tut = !SG_TUTOR_ON || SONGS.tab !== 'Gospel' ? '' : lvCard(SG_TUTOR, 'Watch, then play it', '#b06ad6', SC_VIDEOS.filter(v => v.set === SG_TUTOR).map((v, i) => lvRow('data-fsvid="' + v.id + '"', i, v.t, v.t + ' <b>' + v.d + '</b>', '', 0, { plain: true, label: SG_TUTOR + ', ' + v.t.toLowerCase() + ', ' + v.d })), { kick: 'Video lessons' });
  box.innerHTML = '<div class="sg-tabs" role="tablist" aria-label="Song books and sections">' + sgTabs().map(t => '<button type="button" role="tab" data-sgtab="' + t + '" aria-selected="' + (t === SONGS.tab) + '"' + (t === SONGS.tab ? ' class="on"' : '') + '>' + (t || 'Books') + '</button>').join('') + '</div>' + tut + here +
    (soon.length ? '<section class="sg-soon" aria-label="Books on the way"><h3>Next on your path</h3><div class="sg-books">' + soon.map(B => '<div class="sg-book" style="--c:' + B.c + '"><small>' + (B.tab || 'Song Book') + '</small><b>' + (B.sec || B.id) + '</b><span>Coming soon</span></div>').join('') + '</div></section>' : '');
}
// the place kept for a reload holds the piece by name, so it opens the same one after pieces move
SONGS.placeId = () => sgId(SONGS.book, SONGS.n);
SONGS.placeBack = (o, id) => {
  o = Object.assign({}, o); if (!id) id = ['1A', '1B', '1C', '1D', '1E', '2A', '2B', '2C', '2D', '2E', 'Gospel', 'Classical', 'Christmas'][o.book] + '-' + (o.n + 1);
  let at = null; SG_BOOKS.forEach((B, b) => (B.songs || []).forEach((S, n) => { if (sgId(b, n) === id) at = [b, n]; }));
  o.book = at ? at[0] : 0; o.n = at ? at[1] : 0; Object.assign(SONGS, o);
};
function sgOpen(b, n){ if (!SG_BOOKS[b] || !(SG_BOOKS[b].songs || [])[n]) return; sgStop(); Object.assign(SONGS, { book: b, n, tab: sgTab(SG_BOOKS[b]), part: null, id: '', hand: '', group: null, done: null, lit: {} }); go('songplay'); }
// ----- the song page -----
function sgEnter(){
  const play = location.hash === '#songplay', view = sgEl('libSongs');
  sgEl('sgLand').hidden = play; sgEl('sgPlayer').hidden = !play;
  navDeep(view, play, '#songs', 'The Path of Songs'); sgEl('sgNav').textContent = 'The Path of Songs';
  if (play) { try { pianoLoad(); } catch (e) {} if (DRUM.on) try { drumLoad(); } catch (e) {} sgRender(); } else { sgStop(); sgSheet(''); sgLandRender(); }
}
function sgRender(){
  const S = sgSong(), B = SG_BOOKS[SONGS.book], nm = sgNames(S)[SONGS.pc], d = sgGet(), n = sgStars(d, SONGS.pc), last = B.songs.length - 1;
  const ban = sgEl('sgBanner'); ban.style.setProperty('--g1', mixHex(B.c, '#1b1f4b', .28)); ban.style.setProperty('--g2', mixHex(B.c, '#ffffff', .12));
  ban.innerHTML = '<span class="lkick">' + sgSec(B) + ' · Song ' + (SONGS.n + 1) + '</span><span class="lname">' + sgEsc(S.t) + '</span><span class="sg-won" role="img" aria-label="' + n + ' of 3 stars in this key">' + stopStars(n) + '</span><span class="lfam">' + S.from + (S.how ? ' · ' + S.how : '') + ' · ' + SG_BY[S.by] + '</span>' +
    '<button type="button" class="sg-turn l" data-sgturn="-1" aria-label="Song before"' + (SONGS.n ? '' : ' disabled') + '>&lsaquo;</button><button type="button" class="sg-turn r" data-sgturn="1" aria-label="Next song"' + (SONGS.n < last ? '' : ' disabled') + '>&rsaquo;</button>';
  sgEl('sgKey').textContent = sgPretty(nm) + (S.minor ? 'm' : ''); sgEl('sgBpm').textContent = SONGS.bpm;
  const pct = Math.round(SG_GROUPS.reduce((a, g) => a + sgRowPct(d, g), 0) / 3); sgEl('sgPct').textContent = pct; sgEl('sgRing').setAttribute('stroke-dasharray', pct * .9425 + ' 100');
  const row = SONGS.part || (SONGS.hand && SONGS.hand !== 'all') ? sgNow() : null;
  sgEl('sgStepNow').innerHTML = row ? '<b>' + row.name + '</b><button type="button" class="id-plain" data-sgwhole="1">Whole song</button>' : ''; sgEl('sgStepNow').hidden = !row;
  sgStaff(); sgKb();
  const house = HOUSES.findIndex(h => h.name === (S.minor ? 'Aeolian (natural minor)' : 'Ionian (Major)'));
  kpRender('sgKeyPath', SONGS.pc, pc => { const w = SONGS.pc; SONGS.pc = pc; const x = sgNames(S)[pc]; SONGS.pc = w; return x + (S.minor ? 'm' : ''); }, pc => { sgStop(); SONGS.pc = pc; SONGS.done = null; sgRender(); }, S.t + ' in all 12 keys', pc => S.t + ' in this key, stop ' + (KP_FOURTHS.indexOf(pc) + 1), B.c, window.tpLib && tpLib.keySig ? pc => tpLib.keySig(house, pc) : null);
}
const sgNow = () => { for (const g of SG_GROUPS) for (const r of sgRows(g)) if (r.hand === (SONGS.hand || 'all') && r.id === SONGS.id) return r; return sgRows('performance')[0]; };
const sgHand = e => !SONGS.hand || SONGS.hand === 'all' || e.hand === SONGS.hand;
const sgIn = (e, M) => !SONGS.part || (e.bar >= SONGS.part[0] && e.bar <= SONGS.part[1]);
// The music, in lines that fit the screen: two bars to a line on a phone, four on a computer, fewer where a bar has many notes.
// One staff for a song in one hand.
// The card's width. An empty music box is hidden (.kb-staff:empty), so before the first drawing it measures 0: the box around it has the width.
const sgWide = host => host.clientWidth || host.parentNode.clientWidth || Math.min(innerWidth, 980) - 40;
const SG_WIDE = d => d < .3 ? 17 : d < .4 ? 18 : d < .7 ? 20 : d < 1 ? 23 : d < 1.4 ? 27 : d < 1.8 ? 33 : d < 2.5 ? 40 : d < 3.5 ? 48 : 56;
function sgStaff(){
  const host = sgEl('sgStaff'), S = sgSong(), M = sgMusic(S, SONGS.pc), box = Math.max(200, sgWide(host) - 20), wide = box > 640, sp = 10, k = wide ? Math.min(1.3, box / 760) : box < 300 ? .8 : .86, W = box / k, ink = '#1b1f4b', wf = wide ? 12.5 : 11.5, w = 11.8;
  const F = 'font-family="OPA Music" font-size="' + 4 * sp + '"', clef = 46, first = M.pick ? 1 : 0, T = 'font-family="Montserrat,system-ui,sans-serif"', B = SG_BOOKS[SONGS.book], near = (a, b) => Math.abs(a - b) < 1e-6, starter = SONGS.book === 0;
  const stepOf = e => e.dia - (e.hand === 'rh' ? 30 : 18), wordW = e => (e.w || '').length * wf * .56;
  M.dr.forEach(c => { c.st = c.notes.map(n => stepOf(n.e)); c.lo = Math.min(...c.st); c.hi = Math.max(...c.st); });
  // a sign goes in front of a note that changes from the last one like it in the bar; the first book shows it every time
  { const h = {}; let hb = ''; M.dr.forEach(c => { const q = c.hand + c.bar; if (q !== hb) { hb = q; for (const x in h) delete h[x]; } c.notes.forEach(n => { const e = n.e, was = h[e.dia]; if (c.from) { h[e.dia] = e.acc; n.sign = false; return; } n.sign = starter ? !!(e.acc || was) : e.acc !== (was || 0); h[e.dia] = e.acc; }); }); }
  // stems, and the notes that share a beam: the ones inside one beat with nothing between them
  const beams = []; M.hands.forEach(h => { let g = null; const D = M.dr.filter(c => c.hand === h); D.forEach((c, i) => { const p = D[i - 1], cell = Math.floor(c.t / M.beat + 1e-6); if (c.d < .99 && !near(c.d, 2 / 3)) { if (g && g.cell === cell && g.bar === c.bar && p && near(p.t + p.d, c.t)) g.c.push(c); else { g = { cell, bar: c.bar, c: [c] }; beams.push(g); } } else g = null; }); });
  M.dr.forEach(c => { c.up = c.lo + c.hi < 8; c.push = !c.up && c.st.some((q, j) => c.st[j + 1] - q === 1) ? w - 1 : 0; });
  beams.forEach(g => { const a = g.c.reduce((n, c) => n + c.lo + c.hi, 0) / g.c.length; g.c.forEach(c => { c.up = a < 8; if (g.c.length > 1) c.beam = g; }); g.up = a < 8; });
  // where things stand inside each bar: a column for every beat something starts on, wide enough for its notes, signs and words
  const cols = Array.from({ length: M.bars }, (_, b) => {
    const D = M.dr.filter(c => c.bar === b), all = D.concat(M.rests.filter(r => r.bar === b && !r.full)), ts = [...new Set(all.map(c => Math.round(c.t * 1e4) / 1e4))].sort((x, y) => x - y), end = b < first ? 0 : M.beatOf(b) + M.m; let x = b < first ? 12 : 16; const at = [];
    ts.forEach((t, i) => { const here = D.filter(c => Math.abs(c.t - t) < 1e-3), signs = Math.max(0, ...here.map(c => { const n = c.notes.filter(q => q.sign).length; return (n > 1 ? 18 : n ? 9 : 0) + c.push; })); x += signs; at.push([t, x]);
      let g = SG_WIDE((i + 1 < ts.length ? ts[i + 1] : end) - t) + (here.some(c => c.d < .99 && c.up && !c.beam) ? 5 : 0); const me = here.flatMap(c => c.notes).find(n => n.e.w && !c0(n, t)), nx = i + 1 < ts.length && D.filter(c => Math.abs(c.t - ts[i + 1]) < 1e-3).flatMap(c => c.notes).find(n => n.e.w); if (me && nx) g = Math.max(g, (wordW(me.e) + wordW(nx.e)) / 2 + 4); x += g; });
    return { at, need: b < first ? Math.max(46, x + 2) : Math.max(84, x + 5) };
  });
  function c0(n, t){ return Math.abs(n.e.t - t) > 1e-3; }
  const lines = [], room = W - clef - 26, pickW = first ? cols[0].need : 0, sum = (a, z) => { let n = 0; for (let b = a; b <= z; b++) n += cols[b].need; return n; };
  const fits = (a, z) => sum(a, z) + (a === first ? pickW : 0) <= room, group = (a, z) => a === z || fits(a, z) ? lines.push([a, z]) : (z = Math.min(z, M.bars - 1), group(a, Math.floor((a + z) / 2)), group(Math.floor((a + z) / 2) + 1, z));
  let per = 4; if (!wide) per = 2; else { let n = 0, bad = 0; for (let b = first; b < M.bars; b += 4) { n++; if (!fits(b, Math.min(M.bars, b + 4) - 1)) bad++; } if (bad > n / 3) per = 2; }
  for (let b = first; b < M.bars; b += per) group(b, Math.min(M.bars, b + per) - 1);
  if (first) lines[0][0] = 0;
  // how high and how low the stems, beams and fingers reach, so that the lines keep clear of each other (0 is a staff's bottom line)
  const Y = st => -st * sp / 2; M.dr.forEach(c => { c.y1 = Y(c.hi); c.y2 = Y(c.lo); if (c.d < 4) c.end = c.up ? Math.min(c.y1 - 33, -2 * sp) : Math.max(c.y2 + 33, -2 * sp); });
  beams.forEach(g => { if (g.c.length < 2) return; g.y = g.up ? Math.min(-2 * sp, ...g.c.map(c => c.y1 - 28)) : Math.max(-2 * sp, ...g.c.map(c => c.y2 + 28)); g.c.forEach(c => { c.end = g.y; }); });
  let last = {}; M.dr.forEach(c => { const L = lines.findIndex(([a, z]) => c.bar >= a && c.bar <= z), sig = c.notes.map(n => n.e.n).join(), same = c.notes.length > 1 && last.h === c.hand && last.L === L && last.sig === sig; last = { h: c.hand, L, sig }; c.nof = !!c.from || same;
    const top = Math.min(c.y1 - 5, c.end == null ? 0 : c.end), bot = Math.max(c.y2 + 5, c.end == null ? -99 : c.end), n = c.notes.length; c.fy = c.hand === 'rh' ? Math.min(-4 * sp - 8, top - 7) : Math.max(17, bot + 13); c.top = c.hand === 'rh' ? c.fy - 11 : top; c.bot = c.hand === 'rh' ? bot : c.fy + (c.nof ? 0 : (n - 1) * 11); });
  const words = !!S.w, two = M.hands.length > 1, ex = (h, key, f) => f(...M.dr.filter(c => c.hand === h).map(c => c[key])), has = h => M.hands.includes(h), wordH = words ? 24 : 0, h1 = has('rh') ? 'rh' : 'lh';
  const gapT = Math.max(34, 4 + -ex(h1, 'top', Math.min) - 4 * sp), staffGap = two ? Math.max(62, Math.max(0, ex('rh', 'bot', Math.max)) + Math.max(0, -ex('lh', 'top', Math.min) - 4 * sp) + 16) + wordH : 0, tail = two ? Math.max(34, ex('lh', 'bot', Math.max) + 8) : Math.max(22, ex(h1, 'bot', Math.max) + 6) + wordH, sysH = gapT + 4 * sp + (two ? staffGap + 4 * sp : 0) + tail;
  const res = SONGS.run || SONGS.done, at = SONGS.run && SONGS.run.now != null ? SONGS.run.now : null, shade = e => { const r = res && res.res[e.i]; return at !== null && near(e.t, at) && sgHand(e) ? '#c2410c' : r === 'ok' ? '#1f8a5b' : r === 'near' ? '#b7791f' : r === 'no' || r === 'miss' ? '#c53030' : ink; }; let out, was = 1;
  const line = (x1, y1, x2, y2, c, t) => '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y1 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + t + '"/>', dot = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="2" fill="' + c + '"/>', glyph = (x, y, c, g, a) => '<text x="' + x + '" y="' + y + '" ' + F + ' fill="' + c + '"' + (a || '') + '>' + g + '</text>';
  const parts = lines.map(([a, z], L) => { out = '';
    const y0 = L * (sysH + 12), yb = h => y0 + gapT + 4 * sp + (h === 'lh' && two ? staffGap + 4 * sp : 0), x0 = clef + (L ? 0 : 20), pick = a === 0 && first ? pickW : 0, a1 = Math.max(a, first), need = sum(a1, z) + pick; let grow = (W - x0 - 6) / need; if (L && z - a1 + 1 < per && L === lines.length - 1) grow = Math.min(grow, Math.max(was, 1) * 1.15); was = grow;
    const left = {}; { let x = x0; for (let b = a; b <= z; b++) { left[b] = x; x += cols[b].need * grow; } left[z + 1] = x; }
    const barX = b => left[b], barW = b => left[b + 1] - left[b], xEnd = left[z + 1];
    const xOf = e => { const c = cols[e.bar], p = c.at.find(q => Math.abs(q[0] - e.t) < 1e-3), x = p ? p[1] : 16; return barX(e.bar) + c.at[0][1] + (x - c.at[0][1]) * (barW(e.bar) - c.at[0][1] - 3) / (c.need - c.at[0][1] - 3); };
    // the part being learned stands out
    if (SONGS.part) { const pa = Math.max(a, SONGS.part[0]), pz = Math.min(z, SONGS.part[1]); if (pa <= pz) out += '<rect x="' + (barX(pa) + 1) + '" y="' + (y0 + 4) + '" width="' + (barX(pz) + barW(pz) - barX(pa) - 2) + '" height="' + (sysH - 4) + '" rx="10" fill="' + B.c + '" opacity=".16"/>'; }
    M.hands.forEach(h => {
      const y = yb(h), on = !SONGS.hand || SONGS.hand === 'all' || SONGS.hand === h, C = M.dr.filter(c => c.hand === h && c.bar >= a && c.bar <= z);
      out += '<g' + (on ? '' : ' opacity=".28"') + '>';
      for (let i = 0; i < 5; i++) out += line(4, y - i * sp, xEnd, y - i * sp, ink, 1);
      out += glyph(9, h === 'rh' ? y - sp : y - 3 * sp, ink, h === 'rh' ? '\ue050' : '\ue062');
      if (!L) out += '<g font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="' + ink + '"><text x="' + (clef + 6) + '" y="' + (y - 2 * sp - 1) + '">' + (S.sig ? S.sig.split('/')[0] : M.m) + '</text><text x="' + (clef + 6) + '" y="' + (y - 1) + '">' + (S.sig ? S.sig.split('/')[1] : 4) + '</text></g>';
      for (let b = a; b <= z; b++) { const x = barX(b) + barW(b), end = b === M.bars - 1; out += line(end ? x - 5 : x, y - 4 * sp, end ? x - 5 : x, y, ink, 1.1) + (end ? '<rect x="' + (x - 3) + '" y="' + (y - 4 * sp) + '" width="3.4" height="' + 4 * sp + '" fill="' + ink + '"/>' : ''); }
      M.rests.filter(r => r.hand === h && r.bar >= a && r.bar <= z).forEach(r => {
        if (r.full || r.d > 3.9) { const x = barX(r.bar) + barW(r.bar) / 2; out += '<rect x="' + (x - 7) + '" y="' + (y - 3 * sp) + '" width="14" height="5.5" fill="' + ink + '"/>'; return; }
        const x = xOf(r) + 6, my = y - 2 * sp;
        if (r.d > 1.9) out += '<rect x="' + (x - 7) + '" y="' + (my - 5.5) + '" width="14" height="5.5" fill="' + ink + '"/>';
        else if (r.d > .99) out += '<path d="M' + (x - 3) + ' ' + (my - 14) + 'l6 7-4 6 5 7c-4-2-8 0-5 6-6-4-4-10 1-9l-5-7 4-6z" fill="' + ink + '"/>';
        else { const two = r.d < .3; out += '<path d="M' + (x - 3.5) + ' ' + (my - 4) + 'q4 3.6 8.5-1.6' + (two ? 'M' + (x - 5.5) + ' ' + (my + 5) + 'q4 3.6 8-1.6' : '') + 'M' + (x + 5) + ' ' + (my - 6) + 'L' + (x + (two ? -1.5 : 0)) + ' ' + (my + (two ? 18 : 10)) + '" fill="none" stroke="' + ink + '" stroke-width="1.6"/><circle cx="' + (x - 2.6) + '" cy="' + (my - 5) + '" r="2.6" fill="' + ink + '"/>' + (two ? '<circle cx="' + (x - 4.6) + '" cy="' + (my + 4) + '" r="2.6" fill="' + ink + '"/>' : ''); }
        if ([.75, 1.5, 3].includes(r.d)) out += dot(x + 11, y - 2.5 * sp, ink);
      });
      C.forEach(c => {
        const x = c.x = xOf(c), top = c.notes[c.notes.length - 1], col = shade(top.e), now = c.notes.some(n => at !== null && near(n.e.t, at) && !c.from && sgHand(n.e)), lead = '" stroke="' + ink;
        for (let q = -2; q >= c.lo; q -= 2) out += line(x - 4, y + Y(q), x + w + 4, y + Y(q), ink, 1.3);
        for (let q = 10; q <= c.hi; q += 2) out += line(x - 4, y + Y(q), x + w + 4, y + Y(q), ink, 1.3);
        let side = false, sx0 = 0;
        c.notes.forEach((n, j) => {
          // two notes a step apart sit on each side of the stem
          const st = c.st[j], ny = y + Y(st), cl = shade(n.e); side = j > 0 && st - c.st[j - 1] === 1 && !side; const nx = x + (side ? (c.up ? w - 1 : 0) : (!c.up && c.st[j + 1] - st === 1 ? -(w - 1) : 0));
          if (now) out += '<ellipse cx="' + (nx + w / 2) + '" cy="' + ny + '" rx="13" ry="' + (c.notes.length > 1 ? 7 : 11) + '" fill="#f6c768" opacity=".55"/>';
          if (n.sign) { out += glyph(x - c.push - (n.e.acc > 0 ? 13 : 11) - (sx0 && Math.abs(sx0 - ny) < 26 ? 10 : 0), ny, cl, n.e.acc < 0 ? '\ue260' : n.e.acc > 0 ? '\ue262' : '\ue261'); sx0 = sx0 && Math.abs(sx0 - ny) < 26 ? 0 : ny; }
          out += glyph(nx, ny, cl, c.d > 3.9 ? '\ue0a2' : c.d > 1.9 ? '\ue0a3' : '\ue0a4', c.from ? '' : ' data-sgn="' + n.e.i + '"');
          if ('dqt'.includes(c.v) && c.v) out += dot(x + w + 5, st % 2 ? ny : ny - sp / 2, cl);
          // a tie, to the next piece or to the edge of the line
          if (c.to) { const far = c.to.bar <= z ? 0 : xEnd - 3, dn = c.notes.length > 1 ? j < c.notes.length - 1 : c.up; c.ties = (c.ties || []).concat({ y: ny + (dn ? 7 : -7), dn, far }); }
          if (c.from && c.from.bar < a) out += tie(x - 14, x - 1, ny + ((c.notes.length > 1 ? j < c.notes.length - 1 : c.up) ? 7 : -7), c.notes.length > 1 ? j < c.notes.length - 1 : c.up);
        });
        if (c.d < 3.9) { const sx = c.up ? x + w - .6 : x + .6, tip = y + c.end; out += line(sx, y + (c.up ? c.y2 - 1.7 : c.y1 + 1.7), sx, tip, col, 1.2);
          if (c.d < .99 && !c.beam && !near(c.d, 2 / 3)) out += glyph(sx - (c.up ? .6 : .6), tip, col, c.d < .3 ? (c.up ? '\ue242' : '\ue243') : (c.up ? '\ue240' : '\ue241')); }
        // the fingers: over the right hand's staff, under the left hand's; a chord played again keeps the same ones
        if (!c.nof) c.notes.forEach((n, j) => { const cl = at !== null && near(n.e.t, at) && sgHand(n.e) ? '#c2410c' : '#6b5bd6', up = c.notes.length - 1 - j; out += '<text x="' + (x + w / 2) + '" y="' + (y + c.fy + (h === 'rh' ? -j * 11 : up * 11)) + '" text-anchor="middle" ' + T + ' font-size="' + (c.notes.length > 1 ? 11.5 : 12.5) + '" font-weight="800" fill="' + cl + '">' + n.e.f + '</text>'; });
        const e = c.notes[0].e; if (e.w && !c.from) out += '<text x="' + (x + w / 2) + '" y="' + (yb(two ? 'rh' : h) + (two ? 38 : h === 'lh' ? 40 : 36)) + '" text-anchor="middle" ' + T + ' font-size="' + wf + '" font-weight="600" fill="' + (now ? '#c2410c' : '#3a3f63') + '">' + sgEsc(e.w) + '</text>';
      });
      C.forEach(c => (c.ties || []).forEach(q => { out += tie(c.x + w + 1, q.far || c.to.x - 1, q.y, q.dn); }));
      beams.forEach(g => { const c = g.c; if (c.length < 2 || c[0].hand !== h || c[0].bar < a || c[0].bar > z) return; const by = y + g.y, sx = q => q.up ? q.x + w - 1.2 : q.x, bar = (x1, x2, yy) => '<rect x="' + x1 + '" y="' + (g.up ? yy : yy - 4.6) + '" width="' + (x2 - x1) + '" height="4.6" fill="' + ink + '"/>'; out += bar(sx(c[0]), sx(c[c.length - 1]) + 1.2, by);
        c.forEach((q, i) => { if (q.d > .3) return; const y2 = by + (g.up ? 7 : -7), nx = c[i + 1], pv = c[i - 1]; if (nx && nx.d < .3) out += bar(sx(q), sx(nx) + 1.2, y2); else if (!(pv && pv.d < .3)) out += nx && !pv ? bar(sx(q), sx(q) + 8, y2) : bar(sx(q) - 7, sx(q) + 1.2, y2); });
        const tr = c.filter(q => near(q.d, 1 / 3)); if (tr.length > 1) three((tr[0].x + tr[tr.length - 1].x + w) / 2, g); });
      C.forEach((c, i) => { if (near(c.d, 2 / 3)) { const o = near((C[i - 1] || {}).d || 0, 1 / 3) ? C[i - 1] : C[i + 1]; if (o) three((c.x + o.x + w) / 2, { up: c.up, c: [c, o] }); } });
      function three(x, g){ const yy = h === 'rh' ? Math.max(15, ...g.c.map(c => c.bot + 13)) : Math.min(-4 * sp - 6, ...g.c.map(c => c.top - 5)); out += '<text x="' + x + '" y="' + (y + yy) + '" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="14" fill="' + ink + '">3</text>'; }
      out += '</g>';
    });
    if (two) out += '<path d="M4 ' + (yb('rh') - 4 * sp) + 'V' + yb('lh') + '" stroke="' + ink + '" stroke-width="1.3"/>';
    return out;
  });
  function tie(x1, x2, y, dn){ const b = dn ? 1 : -1, m = (x1 + x2) / 2, d = Math.min(9, 4 + (x2 - x1) / 12); return '<path d="M' + x1 + ' ' + y + 'Q' + m + ' ' + (y + b * d) + ' ' + x2 + ' ' + y + 'Q' + m + ' ' + (y + b * (d + 2.6)) + ' ' + x1 + ' ' + y + 'z" fill="' + ink + '"/>'; }
  const H = lines.length * (sysH + 12) - 4;
  // only the lines that changed are drawn again, so a long song stays quick on a phone
  const head = '<svg viewBox="0 0 ' + (W + 2) + ' ' + H + '" width="100%" role="img" aria-label="' + sgEsc(S.t) + ', sheet music">', svg = host.firstElementChild;
  if (svg && SONGS.head === head && svg.children.length === parts.length) parts.forEach((p, i) => { if (p !== SONGS.parts[i]) svg.children[i].innerHTML = p; });
  else host.innerHTML = head + parts.map(p => '<g>' + p + '</g>').join('') + '</svg>';
  SONGS.head = head; SONGS.parts = parts;
  SONGS.lineOf = b => lines.findIndex(([a, z]) => b >= a && b <= z); SONGS.lineH = (sysH + 12) / H; SONGS.perLine = per;
}
// The keyboard: the keys this song uses, the one to play now lit with its name and finger. Two keyboards on a phone, one a hand.
function sgPal(h){ const c = SG_BOOKS[SONGS.book].c, p = h === 'rh' ? [mixHex(c, '#ffffff', .25), c] : [mixHex('#5aa7ee', '#ffffff', .25), '#3f86d8'], key = mixHex(p[0], p[1], .5); PAL_GRAD[key] = p; return key; }
function sgKb(){
  const host = sgEl('sgKb'), S = sgSong(), M = sgMusic(S, SONGS.pc), run = SONGS.run, part = M.ev.filter(e => sgIn(e) && sgHand(e)); if (!part.length) return;
  const t = run && run.now != null ? run.now : part[0].t, due = M.ev.filter(e => sgHand(e) && Math.abs(e.t - t) < 1e-6 && (!run || sgIn(e))), narrow = sgWide(host) < BIG_KB_NARROW;
  const one = narrow && run && M.hands.length > 1 && innerHeight < 760; // a short phone: both hands on one keyboard while the song runs
  const board = (hs, o) => { const all = M.ev.filter(e => hs.includes(e.hand)).map(e => e.n), on = due.filter(e => hs.includes(e.hand)), tags = {}, colors = {}; let lo = Math.min(...all), hi = Math.max(...all);
    while (hi - lo < 11) { hi++; if (hi - lo < 11 && lo % 12) lo--; }
    on.forEach(e => { tags[e.n] = [e.nm, String(e.f)]; colors[e.n] = sgPal(e.hand); });
    // while a song runs the keys get shorter, so the music and both hands stay on the screen together
    const size = {}; if (run) { let W = 0; for (let m = lo; m <= hi; m++) if (WHITE_PCS.includes(m % 12)) W += o.W; const k = narrow ? sgWide(host) / W : 1.3; size.H = Math.round(Math.max(76, Math.min(o.H, innerHeight * (!narrow ? .27 : !one && M.hands.length > 1 ? .145 : .22) / k))); size.BH = Math.round(size.H * .6); }
    return keyboardSVG(on.map(e => e.n), -1, tags, colors, false, Object.assign({}, o, size, { span: [lo, hi] })); };
  if (one) host.innerHTML = board(M.hands, BIG_KB_PHONE);
  else if (narrow) host.innerHTML = M.hands.map(h => '<div class="kb-' + h + '"><div class="kb-hand">' + (h === 'rh' ? 'Right hand' : 'Left hand') + '</div>' + board([h], BIG_KB_PHONE) + '</div>').join('');
  else host.innerHTML = board(M.hands, BIG_KB).replace(/^<svg viewBox="0 0 ([\d.]+)/, (a, w) => '<svg style="width:100%;max-width:' + Math.round(w * 1.3) + 'px" viewBox="0 0 ' + w);
  Object.entries(SONGS.lit).forEach(([m, cls]) => host.querySelectorAll('rect[data-m="' + m + '"]').forEach(r => r.classList.add('sg-' + cls)));
}
function sgLight(m, cls){ SONGS.lit[m] = cls; sgKb(); setTimeout(() => { if (SONGS.lit[m] === cls) { delete SONGS.lit[m]; if (location.hash === '#songplay') sgKb(); } }, 300); }
const sgSay = (t, cls) => { const f = sgEl('sgFeed'); f.className = 'ng-feed' + (cls ? ' ' + cls : ''); f.innerHTML = t; };
const sgAct = h => { sgEl('sgActs').innerHTML = h || ''; };
// the music takes the room that the bar and the keys leave
function sgFit(){
  const st = sgEl('sgStaff'); st.style.maxHeight = ''; if (!SONGS.run) return;
  const nav = document.querySelector('#libSongs .navbar'), below = sgEl('sgKb').getBoundingClientRect().bottom - st.getBoundingClientRect().bottom;
  st.style.maxHeight = Math.max(130, innerHeight - nav.offsetHeight - sgEl('sgBar').offsetHeight - (innerHeight < 480 ? 0 : below) - 44) + 'px';
}
// follow the music down the page, a line at a time, when the music and the keys don't both fit
function sgFollow(bar){
  const L = SONGS.lineOf(bar); if (L === SONGS.atLine) return; SONGS.atLine = L;
  const host = sgEl('sgStaff'), svg = host.firstElementChild; if (!svg || host.scrollHeight <= host.clientHeight + 4) return;
  host.scrollTo({ top: Math.max(0, L * SONGS.lineH * svg.getBoundingClientRect().height - 4), behavior: 'smooth' });
}
// ----- a round -----
function sgStop(quiet){
  const r = SONGS.run; SONGS.run = null; document.documentElement.classList.remove('sg-on'); sgEl('sgStaff').style.maxHeight = '';
  if (chordNow === SONGS) stopChordPlayer(); clearInterval(SONGS.tick); try { lppMicOff(); } catch (e) {}
  if (sgEl('sgPlay')) sgEl('sgPlay').innerHTML = '&#9654; Play';
  if (r && !quiet && location.hash === '#songplay') { SONGS.done = null; sgSay(''); sgAct(''); sgStaff(); sgKb(); }
}
async function sgStart(kind){
  sgStop(true); sgSheet(''); SONGS.done = null; SONGS.lit = {}; SONGS.atLine = -1;
  try { if (playing) stopPlayback(); } catch (e) {}
  stopChordPlayer(); const a = audio(); try { pianoLoad(); } catch (e) {}
  const S = sgSong(), M = sgMusic(S, SONGS.pc), idx = M.ev.map((e, i) => i).filter(i => sgHand(M.ev[i]) && sgIn(M.ev[i])), r = SONGS.run = { kind, M, idx, res: [], wrong: 0, hits: 0, now: null };
  r.from = SONGS.part ? M.beatOf(SONGS.part[0]) : M.beatOf(0); r.to = SONGS.part && SONGS.part[1] < M.bars - 1 ? M.beatOf(SONGS.part[1] + 1) : M.end;
  document.documentElement.classList.add('sg-on'); sgAct('');
  if (SONGS.mic) { const ok = await lppMicOn(); if (SONGS.run !== r) return; if (!ok) { sgSay('The microphone is off. Allow it for this page, or play the keys on the screen.', 'no'); SONGS.mic = false; sgOpts(); } }
  if (kind === 'wait') {
    r.groups = []; idx.forEach(i => { const g = r.groups[r.groups.length - 1]; if (g && Math.abs(M.ev[g[0]].t - M.ev[i].t) < 1e-6) g.push(i); else r.groups.push([i]); });
    r.g = 0; r.got = new Set(); r.clean = true; r.now = M.ev[r.groups[0][0]].t; sgEl('sgPlay').innerHTML = '&#9632; Stop';
    sgAsk(r); sgStaff(); sgKb(); sgFit(); musicIntoView(sgEl('sgStaff'), sgEl('sgKb'), sgEl('sgBar')); return;
  }
  // Play: a full bar of counting, then the song with the drums, the metronome and the piano
  // the tempo counts the beat you feel: the quarter note, or the dotted quarter in 6/8 (which gets four counts, two bars)
  const bt = M.beat, q = 60 / SONGS.bpm / bt, cnt = M.m / bt === 2 ? 4 : M.m / bt, down = r.from < 0 ? 0 : r.from, lead = cnt * bt * (r.from < 0 && M.pick > bt ? 2 : 1); r.q = q; r.t0 = audio().currentTime + .35 + (lead - down) * q; r.next = Math.round((down - lead) / bt); r.k = 0;
  SONGS.gen++; SONGS.card = sgEl('sgCard'); SONGS.btn = sgEl('sgPlay'); chordNow = SONGS; SONGS.btn.innerHTML = '&#9632; Stop';
  voiceCount(r.t0 + down * q, q * bt, '', () => SONGS.run === r, cnt);
  sgSay('Play along with the beat. 80% earns a star.'); sgStaff(); sgKb(); sgFit(); musicIntoView(sgEl('sgStaff'), sgEl('sgKb'), sgEl('sgBar'));
  SONGS.tick = setInterval(() => sgTick(r), 25);
}
function sgTick(r){
  if (SONGS.run !== r || chordNow !== SONGS || location.hash !== '#songplay') { clearInterval(SONGS.tick); if (SONGS.run === r) sgStop(); return; }
  const now = audio().currentTime, M = r.M;
  intoChordOut(() => {
    const bt = M.beat, inBar = M.m / bt; while (r.next * bt < r.to - 1e-6 && r.t0 + r.next * bt * r.q < now + .3) { const k = r.next, T = r.t0 + k * bt * r.q, one = ((k % inBar) + inBar) % inBar === 0; if (T > now - .02) { if (DRUM.on && M.m === 4) beatDrum(T, k + 400, r.q, .8); if (SONGS.metro) woodBlock(T, one, DRUM.on && M.m === 4 ? .6 : .9); } r.next++; }
    // the piano plays the song too; with one hand picked it plays that hand. The microphone would hear it, so it rests then
    while (r.k < r.idx.length && r.t0 + M.ev[r.idx[r.k]].t * r.q < now + .3) { const e = M.ev[r.idx[r.k]]; if (SONGS.piano && !SONGS.mic) tone(e.n, r.t0 + e.t * r.q, Math.max(.2, e.d * r.q * .94)); r.k++; }
  });
  const b = (now - r.t0) / r.q; let cur = null, bar = 0, ch = false;
  for (const i of r.idx) { const e = M.ev[i]; if (e.t <= b + .02) { cur = e.t; bar = e.bar; } if (!r.res[i] && r.hits && b - e.t > .55) { r.res[i] = 'miss'; ch = true; } }
  if (cur !== r.now) { r.now = cur; ch = true; if (cur !== null) sgFollow(bar); }
  if (ch) { sgStaff(); sgKb(); }
  if (b >= r.to + .3) sgFinish(r);
}
const sgSame = (m, n) => SONGS.mic ? (m - n) % 12 === 0 : m === n;
function sgAsk(r, pre){
  const G = r.groups[r.g].filter(i => !r.got.has(i)).map(i => r.M.ev[i]), two = r.M.hands.length > 1;
  const by = h => { const g = G.filter(e => e.hand === h); return g.length ? g.map(e => '<b>' + sgPretty(e.nm) + '</b>').join(' ') + ' with ' + (two ? (h === 'rh' ? 'right' : 'left') + ' ' : '') + (g.length > 1 ? 'fingers ' : 'finger ') + g.map(e => e.f).join(' ') : ''; };
  sgSay((pre || '') + 'Play ' + ['rh', 'lh'].map(by).filter(Boolean).join(' and ') + '.');
}
// a note from the keyboard, the microphone or a tap on the screen's keys
SONGS.input = (m, lat) => {
  const r = SONGS.run; if (!r) { sgLight(m, 'hit'); return; }
  if (r.kind === 'wait') {
    const G = r.groups[r.g]; if (!G) return;
    const hit = G.find(i => !r.got.has(i) && sgSame(m, r.M.ev[i].n)); r.first = r.first || r.groups.map(() => true);
    if (hit == null) { if (G.some(i => sgSame(m, r.M.ev[i].n)) || (r.g && r.groups[r.g - 1].some(i => sgSame(m, r.M.ev[i].n)) && performance.now() - r.at < 350)) return; r.first[r.g] = false; r.wrong++; sgLight(m, 'bad'); return sgAsk(r, 'Almost. '); }
    r.got.add(hit); r.res[hit] = r.first[r.g] ? 'ok' : 'near'; sgLight(m, 'hit');
    if (SONGS.mic) G.forEach(i => { r.got.add(i); r.res[i] = r.res[hit]; }); // the microphone hears one note at a time
    if (G.every(i => r.got.has(i))) { r.g++; r.got = new Set(); r.at = performance.now(); if (r.g >= r.groups.length) return sgWaitDone(r); r.now = r.M.ev[r.groups[r.g][0]].t; sgFollow(r.M.ev[r.groups[r.g][0]].bar); }
    sgAsk(r); sgStaff(); sgKb(); return;
  }
  const b = (audio().currentTime - (lat || 0) - r.t0) / r.q; if (b < r.from - .5) { sgLight(m, 'hit'); return; }
  let best = -1, bd = 9; r.idx.forEach(i => { const e = r.M.ev[i], d = Math.abs(b - e.t); if (r.res[i] && r.res[i] !== 'miss' || !sgSame(m, e.n)) return; if (d < bd) { bd = d; best = i; } });
  const okW = Math.max(.2, .13 / r.q) + (lat ? .05 / r.q : 0); r.hits++;
  if (best < 0 || bd > .5) { r.wrong++; sgLight(m, 'bad'); return; }
  r.res[best] = bd <= okW ? 'ok' : 'near'; sgLight(m, 'hit'); sgStaff();
};
SONGS.midi = m => { if (location.hash !== '#songplay' || sgEl('libSongs').hidden) return false; if (SONGS.mic) { SONGS.mic = false; lppMicOff(); sgOpts(); } SONGS.input(m, 0); return true; };
function sgWaitDone(r){
  sgStop(true); r.now = null; SONGS.done = r; const N = r.groups.length, ok = r.first.filter(Boolean).length, pct = Math.round(100 * ok / N);
  sgStaff(); sgKb(); sgSay(ok === N ? 'Every note right the first time!' : ok + ' of ' + N + ' right the first time.', 'ok');
  sgAct('<button type="button" class="id-main" data-sgdo="play">Now play it with the beat</button><button type="button" class="id-plain" data-sgdo="wait">Practice again</button>');
  try { opaRecord('songs-practice', sgLevel(), pct, 100, { wrong: r.wrong }); } catch (e) {}
}
const sgLevel = () => { const S = sgSong(), w = sgNow(); return sgSec(SG_BOOKS[SONGS.book]) + ', ' + S.t + (w.hand === 'all' && !w.id ? '' : ', ' + w.name.toLowerCase()) + ', key of ' + sgPretty(sgNames(S)[SONGS.pc]) + (S.minor ? ' minor' : ''); };
function sgFinish(r){
  sgStop(true); r.now = null;
  if (!r.hits) { sgSay('Now you: press Play and play along to earn a star.'); sgAct('<button type="button" class="id-main" data-sgdo="wait">Practice it first</button>'); sgStaff(); sgKb(); return; }
  r.idx.forEach(i => { if (!r.res[i]) r.res[i] = 'miss'; }); SONGS.done = r;
  const N = r.idx.length, on = r.idx.filter(i => r.res[i] === 'ok').length, near = r.idx.filter(i => r.res[i] === 'near').length, score = Math.round(100 * (on + near / 2) / N * (N / (N + r.wrong)));
  const d = sgGet(), w = sgNow(), st = sgStep(w.hand, w.id), got = []; SG_T.forEach((t, i) => { if (t > SONGS.bpm) return; const k = SONGS.pc + ':' + st + ':' + t; if (score >= SG_PASS && !((d.s[k] || 0) >= SG_PASS)) got.push(SG_SPEED[i]); d.s[k] = Math.max(d.s[k] || 0, score); }); sgPut(d);
  const win = got.length > 0, nx = sgNext(d); sgRender();
  sgSay('<b>' + score + '%.</b> ' + (win ? got.join(' and ') + (got.length > 1 ? ' stars earned!' : ' star earned!') : score >= SG_PASS ? 'You already have this star.' : SONGS.bpm < SG_T[0] ? 'Stars start at ' + SG_T[0] + '.' : '80% earns the star.'), score >= SG_PASS ? 'ok' : '');
  const whole = w.hand === 'all' && !w.id, more = SONGS.n < SG_BOOKS[SONGS.book].songs.length - 1;
  sgAct((score < SG_PASS ? '<button type="button" class="id-main" data-sgdo="play">Try again</button><button type="button" class="id-plain" data-sgdo="wait">Practice</button>'
    : (nx && !(whole && more && nx.g !== 'performance') ? '<button type="button" class="id-main" data-sgdo="next">Next: ' + (nx.r.name === w.name && nx.r.hand === w.hand ? SG_SPEED[SG_T.indexOf(nx.t)] : nx.r.name) + '</button>' : '') + (whole && more ? '<button type="button" class="' + (nx && nx.g === 'performance' ? 'id-plain' : 'id-main') + '" data-sgturn="1">Next song</button>' : '') + '<button type="button" class="id-plain" data-sgdo="play">Play again</button>'));
  try { opaRecord('songs-play', sgLevel() + ', ' + SONGS.bpm + ' BPM', score, 100, { right: on, close: near, wrong: r.wrong }); } catch (e) {}
}
// ----- Learn and Options, in the sheet from the bottom -----
function sgPick(r, t){ SONGS.hand = r.hand === 'all' ? '' : r.hand; SONGS.part = r.part || null; SONGS.id = r.id; if (t) SONGS.bpm = t; SONGS.done = null; sgSay(''); sgAct(''); }
function sgLearn(){
  const d = sgGet(), nx = sgNext(d); if (!SONGS.group) SONGS.group = nx ? nx.g : 'performance'; const here = sgNext(d, [SONGS.group]);
  sgEl('sgLearn').innerHTML = '<div class="lpp-sub" role="tablist" aria-label="Pieces, Pairs, Performance">' + SG_GROUPS.map(g => { const p = sgRowPct(d, g); return '<button type="button" role="tab" data-sggroup="' + g + '" class="' + (g === SONGS.group ? 'on' : '') + '" aria-selected="' + (g === SONGS.group) + '"><b>' + g[0].toUpperCase() + g.slice(1) + '</b><span class="lpp-meter"><i style="width:' + p + '%"></i></span><small>' + p + '% complete</small></button>'; }).join('') + '</div>' +
    '<div class="lpp-grid"><span></span>' + SG_T.map((t, i) => '<span class="lpp-h">' + SG_SPEED[i] + '<small>' + t + ' BPM</small></span>').join('') +
    sgRows(SONGS.group).map((r, i) => '<div class="lpp-step"><b>' + (i + 1) + '. ' + r.name + '</b></div>' + SG_T.map((t, j) => { const b = d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0, me = here && here.t === t && here.r.id === r.id && here.r.hand === r.hand;
      return '<div class="lpp-cell"><button type="button" class="lpp-star' + (b >= SG_PASS ? ' got' : '') + '" data-sgstar="' + i + ':' + t + '" aria-label="' + r.name + ', ' + SG_SPEED[j] + ' ' + t + ' BPM' + (b >= SG_PASS ? ', star earned' : '') + ', best ' + b + '%">' + LPP_STAR + '<b>' + b + '</b></button>' + (me ? '<span class="lpp-here" data-sgstar="' + i + ':' + t + '">Start here</span>' : '') + '</div>'; }).join('')).join('') + '</div>';
}
function sgOpts(){
  const chip = (k, v, on, t) => '<button type="button" class="ng-chip' + (on ? ' on' : '') + '" data-sgopt="' + k + ':' + v + '" aria-pressed="' + on + '">' + t + '</button>', row = (t, k, on) => '<div class="ng-row"><span class="field-label">' + t + '</span>' + chip(k, 1, on, 'On') + chip(k, 0, !on, 'Off') + '</div>';
  sgEl('sgOptions').innerHTML = row('Piano', 'piano', SONGS.piano) + ((sgSong().m || 4) === 4 && !sgSong().sig ? row('Drums', 'drums', DRUM.on) : '') + row('Metronome', 'metro', SONGS.metro) + row('Listen with the microphone', 'mic', SONGS.mic) + '<button type="button" class="id-plain" data-sgopt="kb:1">' + (window.kbConnected ? 'Keyboard connected' : 'Connect keyboard') + '</button>';
}
function sgSheet(v){
  const s = sgEl('sgSheet'); if (!s) return; s.hidden = !v; sgEl('sgShade').hidden = v !== 'learn'; s.classList.toggle('tall', v === 'learn'); document.documentElement.classList.toggle('lpp-open', v === 'learn'); sgEl('sgSheetT').textContent = v === 'learn' ? 'Learn' : 'Options';
  sgEl('sgLearn').hidden = v !== 'learn'; sgEl('sgOptions').hidden = v !== 'opts'; if (v === 'learn') sgLearn(); if (v === 'opts') sgOpts();
  sgEl('sgOpt').setAttribute('aria-expanded', String(v === 'opts')); sgEl('sgLearnB').setAttribute('aria-expanded', String(v === 'learn'));
}
document.addEventListener('click', e => { const tb = e.target.closest && e.target.closest('#sgLand [data-sgtab]'); if (tb) { SONGS.tab = tb.dataset.sgtab; sgLandRender(); return; } const c = e.target.closest && e.target.closest('#sgLand [data-sgsong]'); if (c) { const [b, n] = c.dataset.sgsong.split(':').map(Number); sgOpen(b, n); } });
sgEl('libSongs').addEventListener('click', e => {
  const q = s => e.target.closest(s), t = q('[data-sgturn],[data-sgdo],[data-sgwhole],[data-sggroup],[data-sgstar],[data-sgopt],[data-sgk],#sgPlay,#sgLearnB,#sgPracB,#sgOpt,#sgDone,#sgShade'); if (!t) return; const D = t.dataset;
  if (D.sgturn) { const n = SONGS.n + Number(D.sgturn); if (!SG_BOOKS[SONGS.book].songs[n]) return; sgStop(true); Object.assign(SONGS, { n, part: null, id: '', hand: '', group: null, done: null }); sgSay(''); sgAct(''); sgRender(); const y = sgEl('sgBanner').getBoundingClientRect(); if (y.top < 60) scrollTo({ top: Math.max(0, scrollY + y.top - 90), behavior: 'smooth' }); }
  else if (D.sgdo === 'next') { const nx = sgNext(sgGet()); if (nx) { sgPick(nx.r, nx.t); SONGS.group = nx.g; sgRender(); sgStart('wait'); } }
  else if (D.sgdo) sgStart(D.sgdo);
  else if (D.sgwhole) { sgStop(true); sgPick(sgRows('performance')[0]); sgRender(); }
  else if (D.sggroup) { SONGS.group = D.sggroup; sgLearn(); }
  else if (D.sgstar) { const [i, bpm] = D.sgstar.split(':').map(Number); sgStop(true); sgPick(sgRows(SONGS.group)[i], bpm); sgRender(); sgStart('wait'); }
  else if (D.sgopt) { const [k, v] = D.sgopt.split(':'), on = v === '1'; if (k === 'kb') { if (window.connectKeyboard) window.connectKeyboard(); return; } if (k === 'drums') setDrums(on); else SONGS[k] = on; if (k === 'mic' && !on) lppMicOff(); sgOpts(); }
  else if (D.sgk) { const [k, v] = D.sgk.split(':'); if (k === 'key') { sgStop(true); SONGS.pc = (SONGS.pc + Number(v) + 12) % 12; SONGS.done = null; sgSay(''); sgAct(''); sgRender(); } else { const was = SONGS.run && SONGS.run.kind === 'play'; if (was) sgStop(); SONGS.bpm = Math.max(40, Math.min(160, SONGS.bpm + Number(v))); sgEl('sgBpm').textContent = SONGS.bpm; } }
  else if (t.id === 'sgPlay') { if (SONGS.run) sgStop(); else sgStart('play'); }
  else if (t.id === 'sgPracB') sgStart('wait');
  else if (t.id === 'sgLearnB') { sgStop(); sgSheet(sgEl('sgSheet').hidden || sgEl('sgLearn').hidden ? 'learn' : ''); }
  else if (t.id === 'sgOpt') sgSheet(sgEl('sgSheet').hidden || sgEl('sgOptions').hidden ? 'opts' : '');
  else sgSheet('');
});
sgEl('sgKb').addEventListener('pointerdown', e => {
  const k = e.target.closest('rect[data-m],text[data-m]'); if (!k) return; e.preventDefault(); const m = Number(k.dataset.m);
  try { tone(m, audio().currentTime + .005, .7); } catch (er) {} SONGS.input(m, 0);
});
addEventListener('hashchange', () => { if (location.hash !== '#songplay' && sgEl('sgSheet')) { if (SONGS.run) sgStop(true); sgSheet(''); } });
// drawn again whenever the room for it changes: the window, a browser's side panel, a phone turned round, or a page that was hidden when it was drawn
{ let w = 0, h = 0, T = 0; const box = sgEl('sgStaff').parentNode, fit = () => { const n = box.clientWidth; if (location.hash !== '#songplay' || !n || Math.abs(n - w) < 2 && innerHeight === h) return; const same = Math.abs(n - w) < 2; w = n; h = innerHeight; clearTimeout(T); T = setTimeout(() => { if (!same) sgStaff(); sgKb(); sgFit(); }, 80); };
  addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(box); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (location.hash === '#songplay') sgStaff(); });
if (!sgEl('libSongs').hidden) sgEnter();
try { renderMenu(); } catch (e) {}
