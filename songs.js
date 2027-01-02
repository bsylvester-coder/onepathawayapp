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
const SONGS = window.SONGS = { card: null, btn: null, timer: 0, gen: 0, jam: null, show: null, book: 1, n: 0, pc: 0, bpm: 60, part: null, id: '', hand: '', group: null, tab: '', metro: true, piano: true, mic: false, run: null, lit: {}, done: null };
const sgEl = id => document.getElementById(id), sgSong = () => SG_BOOKS[SONGS.book].songs[SONGS.n];
// the Jazz Standards swing: the piano's eighth notes and the drums (swing.js)
const sgSwings = () => SG_BOOKS[SONGS.book].tab === 'Jazz Standards', sgHow = (S, B) => S.how || (B.tab === 'Jazz Standards' ? 'Swing' : '');
const sgEsc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sgPretty = nm => nm.replace('b', '♭').replace('#', '♯');
const sgHouse = S => S.br && SONGS.scale != null ? SONGS.scale : HOUSES.findIndex(h => h.name === (S.minor ? 'Aeolian (natural minor)' : 'Ionian (Major)'));
const sgNames = S => keyNames(sgHouse(S), SONGS.pc);
// Bryant (Dec 28): the books are called Milestones now, Milestone 1A to Milestone 6E
const sgTab = B => B.tab || (B.sec ? B.id : ''), sgSec = B => (B.tab ? B.tab + ', ' : '') + (B.sec || 'Milestone ' + B.id), sgTabs = () => [...new Set(SG_BOOKS.filter(B => !B.hidden).map(sgTab))];
// Learn's cards: a rhythm pattern (bonus-rhythms.js) is learned bar by bar and then whole
const sgGroups = () => sgSong().br ? ['pieces', 'performance'] : SG_GROUPS, sgWord = () => sgSong().br ? 'pattern' : 'song';
// How long a letter lasts, in beats. e2 is one of the notes of a group, like five in the time of four: a length, then the group.
const SG_LEN = { '': 1, h: 2, d: 3, w: 4, o: 6, q: 1.5, t: .75, e: .5, s: .25, u: .375, i: .125, j: .0625, a: .1875, m: 3.5, n: 1.75, z: .875, x: 1 / 3, y: 2 / 3, k: 1 / 6, l: 1 / 12, g: 4 / 3 };
const SG_THREE = { x: 'e', y: '', k: 's', l: 'i', g: 'h' }, SG_DOTS = { d: 1, o: 1, q: 1, t: 1, u: 1, a: 1, m: 2, n: 2, z: 2 };
const sgLen = k => { if (k[0] !== ':') return { d: SG_LEN[k], v: SG_THREE[k] != null ? SG_THREE[k] : k, tu: SG_THREE[k] != null ? 3 : 0, per: SG_THREE[k] != null ? 2 : 0 }; const x = /^:(\w)(\d+)\/(\d+)$/.exec(k), v = x[1] === 'Q' ? '' : x[1]; return { d: SG_LEN[v] * x[3] / x[2], v, tu: Number(x[2]), per: Number(x[3]) }; };
const sgHandsOf = S => ['rh', 'lh'].filter(h => S[h]);
// Every note and rest of a song in the key on screen: hand, bar, beat t (0 is the first full bar's downbeat), length, key, finger,
// word. ev holds what is played, each note once; dr holds what is drawn: a chord on one stem, a tied note in its pieces.
// beat is the length of one click: a quarter note, or a dotted quarter in 6/8 and 9/8.
// The composers' own pieces need more. In a bar, & splits a hand into voices, the higher one first. [D_E]F puts small quick notes
// before F. ~t is a trill, ~m a mordent, ~p an upper mordent, ~u a turn and ~a a rolled chord. = after a note of a chord ties that note
// alone, and _ is a rest that isn't drawn. k is the composer's key and o the way there from C; lc and rc say where a hand changes clef,
// and ped where the pedal goes down (12) and up (15*), all in beats from the first full bar.
const SG_NOTE = "[A-G][b#]?[,']*", SG_TOK = new RegExp("^(?:\\[([^\\]]+)\\])?(r|_|" + SG_NOTE + "=?(?:\\+" + SG_NOTE + "=?)*)(:\\w\\d+/\\d+|=\\d+/\\d+|[hdwoqtesuijamnzxyklg]?)(-?)(?:~([a-z]))?$");
const sgTimes = t => (t || '').split(' ').filter(Boolean).map(x => ({ t: parseFloat(x), v: x.replace(/^-?[\d.]+/, '') }));
// thirds and fifths of a beat add up a hair off: notes that belong together get the very same time
const sgSnap = t => { const q = Math.round(t * 6720) / 6720; return Math.abs(q - t) < 1e-6 ? q : t; };
function sgMusic(S, pc){
  const beat = S.bt || (S.sig ? 1.5 : 1), m = S.sig ? parseInt(S.sig, 10) * 4 / S.sig.split('/')[1] : S.m || 4, pick = S.pick || 0, was = SONGS.pc; SONGS.pc = pc; const nm = sgNames(S); SONGS.pc = was;
  const ev = [], rests = [], dr = [], small = [], used = {}; let bars = 0;
  const barsAt = S.meters ? brBars(S.meters) : null;
  const pitch = (w, hand) => { const y = /^([A-G])([b#]?)([,']*)$/.exec(w); return { n: (hand === 'rh' ? 60 : 48) + LETTER_PC[LETTERS.indexOf(y[1])] + (y[2] === '#' ? 1 : y[2] ? -1 : 0) + 12 * ((y[3].match(/'/g) || []).length - (y[3].match(/,/g) || []).length), nm: y[1] + y[2], letter: y[1] }; };
  sgHandsOf(S).forEach(hand => {
    const fs = (hand === 'rh' ? S.rf : S.lf) || '', f = S.k != null || !fs.includes(' ') ? [...fs].map(x => x > '5' ? 'abcde'.indexOf(x) + 1 + '.' : x) : fs.split(' ').filter(Boolean); let i = 0, held = [];
    S[hand].split('|').forEach((bar, b) => {
      const t0 = barsAt ? barsAt.at[b] : b === 0 && pick ? -pick : (b - (pick ? 1 : 0)) * m, V = bar.split('&'), here = []; bars = Math.max(bars, b + 1); held = held.filter(h => h.at > t0 - 1e-4);
      V.forEach((voice, vo) => { let t = t0; const many = V.length > 1 ? V.length : 0;
      voice.trim().split(/\s+/).forEach(k => {
        if (k === 'R') { rests.push({ hand, bar: b, t, d: m, full: true, vo, many }); return; }
        const x = SG_TOK.exec(k), l = x[3][0] === '=' ? { d: x[3].slice(1).split('/').reduce((p, q) => p / q), v: '' } : sgLen(x[3]), d = l.d;
        if (x[2] === '_') { t += d; if (S.k != null) t = sgSnap(t); return; }
        if (x[2] === 'r') rests.push({ hand, bar: b, t, d, vd: SG_LEN[l.v], dots: SG_DOTS[l.v] || 0, vo, many });
        else {
          const c = { hand, bar: b, t, d, v: l.v, vd: SG_LEN[l.v], dots: SG_DOTS[l.v] || 0, tu: l.tu, per: l.per, notes: [], vo, many }, tie = [];
          if (x[1]) { c.gr = x[1].split('_').map(g => g.split('+').map(w => { const e = pitch(w, hand); small.push(e); return e; })); c.slash = c.gr.length === 1; }
          x[2].split('+').forEach(w => {
            const one = w.slice(-1) === '=', p = pitch(one ? w.slice(0, -1) : w, hand), h = held.find(q => q.e.n === p.n && Math.abs(q.at - t) < 1e-4 && !q.note.to), twin = here.find(e => e.n === p.n && Math.abs(e.t - t) < 1e-4), n = { c }; let e;
            if (h) { e = h.e; e.d = Math.max(e.d, t + d - e.t); n.from = h.note; h.note.to = n; }
            else if (twin) { e = twin; e.d = Math.max(e.d, d); n.same = true; }
            else { e = { hand, bar: b, t, d, n: p.n, nm: p.nm, f: parseInt(f[i], 10) || (hand === 'rh' ? SG_RF : SG_LF)[p.letter], hush: !!f[i] && f[i].slice(-1) === '.' }; ev.push(e); here.push(e); i++; }
            n.e = e; c.notes.push(n); if (one || x[4]) tie.push({ e, note: n, at: t + d });
          });
          held.push(...tie); if (x[5]) { c.orn = x[5]; if (x[5] === 'a') c.notes.forEach((n, j) => { n.e.roll = j; }); else c.notes[c.notes.length - 1].e.orn = x[5]; } if (c.gr) c.notes[0].e.gr = c.gr;
          c.from = c.notes.every(n => n.from) ? c.notes[0].from.c : null; dr.push(c);
        }
        t += d; if (S.k != null) t = sgSnap(t);
      }); });
    });
    used[hand] = i;
  });
  // up to the key, or down to it when that keeps the notes nearer the staff; a composer's piece stays close to where it was written
  const ns = h => ev.filter(e => e.hand === h).map(e => e.n), R = ns('rh'), L = ns('lh'), far = k => (R.length ? Math.max(0, Math.max(...R) + k - 82) + Math.max(0, 55 - Math.min(...R) - k) : 0) + (L.length ? Math.max(0, Math.max(...L) + k - 64) + Math.max(0, 36 - Math.min(...L) - k) : 0);
  let shift = pc > 7 ? pc - 12 : pc; const other = pc > 7 ? pc : pc - 12; if (S.k != null) { shift = S.o + ((pc - S.k + 18) % 12) - 6; const all = ns('rh').concat(ns('lh')); if (Math.min(...all) + shift < 21) shift += 12; else if (Math.max(...all) + shift > 108) shift -= 12; } else if (pc && far(other) < far(shift)) shift = other;
  if (S.br) brMap(ev, sgHouse(S), pc); else ev.concat(small).forEach(e => { e.n += shift; const s = pc || S.minor ? nm[e.n % 12] : e.nm; e.nm = s; e.dia = (Math.floor(e.n / 12) - 1) * 7 + 'CDEFGAB'.indexOf(s[0]); e.acc = s[1] === 'b' ? -1 : s[1] === '#' ? 1 : 0; });
  // the other keys that a small note or an ornament may touch: they sound, and they never count against you
  const scale = (S.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(x => (x + pc) % 12), next = (n, up) => { do n += up; while (!scale.includes(((n % 12) + 12) % 12)); return n; };
  ev.forEach(e => { if (e.orn || e.gr) { e.up = next(e.n, 1); e.dn = next(e.n, -1); e.x = new Set((e.gr || []).flat().map(g => g.n).concat(e.orn ? [e.n, e.up, e.up - 1, e.dn, e.dn + 1] : [])); } });
  ev.sort((a, b) => a.t - b.t || (a.hand === b.hand ? a.n - b.n : a.hand === 'rh' ? -1 : 1)); ev.forEach((e, i) => { e.i = i; });
  // the words go with the melody: the right hand, or whichever hand has it when the hands take turns
  if (S.w) { const w = S.w.split(' '); let i = 0, at = null; ev.forEach(e => { if (S.by === 'both' && e.hand === 'lh') return; if (at !== null && Math.abs(at - e.t) < 1e-6) return; at = e.t; e.w = w[i++] || ''; }); }
  const beatOf = b => barsAt ? barsAt.at[b] : pick ? (b ? (b - 1) * m : -pick) : b * m, barEnd = b => barsAt ? barsAt.at[b + 1] : beatOf(b) + m, ped = [];
  sgTimes(S.ped).forEach(p => { const g = ped[ped.length - 1]; if (g && g.to == null) { g.to = p.t; g.up = p.v === '*'; } if (p.v !== '*') ped.push({ t: p.t, to: null }); });
  const end = S.k != null ? Math.max(...ev.map(e => e.t + e.d), beatOf(bars - 1) + (pick ? m - pick : m)) : barsAt ? barsAt.at[bars] : beatOf(bars - 1) + (pick ? m - pick : m); ped.forEach(g => { if (g.to == null) { g.to = end; g.up = true; } });
  ev.forEach(e => { const z = e.t + e.d, g = ped.find(g => z > g.t - 1e-6 && z < g.to - 1e-6 && e.t < g.to); e.ring = g ? g.to - e.t : e.d; });
  const clef = { rh: sgTimes(S.rc), lh: sgTimes(S.lc) }, bass = (h, t) => { let v = h === 'rh' ? 't' : 'b'; clef[h].forEach(c => { if (c.t < t + 1e-4) v = c.v; }); return v === 'b'; };
  // the key's own sharps or flats, at the start of every line of a composer's piece (none in the two keys that would need a C flat or an E sharp)
  let sig = 0; if (S.k != null) { const T = nm[pc]; sig = (S.minor ? { A: 0, E: 1, B: 2, 'F#': 3, 'C#': 4, 'G#': 5, D: -1, G: -2, C: -3, F: -4, Bb: -5 } : { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, F: -1, Bb: -2, Eb: -3, Ab: -4, Db: -5 })[T] || 0; }
  return { ev, rests, dr, bars, m, beat, pick, beatOf, barEnd, barsAt, meters: S.meters, end, hands: sgHandsOf(S), ped, clef, bass, sig, used };
}
// ----- stars, kept on the device and sent along with the other stars -----
const sgWho = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me';
// a piece keeps its stars when it moves to another level: key is its name for good
const sgId = (b, n) => { const B = SG_BOOKS[b], S = B && (B.songs || [])[n]; return S ? S.key || (B.was || B.id) + '-' + (n + 1) : ''; };
// a pattern's stars are kept for each scale type it is played in
const sgKey = (b, n) => 'tp:' + sgWho() + ':song:' + sgId(b, n) + (SG_BOOKS[b].br && SONGS.scale != null && HOUSES[SONGS.scale].name !== 'Ionian (Major)' ? '~' + HOUSES[SONGS.scale].name : '');
function sgGet(b = SONGS.book, n = SONGS.n){ let d = null; try { d = JSON.parse(localStorage.getItem(sgKey(b, n))); } catch (e) {} d = d && typeof d === 'object' ? d : {}; d.s = d.s || {}; return d; }
function sgPut(d){ if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return; try { localStorage.setItem(sgKey(SONGS.book, SONGS.n), JSON.stringify(d)); } catch (e) {} }
const sgStep = (hand, id) => hand + (id ? '@' + id : '');
const sgStars = (d, pc) => SG_T.filter(t => (d.s[pc + ':all:' + t] || 0) >= SG_PASS).length;
// a song from Book 1A counts the steps done in its own lesson: how many, out of how many
const sgFs = S => { const ix = S.fs - 1, d = fsGet(), hs = fsHands(ix); let n = 0; hs.forEach(h => FS_STEPS.forEach(st => { if (fsDone(d, ix, 'song', h, st)) n++; })); return [n, hs.length * 3]; };
const sgBest = (b, n) => { const F = SG_BOOKS[b].songs[n]; if (F.fs) { const [k, tot] = sgFs(F); return k === tot ? 3 : k * 2 >= tot ? 2 : k ? 1 : 0; } const d = sgGet(b, n); let k = 0; for (let pc = 0; pc < 12; pc++) k = Math.max(k, sgStars(d, pc)); return k; };
// how many songs have a star, for the stars on Home
window.sgHome = () => { let n = 0; const shown = SG_BOOKS.filter(B => !B.hidden); shown.forEach((B, b) => (B.songs || []).forEach((S, i) => { if (sgBest(SG_BOOKS.indexOf(B), i)) n++; })); return homeGems(n, shown.reduce((a, B) => a + (B.songs || []).length, 0)); };
// Learn's steps. Pieces: each hand alone when the hands play together, else a line at a time. Pairs: half the song. Performance: all of it.
function sgRows(g){
  const S = sgSong(), M = sgMusic(S, 0), both = S.by === 'both', full = M.pick ? 1 : 0, N = M.bars, bars = (a, b) => 'Bars ' + (Math.max(a, full) - full + 1) + ' to ' + (b - full + 1);
  if (g === 'performance') return [{ hand: 'all', id: '', name: 'The whole ' + sgWord() }];
  if (S.br) return Array.from({ length: N }, (_, b) => ({ hand: 'all', id: 'c' + b, part: [b, b], name: 'Bar ' + (b + 1) }));
  const cut = k => { const out = []; let a = 0; while (a < N) { let b = Math.min(N - 1, (a === 0 ? full - 1 : a - 1) + k); if (N - 1 - b < Math.min(2, k / 2)) b = N - 1; out.push([a, b]); a = b + 1; } return out; };
  if (g === 'pieces' && both) { const hands = [{ hand: 'rh', id: '', name: 'Right hand' }, { hand: 'lh', id: '', name: 'Left hand' }]; if (S.k == null || N < 24) return hands; const n = N > 96 ? 16 : 8; return hands.concat(cut(n).map((p, i) => ({ hand: 'all', id: 's' + i, part: p, name: bars(p[0], p[1]) }))); } // a long piece also comes in sections
  const cuts = cut(g === 'pieces' ? 2 : Math.ceil((N - full) / 2));
  return cuts.map((p, i) => ({ hand: 'all', id: (g === 'pieces' ? 'c' : 'h') + i, part: p, name: g === 'pairs' && cuts.length === 2 ? (i ? 'Second half' : 'First half') : bars(p[0], p[1]) }));
}
function sgNext(d, groups){ for (const g of groups || sgGroups()) for (const r of sgRows(g)) for (const t of SG_T) if ((d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0) < SG_PASS) return { g, r, t }; return null; }
const sgRowPct = (d, g) => { let n = 0, a = 0; sgRows(g).forEach(r => SG_T.forEach(t => { a++; if ((d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0) >= SG_PASS) n++; })); return Math.round(100 * n / a); };
// ----- the front page: the books on their path -----
const SG_TUTOR = 'Oh How I Love Jesus'; // Bryant (Dec 25): "the tutorial that we did for Oh How I Love Jesus, that's for gospel repertoire"
const SG_TUTOR_ON = true; // the three videos are on the private lesson list since Dec 25 (Bryant: "Add the three videos")
if (SG_TUTOR_ON) [['Part 1', '5:23'], ['Part 2', '5:52'], ['Part 3', '12:39']].forEach(([t, d], i) => { const id = 'oh-how-i-love-jesus-' + (i + 1); SC_VIDEOS.push({ id, set: SG_TUTOR, t, d, f: id, hub: 1, back: 'The Path of Songs', next: i < 2 ? 'oh-how-i-love-jesus-' + (i + 2) : undefined }); });
// a book is finished when every song in it has a star (in Book 1A: when every step of every song is done)
const sgOver = (b, n) => sgBest(b, n) >= (SG_BOOKS[b].fs ? 3 : 1);
const sgCount = b => SG_BOOKS[b].songs.filter((S, n) => sgOver(b, n)).length;
const sgWhole = b => sgCount(b) === SG_BOOKS[b].songs.length;
const sgLv = B => B.lv || B.id[0], sgShort = B => B.tab ? B.sec.replace(/^Milestone /, B.tab.replace(' Standards', '') + ' ') : B.sec || B.id;
// Bryant (Dec 25): "a shelf of stars, and then for every book that they complete, they'll see like a big star ... a trophy shelf, but
// something different". A case with the night sky in it: finished books shine from the left, then come the places still to light.
function sgCase(){
  const all = SG_BOOKS.map((B, b) => b).filter(b => SG_BOOKS[b].songs && !SG_BOOKS[b].hidden), lit = all.filter(sgWhole), wide = sgWide(sgEl('sgLand')), room = Math.max(4, Math.min(9, Math.floor((wide - 24) / (wide < 520 ? 76 : 106))));
  const next = all.filter(b => !sgWhole(b) && sgTab(SG_BOOKS[b]) === SONGS.tab).slice(0, Math.max(1, room - lit.length));
  const star = (b, on) => { const B = SG_BOOKS[b], n = sgCount(b), N = B.songs.length; return '<li' + (on ? ' class="on"' : n ? ' class="go"' : '') + '><button type="button" data-sgshow="' + b + '" aria-label="' + sgSec(B) + (on ? ', finished' : ', ' + n + ' of ' + N + ' songs done') + '">' + KP_STAR.replace('<svg', '<svg aria-hidden="true"') + '<b>' + sgShort(B) + '</b></button></li>'; };
  return '<section class="sg-case" aria-label="Star case"><div class="sg-case-top"><h3>Star Case</h3><span>' + (lit.length ? lit.length + (lit.length === 1 ? ' milestone finished' : ' milestones finished') : 'Finish a milestone, light a star') + '</span></div><ul>' + lit.map(b => star(b, true)).join('') + next.map(b => star(b, false)).join('') + '</ul></section>';
}
function sgLandRender(){
  const box = sgEl('sgLand'); if (!box) return; if (!sgTabs().includes(SONGS.tab)) SONGS.tab = '';
  const card = (B, b) => lvCard(B.tab ? B.sec : sgSec(B), B.songs.length + (B.fs ? ' songs · ' : B.tab === 'Classical' ? ' pieces · ' : ' songs · ') + B.what, B.c, B.songs.map((S, i) => { const n = sgBest(b, i); if (S.fs) { const [k, tot] = sgFs(S); return lvRow('data-sgsong="' + b + ':' + i + '"', i, S.t, S.t, '', [0, .34, .67, 1][n], { label: 'Song ' + (i + 1) + ', ' + sgEsc(S.t) + ', ' + k + ' of ' + tot + ' steps done' }); } return lvRow('data-sgsong="' + b + ':' + i + '"', i, S.t, S.t, '', [0, .34, .67, 1][n], { label: 'Song ' + (i + 1) + ', ' + sgEsc(S.t) + ', ' + SG_BY[S.by].toLowerCase() + ', ' + n + (n === 1 ? ' star' : ' stars') }); }), { kick: B.tab || (B.sec ? 'Songs' : 'Folk songs'), start: true, dots: B.songs.map((S, i) => sgOver(b, i)), extra: B.fs ? FS_VIDEOS.map(v => '<button type="button" class="sg-watch" data-fsvid="' + v.id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><span>Watch Engine Engine Number 9 <b>' + v.d + '</b></span></button>').join('') : '' });
  // one book at a time, so the page stays short however many books there are: pick a level, then a book, and its songs open under it
  const mine = SG_BOOKS.map((B, b) => b).filter(b => SG_BOOKS[b].songs && sgTab(SG_BOOKS[b]) === SONGS.tab), first = l => l.find(b => !sgWhole(b)) ?? l[0];
  if (!mine.includes(SONGS.show)) SONGS.show = first(mine); const on = SG_BOOKS[SONGS.show], lvs = [...new Set(mine.map(b => sgLv(SG_BOOKS[b])))], row = mine.filter(b => sgLv(SG_BOOKS[b]) === sgLv(on));
  const pick = lvs.length > 1 ? '<div class="sg-lvs" role="group" aria-label="Level"><span>Level</span>' + lvs.map(l => '<button type="button" data-sgshow="' + first(mine.filter(b => sgLv(SG_BOOKS[b]) === l)) + '" aria-pressed="' + (l === sgLv(on)) + '" aria-label="Level ' + l + '">' + l + '</button>').join('') + '</div>' : '';
  const tiles = mine.length > 1 ? '<div class="sg-row" role="group" aria-label="' + (SONGS.tab ? SONGS.tab + ' milestones' : 'Milestones') + '" style="--n:' + Math.max(5, row.length) + '">' + row.map(b => { const B = SG_BOOKS[b], n = sgCount(b), N = B.songs.length; return '<button type="button" data-sgshow="' + b + '" style="--c:' + B.c + ';--p:' + Math.round(100 * n / N) + '%" aria-pressed="' + (b === SONGS.show) + '" aria-label="' + sgSec(B) + ', ' + n + ' of ' + N + ' songs done"><b>' + (B.tab ? B.id.slice(1) : B.id) + '</b><i>' + (n === N ? LV_STAR : '<u></u>') + '</i></button>'; }).join('') + '</div>' : '';
  const tut = !SG_TUTOR_ON || SONGS.tab !== 'Gospel' ? '' : lvCard(SG_TUTOR, 'Watch, then play it', '#b06ad6', SC_VIDEOS.filter(v => v.set === SG_TUTOR).map((v, i) => lvRow('data-fsvid="' + v.id + '"', i, v.t, v.t + ' <b>' + v.d + '</b>', '', 0, { plain: true, label: SG_TUTOR + ', ' + v.t.toLowerCase() + ', ' + v.d })), { kick: 'Video lessons' });
  box.innerHTML = sgCase() + '<div class="sg-tabs" role="tablist" aria-label="Milestones and sections">' + sgTabs().map(t => '<button type="button" role="tab" data-sgtab="' + t + '" aria-selected="' + (t === SONGS.tab) + '"' + (t === SONGS.tab ? ' class="on"' : '') + '>' + (t || 'Milestones') + '</button>').join('') + '</div>' + pick + tiles + tut + card(on, SONGS.show);
}
// the place kept for a reload holds the piece by name, so it opens the same one after pieces move
SONGS.placeId = () => sgId(SONGS.book, SONGS.n);
SONGS.placeBack = (o, id) => {
  o = Object.assign({}, o); if (!id) id = ['1A', '1B', '1C', '1D', '1E', '2A', '2B', '2C', '2D', '2E', 'Gospel', 'Classical', 'Christmas'][o.book] + '-' + (o.n + 1);
  let at = null; SG_BOOKS.forEach((B, b) => (B.songs || []).forEach((S, n) => { if (sgId(b, n) === id) at = [b, n]; }));
  o.book = at && !SG_BOOKS[at[0]].fs ? at[0] : 1; o.n = at ? at[1] : 0; Object.assign(SONGS, o); if (at) SONGS.show = at[0];
};
// a composer's piece opens in the key it was written in; the key you were in comes back with the next song that has no key of its own
function sgKeyFor(S){ if (S.k != null) { if (SONGS.mine == null) SONGS.mine = SONGS.pc; SONGS.pc = S.k; } else if (SONGS.mine != null) { SONGS.pc = SONGS.mine; SONGS.mine = null; } }
function sgOpen(b, n){ if (!SG_BOOKS[b] || !(SG_BOOKS[b].songs || [])[n]) return; sgStop(); if (SONGS.songPc != null) { SONGS.pc = SONGS.songPc; SONGS.songPc = null; } SONGS.show = b; SONGS.tab = sgTab(SG_BOOKS[b]); if (SG_BOOKS[b].songs[n].fs) { fsOpen('song', SG_BOOKS[b].songs[n].fs - 1); return; } sgPiano(false); sgKeyFor(SG_BOOKS[b].songs[n]); Object.assign(SONGS, { book: b, n, tab: sgTab(SG_BOOKS[b]), part: null, id: '', hand: '', group: null, done: null, lit: {} }); go('songplay'); }
// ----- the song page -----
function sgEnter(){
  const play = location.hash === '#songplay', view = sgEl('libSongs');
  sgEl('sgLand').hidden = play; sgEl('sgPlayer').hidden = !play;
  const br = play && !!sgSong().br, back = br ? SONGS.brBack || '#practice' : '#songs';
  navDeep(view, play, back, br ? (back === '#practice' ? 'The scale' : 'The Path of Scales') : 'The Path of Songs'); sgEl('sgNav').textContent = br ? 'Bonus Rhythms' : 'The Path of Songs';
  view.classList.toggle('br-page', br);
  if (play) { try { pianoLoad(); } catch (e) {} if (DRUM.on) try { sgSwings() ? swingLoad() : drumLoad(); } catch (e) {} sgRender(); } else { sgStop(); sgSheet(''); sgLandRender(); }
}
function sgRender(){
  const S = sgSong(), B = SG_BOOKS[SONGS.book], nm = sgNames(S)[SONGS.pc], d = sgGet(), n = sgStars(d, SONGS.pc), last = B.songs.length - 1;
  const ban = sgEl('sgBanner'); ban.style.setProperty('--g1', mixHex(B.c, '#1b1f4b', .28)); ban.style.setProperty('--g2', mixHex(B.c, '#ffffff', .12));
  ban.innerHTML = '<span class="lkick">' + sgSec(B) + (S.br ? '' : ' · Song\u00a0' + (SONGS.n + 1)) + '</span><span class="lname">' + sgEsc(S.t) + '</span><span class="sg-won" role="img" aria-label="' + n + ' of 3 stars in this key">' + stopStars(n) + '</span><span class="lfam">' + (S.br ? sgPretty(nm) + ' ' + libParts(HOUSES[sgHouse(S)].name).t + ' · ' + brSig(S) : S.from + (sgHow(S, B) ? ' · ' + sgHow(S, B) : '')) + ' · ' + SG_BY[S.by] + '</span>' +
    '<button type="button" class="sg-turn l" data-sgturn="-1" aria-label="' + (S.br ? 'Pattern' : 'Song') + ' before"' + (SONGS.n ? '' : ' disabled') + '>&lsaquo;</button><button type="button" class="sg-turn r" data-sgturn="1" aria-label="Next ' + sgWord() + '"' + (SONGS.n < last ? '' : ' disabled') + '>&rsaquo;</button>';
  sgEl('sgKey').textContent = sgPretty(nm) + (S.minor ? 'm' : ''); sgEl('sgBpm').textContent = SONGS.bpm;
  const pct = Math.round(sgGroups().reduce((a, g) => a + sgRowPct(d, g), 0) / sgGroups().length); sgEl('sgPct').textContent = pct; sgEl('sgRing').setAttribute('stroke-dasharray', pct * .9425 + ' 100');
  const row = SONGS.part || (SONGS.hand && SONGS.hand !== 'all') ? sgNow() : null;
  if (window.lvText) lvText(sgEl('sgLv'), sgSec(B) + ', ' + sgWord() + ' ' + (SONGS.n + 1), row ? row.name : S.t); if (window.lvMarks) lvMarks(sgEl('sgLv'), B.songs.map((_, i) => sgOver(SONGS.book, i)), SONGS.n, sgWord() + 's'); if (window.barModes) barModes();
  sgEl('sgStepNow').innerHTML = row ? '<b>' + row.name + '</b><button type="button" class="id-plain" data-sgwhole="1">Whole ' + sgWord() + '</button>' : ''; sgEl('sgStepNow').hidden = !row;
  sgStaff(); sgKb();
  if (window.brPanel) brPanel();
  const house = sgHouse(S);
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
// on = how wide a sheet of paper to set it for (songpdf.js): the drawing is handed back and the page is left alone
function sgStaff(on){
  const host = sgEl('sgStaff'), S = sgSong(), box = on || Math.max(200, sgWide(host) - 20), big = !on && window.OPAF && OPAF.on, key = [SONGS.book, SONGS.n, SONGS.pc, box, SONGS.hand, SONGS.part, big ? 1 : 0].join(), fresh = !SONGS.lay || SONGS.lay.key !== key, lay = fresh ? SONGS.lay = { key, M: sgMusic(S, SONGS.pc), parts: [] } : SONGS.lay, M = lay.M;
  const wide = box > 640, sp = 10, ink = '#1b1f4b', wf = wide ? 12.5 : 11.5, w = 11.8, own = S.k != null, sigN = Math.abs(M.sig);
  const F = 'font-family="OPA Music" font-size="' + 4 * sp + '"', Fs = 'font-family="OPA Music" font-size="26"', clef = 46 + (sigN ? sigN * 9 + 3 : 0), first = M.pick ? 1 : 0, T = 'font-family="Montserrat,system-ui,sans-serif"', B = SG_BOOKS[SONGS.book], near = (a, b) => Math.abs(a - b) < 1e-6, starter = B.was === '1A';
  const two = M.hands.length > 1, words = !!S.w, wordW = e => (e.w || '').length * wf * .56, stepOf = (e, h, t) => e.dia - (M.bass(h, t) ? 18 : 30), Y = st => -st * sp / 2;
  if (fresh) {
    M.dr.forEach(c => { c.st = c.notes.map(n => stepOf(n.e, c.hand, c.t)); c.lo = Math.min(...c.st); c.hi = Math.max(...c.st); });
    // a sign goes in front of a note that changes from the last one like it in the bar; the first book shows it every time
    const SG = {}; for (let i = 0; i < sigN; i++) SG['CDEFGAB'.indexOf((M.sig > 0 ? 'FCGDAEB' : 'BEADGCF')[i])] = Math.sign(M.sig);
    { const h = {}; let hb = ''; M.dr.slice().sort((a, b) => a.hand === b.hand ? a.bar - b.bar || a.t - b.t : a.hand === 'rh' ? -1 : 1).forEach(c => { const q = c.hand + c.bar; if (q !== hb) { hb = q; for (const x in h) delete h[x]; } const mark = e => { const was = h[e.dia] != null ? h[e.dia] : SG[e.dia % 7] || 0; h[e.dia] = e.acc; return e.acc !== was || (starter && !!(e.acc || was)); };
      (c.gr || []).flat().forEach(g => { g.sign = mark(g); }); c.notes.forEach(n => { n.sign = !n.from && mark(n.e) && !n.same; if (n.from) h[n.e.dia] = n.e.acc; }); }); }
    // stems, and the notes that share a beam: the ones inside one beat with nothing between them. With two voices, the higher one's stems go up
    const beams = lay.beams = [], voices = {}; M.dr.forEach(c => (voices[c.hand + c.vo] = voices[c.hand + c.vo] || []).push(c));
    const cellB = S.bt ? 1 : M.beat; Object.values(voices).forEach(D => { let g = null; D.forEach((c, i) => { const p = D[i - 1], cell = M.barsAt ? M.barsAt.groups.filter(x => x < c.t + 1e-6).length : Math.floor(c.t / cellB + 1e-6); if (c.vd < .99) { if (g && g.cell === cell && g.bar === c.bar && p && near(p.t + p.d, c.t)) g.c.push(c); else { g = { cell, bar: c.bar, c: [c] }; beams.push(g); } } else g = null; }); });
    M.dr.forEach(c => { c.up = c.many ? c.vo === 0 : c.lo + c.hi < 8; c.over = c.many ? c.vo === 0 : c.hand === 'rh'; });
    beams.forEach(g => { const a = g.c.reduce((n, c) => n + c.lo + c.hi, 0) / g.c.length; g.up = g.c[0].many ? g.c[0].vo === 0 : a < 8; g.c.forEach(c => { c.up = g.up; if (g.c.length > 1) c.beam = g; }); });
    M.dr.forEach(c => { c.push = !c.up && c.st.some((q, j) => c.st[j + 1] - q === 1) ? w - 1 : 0; });
    // two voices on neighbouring notes stand side by side
    M.dr.forEach(c => { c.dx = 0; if (c.many && c.vo) { const o = M.dr.find(q => q.hand === c.hand && q.bar === c.bar && q.vo === c.vo - 1 && near(q.t, c.t)); if (o && c.st.some((a, i) => o.st.some((b, j) => Math.abs(a - b) === 1 || a === b && ((c.vd < 2) !== (o.vd < 2) || !c.notes[i].same || c.dots !== o.dots))) || o && o.vo && !(c.lo - o.hi > 0 || o.lo - c.hi > 6)) c.dx = (o.dx || 0) + w + (o.dots ? 6 : 1); } });
    // where things stand inside each bar: a column for every beat something starts on, wide enough for its notes, signs and words
    const column = (b, t0, t1) => {
      const In = q => q.bar === b && q.t > t0 - 1e-4 && q.t < t1 - 1e-4, D = M.dr.filter(In), all = D.concat(M.rests.filter(r => In(r) && !r.full)), ts = [...new Set(all.map(c => Math.round(c.t * 1e4) / 1e4))].sort((x, y) => x - y); let x = b < first ? 12 : 16; const at = [], cl = [], sigAt = !!M.meters && b > 0 && M.meters[b] !== M.meters[b - 1] && Math.abs(t0 - M.beatOf(b)) < 1e-3; if (sigAt) x += 20;
      ts.forEach((t, i) => { const here = D.filter(c => Math.abs(c.t - t) < 1e-3), signs = Math.max(0, ...here.map(c => { const n = c.notes.filter(q => q.sign).length; return (own && n > 2 ? 26 : n > 1 ? 18 : n ? 9 : 0) + (c.dx ? Math.max(0, (n ? 9 : 0) - c.dx) : 0) + c.push + (c.orn === 'a' ? 9 : 0) + (c.gr ? c.gr.reduce((p, g) => p + 9 + (g.some(q => q.sign) ? 7 : 0), 3) : 0); }));
        const ch = M.hands.some(h => M.clef[h].some(q => Math.abs(q.t - t) < 1e-3 && q.t > t0 + 1e-3)); if (ch) x += 17; x += signs; at.push([t, x]);
        const gap = (i + 1 < ts.length ? ts[i + 1] : Math.max(t1, t)) - t; let g = (own && gap < .2 ? 14.5 : SG_WIDE(gap)) + (here.some(c => c.vd < .99 && c.up && !c.beam) ? 5 : 0) + Math.max(0, ...here.map(c => c.dx)); if (own && here.some(c => c.up && c.st.some((q, j) => c.st[j + 1] - q === 1))) g = Math.max(g, 26); const me = here.flatMap(c => c.notes).find(n => n.e.w && !c0(n, t)), nx = i + 1 < ts.length && D.filter(c => Math.abs(c.t - ts[i + 1]) < 1e-3).flatMap(c => c.notes).find(n => n.e.w); if (me && nx) g = Math.max(g, (wordW(me.e) + wordW(nx.e)) / 2 + 4); x += g; });
      return { b, t0, t1, at, sigAt, need: b < first ? Math.max(46, x + 2) : Math.max(84, x + 5) };
    };
    function c0(n, t){ return Math.abs(n.e.t - t) > 1e-3; }
    let k = wide ? Math.min(1.3, box / 760) : box < 300 ? .8 : .86; if (big) k = wide ? Math.max(k, Math.min(1.7, box / 620, Math.max(1, innerHeight / 480))) : 1.12; /* just the music (focus.js): bigger notes, fewer bars to a line */ const room = k => box / k - clef - 26, whole = Array.from({ length: M.bars }, (_, b) => column(b, M.beatOf(b), b < first ? 0 : Math.max(M.barEnd(b), b === M.bars - 1 ? M.end : 0)));
    // a composer's piece and a rhythm pattern cut a full bar between two beats rather than shrink it
    const cut = own || !!S.br;
    // on a small phone, music with a bar too full for its line is drawn a little smaller
    if (!cut && !wide) { const n = Math.max(...whole.map((c, b) => c.need + (b === first ? 20 : 0) + (first && b === 1 ? whole[0].need : 0))); if (n > room(k)) k = Math.max(.62, Math.min(k, box / (n + clef + 26))); }
    // a bar too full for one line goes on to the next line, cut between two beats
    let cols = whole; const full = cut ? whole.filter(c => c.need > room(k)).length : 0;
    if (full && wide) { const most = Math.max(...whole.map(c => c.need)); k = Math.max(on ? box / 1080 : .95, Math.min(k, box / (most + clef + 26))); }
    if (cut && whole.some(c => c.need > room(k))) cols = whole.flatMap(c => { if (c.need <= room(k)) return [c]; const u = M.beat * (M.beat > 1 ? 1 : M.m % 2 ? 1 : 2), cuts = []; for (const step of [u, M.beat, M.beat / 2, M.beat / 4]) { const units = Math.max(1, Math.round((c.t1 - c.t0) / step)); for (let n = Math.min(units, Math.ceil(c.need / room(k))); n <= units; n++) { const e = Array.from({ length: n + 1 }, (_, i) => c.t0 + Math.round(units * i / n) * step), P = e.slice(1).map((z, i) => column(c.b, e[i], i === n - 1 ? c.t1 : z)); cuts.push(P); if (P.every(p => !p.at.length || p.need <= room(k))) return P.filter(p => p.at.length); } } return cuts.pop().filter(p => p.at.length); });
    cols.forEach((c, i) => { c.open = !i || cols[i - 1].b !== c.b; c.shut = i === cols.length - 1 || cols[i + 1].b !== c.b; });
    // a clef that changes on a bar line stands before the line
    cols.forEach((c, i) => { c.pre = {}; c.post = {}; M.hands.forEach(h => { const q = M.clef[h].find(q => Math.abs(q.t - c.t0) < 1e-3 && q.t > M.beatOf(0) + 1e-3); if (q && i) { cols[i - 1].post[h] = q.v; } }); }); cols.forEach(c => { if (Object.keys(c.post).length) c.need += 17; });
    const lines = [], C = cols.length, W = box / k, rm = W - clef - 26, pickW = first ? cols[0].need : 0, sum = (a, z) => { let n = 0; for (let b = a; b <= z; b++) n += cols[b].need; return n; };
    const fits = (a, z) => sum(a, z) + (a === first ? pickW + (own || wide ? 0 : 20) : 0) <= rm, group = (a, z) => a === z || fits(a, z) ? lines.push([a, z]) : (z = Math.min(z, C - 1), group(a, Math.floor((a + z) / 2)), group(Math.floor((a + z) / 2) + 1, z));
    let per = 4; if (!wide) per = 2; else { let n = 0, bad = 0; for (let b = first; b < C; b += 4) { n++; if (!fits(b, Math.min(C, b + 4) - 1)) bad++; } if (bad > n / 3) per = 2; }
    if (cols !== whole) { let a = first; while (a < C) { let z = a; while (z + 1 < C && z + 1 - a < per && fits(a, z + 1)) z++; lines.push([a, z]); a = z + 1; } }
    else for (let b = first; b < C; b += per) group(b, Math.min(C, b + per) - 1);
    // one bar never stands alone at the end after a line of three or more
    { const q = lines.length - 1; if (q > 0 && lines[q][0] === lines[q][1] && lines[q - 1][1] - lines[q - 1][0] > 1) { lines[q - 1][1]--; lines[q][0]--; } }
    if (first && lines.length) lines[0][0] = 0; if (!lines.length) lines.push([0, 0]);
    M.dr.concat(M.rests).forEach(c => { c.cell = cols.findIndex(q => q.b === c.bar && (c.full ? 1 : c.t > q.t0 - 1e-4 && (c.t < q.t1 - 1e-4 || q.shut))); });
    // how high and how low the stems, beams and fingers reach, so that the lines keep clear of each other (0 is a staff's bottom line)
    const flags = c => c.vd < .1 ? 4 : c.vd < .2 ? 3 : c.vd < .45 ? 2 : 1;
    M.dr.forEach(c => { c.y1 = Y(c.hi); c.y2 = Y(c.lo); if (c.vd < 4) c.end = c.up ? Math.min(c.y1 - 33 - (flags(c) > 2 && c.vd < .99 ? 7 : 0), -2 * sp) : Math.max(c.y2 + 33 + (flags(c) > 2 && c.vd < .99 ? 7 : 0), -2 * sp); });
    beams.forEach(g => { if (g.c.length < 2) return; const f = Math.max(...g.c.map(flags)), len = 28 + (f > 2 ? (f - 2) * 7 : 0); g.y = g.up ? Math.min(-2 * sp, ...g.c.map(c => c.y1 - len)) : Math.max(-2 * sp, ...g.c.map(c => c.y2 + len)); g.c.forEach(c => { c.end = g.y; }); });
    // the notes of a group (three in the time of two, five in the time of four) are counted together, and the count is written once
    lay.tus = []; Object.values(voices).forEach(D => { let g = null; D.forEach(c => { if (!c.tu || c.tu === 3 && (near(c.d, 1 / 3) || near(c.d, 2 / 3))) { g = null; return; } const unit = c.vd * c.per / 1; if (!g || g.tu !== c.tu || g.bar !== c.bar || g.sum > g.all - 1e-4) { g = { tu: c.tu, bar: c.bar, c: [], sum: 0, all: unit }; lay.tus.push(g); } g.c.push(c); g.sum += c.d; c.tg = g; }); }); lay.tus = lay.tus.filter(g => g.c.length > 1);
    let last = {}; M.dr.forEach(c => { const L = lines.findIndex(([a, z]) => c.cell >= a && c.cell <= z), mine = c.notes.filter(n => !n.from && !n.same && !n.e.hush), sig = c.notes.map(n => n.e.n).join(), same = c.notes.length > 1 && last.h === c.hand + c.vo && last.L === L && last.sig === sig; last = { h: c.hand + c.vo, L, sig }; c.line = L; c.fs = !!c.from || same ? [] : mine; c.nof = !c.fs.length;
      const top = Math.min(c.y1 - 5, c.end == null ? 0 : c.end), bot = Math.max(c.y2 + 5, c.end == null ? -99 : c.end), n = c.fs.length, tu = c.tg && c.many && c.up === c.over ? 13 : 0, orn = c.orn && c.orn !== 'a' ? 13 : 0; c.oy = c.over ? Math.min(-4 * sp - 5, top - 5 - tu) : Math.min(-4 * sp - 5, top - 5); c.fy = c.over ? Math.min(-4 * sp - 8, top - 7) - tu - orn : Math.max(17, bot + 13) + tu; if (c.vo > 1 && !c.nof) { const o = M.dr.filter(q => q.hand === c.hand && q.bar === c.bar && q.vo && q.vo < c.vo && !q.nof && near(q.t, c.t)).pop(); if (o) c.fy = Math.max(c.fy, o.fy + o.fs.length * 11); } c.top = c.over ? c.fy - 11 - Math.max(0, n - 1) * 11 : top - orn - (orn ? 6 : 0); c.bot = c.over ? bot : c.fy + (c.nof ? 0 : (n - 1) * 11);
      // room for the small 3 of a triplet
      if (cut && (c.tg || near(c.d, 1 / 3) || near(c.d, 2 / 3) || near(c.d, 1 / 6)) && !c.many) { if (c.hand === 'rh') c.bot += 15; else c.top -= 15; }
      if (c.gr) { const s = c.gr.flat().map(g => stepOf(g, c.hand, c.t)); c.top = Math.min(c.top, Y(Math.max(...s)) - 26); c.bot = Math.max(c.bot, Y(Math.min(...s)) + 6); } });
    const has = h => M.hands.includes(h), wordH = words ? 24 : 0, h1 = has('rh') ? 'rh' : 'lh';
    const size = L => { const D = L == null ? M.dr : M.dr.filter(c => c.line === L), ex = (h, key, f, z) => { const v = D.filter(c => c.hand === h).map(c => c[key]); return v.length ? f(...v) : z; }, pedal = M.ped.length ? 20 : 0;
      const gapT = Math.max(34, 4 + -ex(h1, 'top', Math.min, 0) - 4 * sp), staffGap = two ? Math.max(62, Math.max(0, ex('rh', 'bot', Math.max, 0)) + Math.max(0, -ex('lh', 'top', Math.min, 0) - 4 * sp) + 16) + wordH : 0, tail = (two ? Math.max(34, ex('lh', 'bot', Math.max, 0) + 8) : Math.max(22, ex(h1, 'bot', Math.max, 0) + 6) + wordH) + pedal; return { gapT, staffGap, tail, h: gapT + 4 * sp + (two ? staffGap + 4 * sp : 0) + tail }; };
    const same = own ? null : size(null), sizes = lines.map((_, L) => same ? Object.assign({}, same) : size(L)); let y = 0; sizes.forEach(q => { q.y = y; y += q.h + 12; });
    Object.assign(lay, { cols, lines, sizes, per, W, k, H: y - 4, flags }); lay.ev = lines.map(() => []); M.dr.forEach(c => c.notes.forEach(n => lay.ev[c.line].push(n.e)));
  }
  const { cols, lines, sizes, per, W, beams, flags } = lay, res = SONGS.run || SONGS.done, at = SONGS.run && SONGS.run.now != null ? SONGS.run.now : null, shade = e => { const r = res && res.res[e.i]; return at !== null && near(e.t, at) && sgHand(e) ? '#c2410c' : r === 'ok' ? '#1f8a5b' : r === 'near' ? '#b7791f' : r === 'no' || r === 'miss' ? '#c53030' : ink; }; let out, was = 1;
  const line = (x1, y1, x2, y2, c, t) => '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y1 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + t + '"/>', dot = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="2" fill="' + c + '"/>', glyph = (x, y, c, g, a) => '<text x="' + x + '" y="' + y + '" ' + F + ' fill="' + c + '"' + (a || '') + '>' + g + '</text>', tiny = (x, y, c, g) => '<text x="' + x + '" y="' + y + '" ' + Fs + ' fill="' + c + '">' + g + '</text>';
  const parts = lines.map(([a, z], L) => {
    // a line whose notes haven't changed is kept as it is
    const state = lay.ev[L].map(e => { const c = shade(e); return c === ink ? '' : e.i + c; }).join(''), old = lay.parts[L]; if (old && old.state === state) { was = old.was; return old.svg; }
    out = '';
    const q0 = sizes[L], { gapT, staffGap } = q0, sysH = q0.h, y0 = q0.y, yb = h => y0 + gapT + 4 * sp + (h === 'lh' && two ? staffGap + 4 * sp : 0), x0 = clef + (L ? 0 : 20), pick = a === 0 && first ? cols[0].need : 0, a1 = Math.max(a, first), need = cols.slice(a1, z + 1).reduce((n, c) => n + c.need, 0) + pick; let grow = (W - x0 - 6) / need; if (L && z - a1 + 1 < per && L === lines.length - 1) grow = Math.min(grow, Math.max(was, 1) * 1.15); was = grow;
    const left = {}; { let x = x0; for (let b = a; b <= z; b++) { left[b] = x; x += cols[b].need * grow; } left[z + 1] = x; }
    const barX = b => left[b], barW = b => left[b + 1] - left[b], xEnd = left[z + 1];
    const xAt = (i, t) => { const c = cols[i], post = Object.keys(c.post).length ? 17 : 0; let p = null, n = null; c.at.forEach(q => { if (q[0] < t + 1e-3) p = q; else if (!n) n = q; }); if (!p) p = c.at[0]; const x = Math.abs(p[0] - t) < 1e-3 || !n ? p[1] : p[1] + (n[1] - p[1]) * (t - p[0]) / (n[0] - p[0]), x1 = c.at[0][1]; return barX(i) + x1 + (x - x1) * (barW(i) - x1 - 3 - post) / (c.need - x1 - 3 - post); }, xOf = e => xAt(e.cell, e.t);
    // the part being learned stands out
    if (SONGS.part) { let pa = -1, pz = -1; for (let b = a; b <= z; b++) if (cols[b].b >= SONGS.part[0] && cols[b].b <= SONGS.part[1]) { if (pa < 0) pa = b; pz = b; } if (pa >= 0) out += '<rect x="' + (barX(pa) + 1) + '" y="' + (y0 + 4) + '" width="' + (barX(pz) + barW(pz) - barX(pa) - 2) + '" height="' + (sysH - 4) + '" rx="10" fill="' + B.c + '" opacity=".16"/>'; }
    M.hands.forEach(h => {
      const y = yb(h), on = !SONGS.hand || SONGS.hand === 'all' || SONGS.hand === h, C = M.dr.filter(c => c.hand === h && c.cell >= a && c.cell <= z), low = M.bass(h, cols[a].t0);
      out += '<g' + (on ? '' : ' opacity=".28"') + '>';
      for (let i = 0; i < 5; i++) out += line(4, y - i * sp, xEnd, y - i * sp, ink, 1);
      out += glyph(9, low ? y - 3 * sp : y - sp, ink, low ? '\ue062' : '\ue050');
      for (let i = 0; i < sigN; i++) out += glyph(40 + i * 9, y + Y((M.sig > 0 ? [8, 5, 9, 6, 3] : [4, 7, 3, 6, 2])[i] - (low ? 2 : 0)), ink, M.sig > 0 ? '\ue262' : '\ue260');
      if (!L) { const ts = S.ts ? S.ts.split('/') : S.sig ? S.sig.split('/') : [M.m, 4]; out += '<g font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="' + ink + '"><text x="' + (clef + 6) + '" y="' + (y - 2 * sp - 1) + '">' + ts[0] + '</text><text x="' + (clef + 6) + '" y="' + (y - 1) + '">' + ts[1] + '</text></g>'; }
      for (let b = a; b <= z; b++) { const x = barX(b) + barW(b), end = b === cols.length - 1; if (cols[b].sigAt) { const s = M.meters[cols[b].b].split('/'); out += '<g font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="' + ink + '"><text x="' + (barX(b) + 13) + '" y="' + (y - 2 * sp - 1) + '">' + s[0] + '</text><text x="' + (barX(b) + 13) + '" y="' + (y - 1) + '">' + s[1] + '</text></g>'; } if (cols[b].shut) out += line(end ? x - 5 : x, y - 4 * sp, end ? x - 5 : x, y, ink, 1.1) + (end ? '<rect x="' + (x - 3) + '" y="' + (y - 4 * sp) + '" width="3.4" height="' + 4 * sp + '" fill="' + ink + '"/>' : ''); if (cols[b].post[h]) out += tiny(x - 19, cols[b].post[h] === 'b' ? y - 3 * sp : y - sp, ink, cols[b].post[h] === 'b' ? '\ue062' : '\ue050');
        M.clef[h].forEach(q => { if (q.t > cols[b].t0 + 1e-3 && q.t < cols[b].t1 - 1e-3) { const c = cols[b].at.find(p => p[0] > q.t - 1e-3); if (c) { const D = M.dr.filter(d => d.cell === b && Math.abs(d.t - c[0]) < 1e-3), back = Math.max(0, ...D.map(d => (d.notes.some(n => n.sign) ? 13 : 0) + (d.gr ? d.gr.length * 10 + 3 : 0))); out += tiny(xAt(b, c[0]) - 22 - back, q.v === 'b' ? y - 3 * sp : y - sp, ink, q.v === 'b' ? '\ue062' : '\ue050'); } } }); }
      M.rests.filter(r => r.hand === h && r.cell >= a && r.cell <= z).forEach(r => {
        const hop = r.many ? (r.vo ? 2 : -2) * sp : 0;
        if (r.full || r.d > 3.9) { let e = r.cell; while (cols[e + 1] && cols[e + 1].b === r.bar && e < z) e++; const x = (barX(r.cell) + barX(e) + barW(e)) / 2; out += '<rect x="' + (x - 7) + '" y="' + (y - 3 * sp + hop) + '" width="14" height="5.5" fill="' + ink + '"/>'; return; }
        const x = xOf(r) + 6, my = y - 2 * sp + hop, v = r.vd;
        if (v > 1.9) out += '<rect x="' + (x - 7) + '" y="' + (my - 5.5) + '" width="14" height="5.5" fill="' + ink + '"/>';
        else if (v > .99) out += '<path d="M' + (x - 3) + ' ' + (my - 14) + 'l6 7-4 6 5 7c-4-2-8 0-5 6-6-4-4-10 1-9l-5-7 4-6z" fill="' + ink + '"/>';
        else { const two = v < .45, tri = v < .2; out += '<path d="M' + (x - 3.5) + ' ' + (my - 4) + 'q4 3.6 8.5-1.6' + (two ? 'M' + (x - 5.5) + ' ' + (my + 5) + 'q4 3.6 8-1.6' : '') + (tri ? 'M' + (x - 1.5) + ' ' + (my - 13) + 'q4 3.6 8.5-1.6' : '') + 'M' + (x + (tri ? 7 : 5)) + ' ' + (my - (tri ? 15 : 6)) + 'L' + (x + (two ? -1.5 : 0)) + ' ' + (my + (two ? 18 : 10)) + '" fill="none" stroke="' + ink + '" stroke-width="1.6"/><circle cx="' + (x - 2.6) + '" cy="' + (my - 5) + '" r="2.6" fill="' + ink + '"/>' + (two ? '<circle cx="' + (x - 4.6) + '" cy="' + (my + 4) + '" r="2.6" fill="' + ink + '"/>' : '') + (tri ? '<circle cx="' + (x - .6) + '" cy="' + (my - 14) + '" r="2.6" fill="' + ink + '"/>' : ''); }
        if (r.dots) out += dot(x + 11, my - .5 * sp, ink);
      });
      C.forEach(c => { c.x = xOf(c) + c.dx; });
      C.forEach(c => {
        const x = c.x, top = c.notes[c.notes.length - 1], col = shade(top.e), now = c.notes.some(n => at !== null && near(n.e.t, at) && !n.from && sgHand(n.e));
        for (let q = -2; q >= c.lo; q -= 2) out += line(x - 4, y + Y(q), x + w + 4, y + Y(q), ink, 1.3);
        for (let q = 10; q <= c.hi; q += 2) out += line(x - 4, y + Y(q), x + w + 4, y + Y(q), ink, 1.3);
        let side = false, sx0 = 0, sx1 = 0;
        c.notes.forEach((n, j) => {
          // two notes a step apart sit on each side of the stem
          const st = c.st[j], ny = y + Y(st), cl = shade(n.e); side = j > 0 && st - c.st[j - 1] === 1 && !side; const nx = x + (side ? (c.up ? w - 1 : 0) : (!c.up && c.st[j + 1] - st === 1 ? -(w - 1) : 0));
          if (now && !n.from) out += '<ellipse cx="' + (nx + w / 2) + '" cy="' + ny + '" rx="13" ry="' + (c.notes.length > 1 ? 7 : 11) + '" fill="#f6c768" opacity=".55"/>';
          if (n.sign) { const a1 = sx0 && Math.abs(sx0 - ny) < 26, a2 = own && sx1 && Math.abs(sx1 - ny) < 26; out += glyph(x - c.dx - c.push - (n.e.acc > 0 ? 13 : 11) - (a1 ? a2 ? 19 : 10 : 0), ny, cl, n.e.acc < 0 ? '\ue260' : n.e.acc > 0 ? '\ue262' : '\ue261'); if (own) { sx1 = a1 && !a2 ? ny : a1 ? 0 : sx1; sx0 = a1 && !a2 ? sx0 : ny; if (!a1) sx1 = 0; } else sx0 = a1 ? 0 : ny; }
          out += glyph(nx, ny, cl, c.vd > 3.9 ? '\ue0a2' : c.vd > 1.9 ? '\ue0a3' : '\ue0a4', n.from || n.same ? '' : ' data-sgn="' + n.e.i + '"');
          for (let d = 0; d < c.dots; d++) out += dot(x + w + 5 + d * 5, st % 2 ? ny : c.many && c.vo ? ny + sp / 2 : ny - sp / 2, cl);
          // a tie, to the next piece or to the edge of the line
          const dn = c.many ? !!c.vo : c.notes.length > 1 ? j < c.notes.length - 1 : c.up;
          if (n.to) { const far = n.to.c.cell <= z ? 0 : xEnd - 3; c.ties = (c.ties || []).concat({ y: ny + (dn ? 7 : -7), dn, far, to: n.to.c }); }
          if (n.from && n.from.c.cell < a) out += tie(x - 14, x - 1, ny + (dn ? 7 : -7), dn);
        });
        if (c.orn === 'a') { let d = 'M' + (x - 8 - c.push) + ' ' + (y + c.y2 + 4), n = Math.ceil((c.y2 - c.y1 + 10) / 5); for (let i = 0; i < n; i++) d += 'q' + (i % 2 ? 4 : -4) + ' -2.5 0 -5'; out += '<path d="' + d + '" fill="none" stroke="' + ink + '" stroke-width="1.6"/>'; }
        // the small quick notes in front
        if (c.gr) { const n = c.gr.length, g0 = x - c.dx - c.push - (c.notes.some(q => q.sign) ? 12 : 0) - (c.orn === 'a' ? 9 : 0) - 5, G = c.gr.map(g => ({ g, st: g.map(e => stepOf(e, h, c.t)) })); let gx = g0; for (let i = n - 1; i >= 0; i--) { gx -= 9; G[i].x = gx; if (G[i].g.some(q => q.sign)) gx -= 7; } const ty = Math.min(...G.map(q => y + Y(Math.max(...q.st)))) - 21;
          G.forEach(q => { q.st.forEach((st, j) => { const ny = y + Y(st); for (let l = -2; l >= st; l -= 2) out += line(q.x - 2, y + Y(l), q.x + 9, y + Y(l), ink, 1); for (let l = 10; l <= st; l += 2) out += line(q.x - 2, y + Y(l), q.x + 9, y + Y(l), ink, 1); out += tiny(q.x, ny, ink, '\ue0a4'); if (q.g[j].sign) out += tiny(q.x - 8, ny, ink, q.g[j].acc < 0 ? '\ue260' : q.g[j].acc > 0 ? '\ue262' : '\ue261'); }); out += line(q.x + 7.2, y + Y(Math.min(...q.st)) - 1, q.x + 7.2, ty, ink, 1); });
          if (n === 1) out += tiny(G[0].x + 6.8, ty, ink, '\ue240') + line(G[0].x + 2, ty + 14, G[0].x + 14, ty + 5, ink, 1); else [0, 5].slice(0, 2).forEach(o => { out += '<rect x="' + (G[0].x + 6.8) + '" y="' + (ty + o) + '" width="' + (G[n - 1].x - G[0].x + .9) + '" height="2.8" fill="' + ink + '"/>'; }); }
        if (c.vd < 3.9) { const sx = c.up ? x + w - .6 : x + .6, tip = y + c.end; out += line(sx, y + (c.up ? c.y2 - 1.7 : c.y1 + 1.7), sx, tip, col, 1.2);
          if (c.vd < .99 && !c.beam) { const f = flags(c); out += glyph(sx - .6, tip, col, f > 1 ? (c.up ? '\ue242' : '\ue243') : (c.up ? '\ue240' : '\ue241')); if (f > 2) out += glyph(sx - .6, tip + (c.up ? 14 : -14), col, c.up ? '\ue240' : '\ue241'); } }
        // the fingers: over the right hand's staff, under the left hand's; a chord played again keeps the same ones
        c.fs.forEach((n, j) => { const cl = at !== null && near(n.e.t, at) && sgHand(n.e) ? '#c2410c' : '#6b5bd6', up = c.fs.length - 1 - j; out += '<text x="' + (x + w / 2) + '" y="' + (y + c.fy + (c.over ? -j * 11 : up * 11)) + '" text-anchor="middle" ' + T + ' font-size="' + (c.notes.length > 1 ? 11.5 : 12.5) + '" font-weight="800" fill="' + cl + '">' + n.e.f + '</text>'; });
        if (c.orn && c.orn !== 'a') { const ox = x + w / 2, oy = y + c.oy, wave = (n, cut) => '<path d="M' + (ox - n * 4) + ' ' + (oy - 2) + Array.from({ length: n * 2 }, (_, i) => 'l4 ' + (i % 2 ? 5 : -5)).join('') + '" fill="none" stroke="' + ink + '" stroke-width="2.2"/>' + (cut ? line(ox, oy - 10, ox, oy + 5, ink, 1.3) : ''); out += c.orn === 't' ? '<text x="' + ox + '" y="' + oy + '" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="16" fill="' + ink + '">tr</text>' : c.orn === 'u' ? '<path d="M' + (ox - 9) + ' ' + (oy - 2) + 'c1 5 7 5 9-1s8-6 9-1" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round"/>' : wave(2, c.orn === 'm'); }
        const e = c.notes[0].e; if (e.w && !c.from) out += '<text x="' + (x + w / 2) + '" y="' + (yb(two ? 'rh' : h) + (two ? 38 : h === 'lh' ? 40 : 36)) + '" text-anchor="middle" ' + T + ' font-size="' + wf + '" font-weight="600" fill="' + (now ? '#c2410c' : '#3a3f63') + '">' + sgEsc(e.w) + '</text>';
      });
      C.forEach(c => { (c.ties || []).forEach(q => { out += tie(c.x + w + 1, q.far || q.to.x - 1, q.y, q.dn); }); c.ties = null; });
      beams.forEach(g => { const c = g.c; if (c.length < 2 || c[0].hand !== h || c[0].cell < a || c[0].cell > z) return; const by = y + g.y, sx = q => q.up ? q.x + w - 1.2 : q.x, bar = (x1, x2, yy) => '<rect x="' + x1 + '" y="' + (g.up ? yy : yy - 4.6) + '" width="' + (x2 - x1) + '" height="4.6" fill="' + ink + '"/>'; out += bar(sx(c[0]), sx(c[c.length - 1]) + 1.2, by);
        for (let lv = 2; lv < 5; lv++) c.forEach((q, i) => { if (flags(q) < lv) return; const y2 = by + (g.up ? 7 : -7) * (lv - 1), nx = c[i + 1], pv = c[i - 1]; if (nx && flags(nx) >= lv) out += bar(sx(q), sx(nx) + 1.2, y2); else if (!(pv && flags(pv) >= lv)) out += nx && !pv ? bar(sx(q), sx(q) + 8, y2) : bar(sx(q) - 7, sx(q) + 1.2, y2); });
        const tr = c.filter(q => near(q.d, 1 / 3)); if (tr.length > 1) three((tr[0].x + tr[tr.length - 1].x + w) / 2, g); });
      C.forEach((c, i) => { if (near(c.d, 2 / 3)) { const o = near((C[i - 1] || {}).d || 0, 1 / 3) ? C[i - 1] : near((C[i + 1] || {}).d || 0, 1 / 3) ? C[i + 1] : null; if (o) three((c.x + o.x + w) / 2, { up: c.up, c: [c, o] }); } });
      lay.tus.forEach(g => { if (g.c[0].hand !== h || g.c[0].cell < a || g.c[0].cell > z) return; three((g.c[0].x + g.c[g.c.length - 1].x + w) / 2, g, g.tu); });
      function three(x, g, n){ const c0 = g.c[0], under = c0.many ? !c0.up : h === 'rh', yy = c0.many && c0.up === c0.over ? (c0.up ? Math.min(-4 * sp - 6, ...g.c.map(c => c.end - 5)) : Math.max(15, ...g.c.map(c => c.end + 14))) : under ? Math.max(15, ...g.c.map(c => (c.end != null && !c.up ? c.end : c.y2) + 13)) : Math.min(-4 * sp - 6, ...g.c.map(c => (c.end != null && c.up ? c.end : c.y1) - 5)); out += '<text x="' + x + '" y="' + (y + (own || S.br ? yy : h === 'rh' ? Math.max(15, ...g.c.map(c => c.bot + 13)) : Math.min(-4 * sp - 6, ...g.c.map(c => c.top - 5)))) + '" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="14" fill="' + ink + '">' + (n || 3) + '</text>'; }
      out += '</g>';
    });
    // the pedal: down where it says Ped., a new press at each point, up where the line ends
    if (M.ped.length) { const py = y0 + sysH - 8, t0 = cols[a].t0, t1 = cols[z].t1, xT = t => { if (t <= t0) return x0; if (t >= t1 - 1e-4) return xEnd - 4; let i = a; for (let b = a; b <= z; b++) if (cols[b].t0 < t + 1e-4) i = b; return xAt(i, t); }; M.ped.forEach((g, i) => { if (g.to <= t0 + 1e-4 || g.t >= t1 - 1e-4) return; const open = i && !M.ped[i - 1].up && near(M.ped[i - 1].to, g.t), x1 = xT(Math.max(g.t, t0)), x2 = xT(Math.min(g.to, t1)) - 2, here = g.t > t0 - 1e-4; let lx = x1; if (here && !open) { out += '<text x="' + x1 + '" y="' + (py + 1) + '" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="13" fill="' + ink + '">Ped.</text>'; lx += 29; } if (x2 > lx + 2) out += '<path d="M' + (here && open ? lx - 2 + ' ' + (py - 6) + 'L' + (lx + 3) + ' ' + py : lx + ' ' + py) + 'H' + x2 + (g.to > t1 - 1e-4 && z < cols.length - 1 ? '' : g.up ? 'v-7' : 'l3 -6') + '" fill="none" stroke="' + ink + '" stroke-width="1.2"/>'; }); }
    if (two) out += '<path d="M4 ' + (yb('rh') - 4 * sp) + 'V' + yb('lh') + '" stroke="' + ink + '" stroke-width="1.3"/>';
    lay.parts[L] = { state, svg: out, was }; return out;
  });
  function tie(x1, x2, y, dn){ const b = dn ? 1 : -1, m = (x1 + x2) / 2, d = Math.min(9, 4 + (x2 - x1) / 12); return '<path d="M' + x1 + ' ' + y + 'Q' + m + ' ' + (y + b * d) + ' ' + x2 + ' ' + y + 'Q' + m + ' ' + (y + b * (d + 2.6)) + ' ' + x1 + ' ' + y + 'z" fill="' + ink + '"/>'; }
  if (on) return { W, sizes, parts };
  // only the lines that changed are drawn again, so a long song stays quick on a phone
  const H = lay.H, head = '<svg viewBox="0 0 ' + (W + 2) + ' ' + H + '" width="100%" role="img" aria-label="' + sgEsc(S.t) + ', sheet music">', svg = host.firstElementChild;
  if (svg && SONGS.head === head && svg.children.length === parts.length) parts.forEach((p, i) => { if (p !== SONGS.parts[i]) svg.children[i].innerHTML = p; });
  else host.innerHTML = head + parts.map(p => '<g>' + p + '</g>').join('') + '</svg>';
  SONGS.head = head; SONGS.parts = parts;
  SONGS.lineOf = (b, t) => lines.findIndex(([a, z]) => { for (let i = a; i <= z; i++) if (cols[i].b === b && (t == null || t < cols[i].t1 - 1e-4 || cols[i].shut)) return true; return false; }); SONGS.lineY = sizes.map(q => q.y / H); SONGS.perLine = per;
}
// The keyboard: the keys this song uses, the one to play now lit with its name and finger. Two keyboards on a phone, one a hand.
function sgPal(h){ const c = SG_BOOKS[SONGS.book].c, p = h === 'rh' ? [mixHex(c, '#ffffff', .25), c] : [mixHex('#5aa7ee', '#ffffff', .25), '#3f86d8'], key = mixHex(p[0], p[1], .5); PAL_GRAD[key] = p; return key; }
// the piano is closed when a song opens, so the eyes stay on the notes; the icon under the music opens and closes it (Bryant, Dec 25)
function sgPiano(open){
  SONGS.kb = open; const b = sgEl('sgKbB'); sgEl('sgKb').hidden = !open; b.setAttribute('aria-expanded', String(open)); b.setAttribute('aria-label', open ? 'Hide the piano' : 'Show the piano'); if (open) sgKb();
}
const sgLast = () => sgEl(SONGS.kb ? 'sgKb' : 'sgKbB');
const sgTip = () => SONGS.kb || SONGS.mic || window.kbConnected ? '' : ' Tap the piano below to play on the screen.';
function sgKb(){
  if (!SONGS.kb) return;
  const host = sgEl('sgKb'), S = sgSong(), M = sgMusic(S, SONGS.pc), run = SONGS.run, part = M.ev.filter(e => sgIn(e) && sgHand(e)); if (!part.length) return;
  const t = run && run.now != null ? run.now : part[0].t, due = M.ev.filter(e => sgHand(e) && Math.abs(e.t - t) < 1e-6 && (!run || sgIn(e))), narrow = sgWide(host) < BIG_KB_NARROW;
  const one = narrow && M.hands.length > 1 && innerHeight < 760; // a short phone: both hands on one keyboard
  const board = (hs, o) => { let use = M.ev.filter(e => hs.includes(e.hand)); if (S.k != null && Math.max(...use.map(e => e.n)) - Math.min(...use.map(e => e.n)) > (narrow ? 26 : 50) && SONGS.lineOf) { const L = SONGS.lineOf(due.length ? due[0].bar : use[0].bar, t), q = use.filter(e => SONGS.lineOf(e.bar, e.t) === L); if (q.length) use = q; } const all = use.map(e => e.n), on = due.filter(e => hs.includes(e.hand)), tags = {}, colors = {}; let lo = Math.min(...all), hi = Math.max(...all);
    while (hi - lo < 11) { hi++; if (hi - lo < 11 && lo % 12) lo--; }
    on.forEach(e => { tags[e.n] = [e.nm, String(e.f)]; colors[e.n] = sgPal(e.hand); });
    // while a song runs, and always on a phone, the keys get shorter, so the music and both hands stay on the screen together
    const size = {}; if (run || narrow) { let W = 0; for (let m = lo; m <= hi; m++) if (WHITE_PCS.includes(m % 12)) W += o.W; const k = narrow ? sgWide(host) / W : 1.3; size.H = Math.round(Math.max(76, Math.min(o.H, innerHeight * (!narrow ? .27 : !one && M.hands.length > 1 ? .145 : .22) / k))); size.BH = Math.round(size.H * .6); }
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
  const nav = document.querySelector('#libSongs .navbar'), below = sgLast().getBoundingClientRect().bottom - st.getBoundingClientRect().bottom;
  st.style.maxHeight = Math.max(130, innerHeight - nav.offsetHeight - sgEl('sgBar').offsetHeight - (innerHeight < 480 ? 0 : below) - 44) + 'px';
}
// follow the music down the page, a line at a time, when the music and the keys don't both fit
function sgFollow(bar, t){
  const L = SONGS.lineOf(bar, t); if (L === SONGS.atLine) return; SONGS.atLine = L;
  const host = sgEl('sgStaff'), svg = host.firstElementChild; if (!svg || host.scrollHeight <= host.clientHeight + 4) return;
  host.scrollTo({ top: Math.max(0, SONGS.lineY[L] * svg.getBoundingClientRect().height - 4), behavior: 'smooth' });
}
// ----- a round -----
function sgStop(quiet){
  const r = SONGS.run; SONGS.run = null; rsSync('sg'); document.documentElement.classList.remove('sg-on'); sgEl('sgStaff').style.maxHeight = '';
  if (chordNow === SONGS) stopChordPlayer(); clearInterval(SONGS.tick); try { lppMicOff(); } catch (e) {}
  if (sgEl('sgPlay')) sgEl('sgPlay').innerHTML = '&#9654; Play';
  if (r && !quiet && location.hash === '#songplay') { SONGS.done = null; sgSay(''); sgAct(''); sgStaff(); sgKb(); }
}
// again: the next pass of a Bonus Rhythm that is looping (bonus-rhythms.js), with what to say before it
async function sgStart(kind, again){
  if (again) clearInterval(SONGS.tick); else { sgStop(true); sgSheet(''); }
  SONGS.done = null; SONGS.lit = {}; SONGS.atLine = -1;
  if (!again) { try { if (playing) stopPlayback(); } catch (e) {} stopChordPlayer(); if (kind === 'play' && sgSong().br && window.brFresh) brFresh(); }
  const a = audio(); try { pianoLoad(); } catch (e) {}
  const S = sgSong(), M = sgMusic(S, SONGS.pc), idx = M.ev.map((e, i) => i).filter(i => sgHand(M.ev[i]) && sgIn(M.ev[i])), r = SONGS.run = { kind, M, idx, res: [], wrong: 0, hits: 0, now: null };
  r.from = SONGS.part ? M.beatOf(SONGS.part[0]) : M.beatOf(0); r.to = SONGS.part && SONGS.part[1] < M.bars - 1 ? M.beatOf(SONGS.part[1] + 1) : M.end;
  document.documentElement.classList.add('sg-on'); sgAct('');
  if (SONGS.mic) { const ok = await lppMicOn(); if (SONGS.run !== r) return; if (!ok) { sgSay('The microphone is off. Allow it for this page, or tap the piano below and play on the screen.', 'no'); SONGS.mic = false; sgOpts(); } }
  if (kind === 'wait') {
    r.groups = []; idx.forEach(i => { const g = r.groups[r.groups.length - 1]; if (g && Math.abs(M.ev[g[0]].t - M.ev[i].t) < 1e-6) g.push(i); else r.groups.push([i]); });
    r.g = 0; r.got = new Set(); r.clean = true; r.now = M.ev[r.groups[0][0]].t; sgEl('sgPlay').innerHTML = '&#9632; Stop';
    sgAsk(r, '', sgTip()); sgStaff(); sgKb(); sgFit(); musicIntoView(sgEl('sgStaff'), sgLast(), sgEl('sgBar')); return;
  }
  // Play: a full bar of counting, then the song with the drums, the metronome and the piano
  // the tempo counts the beat you feel: the quarter note, or the dotted quarter in 6/8 (which gets four counts, two bars)
  const bt = M.beat, q = 60 / SONGS.bpm / bt, inBar = M.m / bt, cnt = inBar === 3 || inBar === 6 ? 3 : 4, down = r.from < 0 ? 0 : r.from, lead = cnt * bt * (r.from < 0 && M.pick > bt ? 2 : 1); r.q = q;
  const pad = again && again.txt ? annStartBeats(again.txt, q, again.say) * q : 0; if (pad) announce(audio().currentTime + .1, again.txt, () => SONGS.run === r, again.say);
  r.t0 = audio().currentTime + .35 + pad + (lead - down) * q; r.next = Math.round((down - lead) / bt); r.k = 0;
  // when each note is played, in beats: as written, or swung
  const W = sgSwings() ? swingOf(M, q) : null; r.st = M.ev.map(e => W ? swingT(W, e.t) : e.t);
  if (W) { swingLoad(); r.W = { W, first: down, last: r.to >= M.end - 1e-6 ? M.beatOf(M.bars - 1) : 1e9, seed: [...S.key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) }; }
  if (M.barsAt) { r.clicks = brClicks(M, down, lead, r.to); r.ck = 0; }
  rsSync('sg'); SONGS.gen++; SONGS.card = sgEl('sgCard'); SONGS.btn = sgEl('sgPlay'); chordNow = SONGS; SONGS.btn.innerHTML = '&#9632; Stop';
  voiceCount(r.t0 + down * q, q * bt, '', () => SONGS.run === r, cnt);
  sgSay((again && again.msg ? again.msg + ' ' : '') + 'Play along with the beat. 80% earns a star.' + sgTip()); sgStaff(); sgKb(); sgFit(); if (!again) musicIntoView(sgEl('sgStaff'), sgLast(), sgEl('sgBar'));
  SONGS.tick = setInterval(() => sgTick(r), 25);
}
function sgTick(r){
  if (SONGS.run !== r || chordNow !== SONGS || location.hash !== '#songplay') { clearInterval(SONGS.tick); if (SONGS.run === r) sgStop(); return; }
  const now = audio().currentTime, M = r.M;
  intoChordOut(() => {
    while (r.clicks && r.ck < r.clicks.length && r.t0 + r.clicks[r.ck].t * r.q < now + .3) { const c = r.clicks[r.ck++], T = r.t0 + c.t * r.q; if (T > now - .02 && SONGS.metro) woodBlock(T, c.one, c.lv); }
    const bt = M.beat, inBar = M.m / bt; while (!r.clicks && r.next * bt < r.to - 1e-6 && r.t0 + r.next * bt * r.q < now + .3) { const k = r.next, T = r.t0 + k * bt * r.q, one = ((k % inBar) + inBar) % inBar === 0; if (T > now - .02) { if (DRUM.on && r.W) swingBeat(T, k, r.q, r.W); else if (DRUM.on && sgDrumFits()) beatDrum(T, k + 400, r.q, .8); if (SONGS.metro) woodBlock(T, one, DRUM.on && r.W ? .4 : DRUM.on && sgDrumFits() ? .6 : .9); } r.next++; }
    // the piano plays the song too; with one hand picked it plays that hand. The microphone would hear it, so it rests then
    while (r.k < r.idx.length && r.t0 + r.st[r.idx[r.k]] * r.q < now + .3) { const i = r.idx[r.k], e = M.ev[i], t = r.st[i]; if (SONGS.piano && !SONGS.mic) sgSound(r.W ? Object.assign({}, e, { ring: swingT(r.W.W, e.t + e.ring) - t }) : e, r.t0 + t * r.q, r.q); r.k++; }
  });
  const b = (now - r.t0) / r.q; let cur = null, bar = 0, ch = false;
  for (const i of r.idx) { const e = M.ev[i]; if (r.st[i] <= b + .02) { cur = e.t; bar = e.bar; } if (!r.res[i] && r.hits && b - r.st[i] > Math.max(.55, OPA_LATE / r.q)) { r.res[i] = 'miss'; ch = true; } }
  if (cur !== r.now) { r.now = cur; ch = true; if (cur !== null) sgFollow(bar, cur); }
  if (ch) { sgStaff(); sgKb(); }
  // the song waits for the last notes as long as a late one can still count
  if (b >= r.to + .3 && (!r.hits || r.idx.every(i => r.res[i] === 'ok' || r.res[i] === 'near' || b - r.st[i] > OPA_LATE / r.q))) sgFinish(r);
}
// a note as the piano plays it: the small notes come just before it, a trill shakes with the next key up, a rolled chord opens from the bottom
function sgSound(e, T, q){
  const len = Math.max(.2, Math.min(e.ring * q * .94, 9)), G = e.gr || []; G.forEach((g, i) => g.forEach(x => tone(x.n, Math.max(audio().currentTime, T - (G.length - i) * .085), .12)));
  if (e.roll) return tone(e.n, T + e.roll * .045, Math.max(.2, len - e.roll * .045));
  if (!e.orn) return tone(e.n, T, len);
  const d = e.d * q, s = e.orn === 't' ? Math.min(.1, d / 4) : Math.min(.09, d / (e.orn === 'u' ? 5 : 4)), N = e.orn === 'm' ? [e.n, e.dn] : e.orn === 'p' ? [e.n, e.up] : e.orn === 'u' ? [e.up, e.n, e.dn] : []; if (e.orn === 't') for (let i = 0; i < Math.max(4, Math.floor(d * .85 / s / 2) * 2); i++) N.push(i % 2 ? e.up : e.n);
  N.forEach((n, i) => tone(n, T + i * s, s * 1.1)); tone(e.n, T + N.length * s, Math.max(.15, len - N.length * s));
}
const sgSame = (m, n) => SONGS.mic ? (m - n) % 12 === 0 : m === n;
function sgAsk(r, pre, tip){
  const G = r.groups[r.g].filter(i => !r.got.has(i)).map(i => r.M.ev[i]), two = r.M.hands.length > 1;
  const by = h => { const g = G.filter(e => e.hand === h); return g.length ? g.map(e => '<b>' + sgPretty(e.nm) + '</b>').join(' ') + ' with ' + (two ? (h === 'rh' ? 'right' : 'left') + ' ' : '') + (g.length > 1 ? 'fingers ' : 'finger ') + g.map(e => e.f).join(' ') : ''; };
  sgSay((pre || '') + 'Play ' + ['rh', 'lh'].map(by).filter(Boolean).join(' and ') + '.' + (tip || ''));
}
// the extra keys of a trill, a turn or a small note are never wrong
const sgFree = (r, idx, m) => idx.some(i => { const x = r.M.ev[i].x; return x && [...x].some(n => sgSame(m, n)); });
// a note from the keyboard, the microphone or a tap on the screen's keys
SONGS.input = (m, lat) => {
  if (window.opaPaused) return;
  const r = SONGS.run; if (!r) { sgLight(m, 'hit'); return; }
  if (r.kind === 'wait') {
    const G = r.groups[r.g]; if (!G) return;
    const hit = G.find(i => !r.got.has(i) && sgSame(m, r.M.ev[i].n)); r.first = r.first || r.groups.map(() => true);
    if (hit == null) { if (sgFree(r, G.concat(r.g ? r.groups[r.g - 1] : []), m)) return sgLight(m, 'hit'); if (G.some(i => sgSame(m, r.M.ev[i].n)) || (r.g && r.groups[r.g - 1].some(i => sgSame(m, r.M.ev[i].n)) && performance.now() - r.at < OPA_LATE * 1000)) return; if (window.opaAgain) return; r.first[r.g] = false; r.wrong++; sgLight(m, 'bad'); return sgAsk(r, 'Almost. '); }
    G.forEach(i => { if (i === hit || r.M.ev[i].n === r.M.ev[hit].n) { r.got.add(i); r.res[i] = r.first[r.g] ? 'ok' : 'near'; } }); sgLight(m, 'hit'); // one key can be a note of both hands
    if (SONGS.mic) G.forEach(i => { r.got.add(i); r.res[i] = r.res[hit]; }); // the microphone hears one note at a time
    if (G.every(i => r.got.has(i))) { r.g++; r.got = new Set(); r.at = performance.now(); if (r.g >= r.groups.length) return sgWaitDone(r); r.now = r.M.ev[r.groups[r.g][0]].t; sgFollow(r.M.ev[r.groups[r.g][0]].bar, r.now); }
    sgAsk(r); sgStaff(); sgKb(); return;
  }
  const b = (audio().currentTime - (lat || 0) - r.t0) / r.q; if (b < r.from - .5) { sgLight(m, 'hit'); return; }
  // the oldest note of this key still waiting, up to OPA_LATE seconds late (or half a beat early)
  let best = -1; r.idx.forEach(i => { const e = r.M.ev[i]; if (r.res[i] && r.res[i] !== 'miss' || !sgSame(m, e.n) || r.st[i] - b > .5 || (b - r.st[i]) * r.q > OPA_LATE) return; if (best < 0 || r.st[i] < r.st[best]) best = i; });
  const okW = Math.max(r.W ? .24 : .2, .13 / r.q) + (lat ? .05 / r.q : 0); r.hits++;
  if (best < 0 && sgFree(r, r.idx.filter(i => { const e = r.M.ev[i]; return e.x && b > e.t - 1.2 && b < e.t + e.d + .5; }), m)) return sgLight(m, 'hit');
  if (best < 0) { if (window.opaAgain) return sgLight(m, 'hit'); r.wrong++; sgLight(m, 'bad'); return; }
  r.idx.forEach(i => { const e = r.M.ev[i]; if (i === best || e.n === r.M.ev[best].n && Math.abs(e.t - r.M.ev[best].t) < 1e-6) r.res[i] = r.st[best] - b <= okW ? 'ok' : 'near'; }); sgLight(m, 'hit'); sgStaff();
};
SONGS.midi = m => { if (location.hash !== '#songplay' || sgEl('libSongs').hidden) return false; if (SONGS.mic) { SONGS.mic = false; lppMicOff(); sgOpts(); } SONGS.input(m, 0); return true; };
function sgWaitDone(r){
  sgStop(true); r.now = null; SONGS.done = r; const N = r.groups.length, ok = r.first.filter(Boolean).length, pct = Math.round(100 * ok / N);
  sgStaff(); sgKb(); sgSay(ok === N ? 'Every note right the first time!' : ok + ' of ' + N + ' right the first time.', 'ok');
  sgAct('<button type="button" class="id-main" data-sgdo="play">Now play it with the beat</button><button type="button" class="id-plain" data-sgdo="wait">Practice again</button>');
  try { opaRecord(...sgSaved('practice', ''), pct, 100, { wrong: r.wrong }); } catch (e) {}
}
const sgSaved = (kind, tail) => { const S = sgSong(), w = sgNow(); if (!S.br) return ['songs-' + kind, sgLevel() + tail]; return [kind === 'practice' ? 'scale-practice' : w.id ? 'scale-steps' : 'scale-play', sgPretty(sgNames(S)[SONGS.pc]) + ' ' + libParts(HOUSES[sgHouse(S)].name).t + ' bonus ' + S.t.toLowerCase() + ', Right hand' + (kind === 'practice' || w.id ? ', ' + w.name : '') + (kind === 'practice' ? ', untimed' : tail)]; };
const sgLevel = () => { const S = sgSong(), w = sgNow(); return sgSec(SG_BOOKS[SONGS.book]) + ', ' + S.t + (w.hand === 'all' && !w.id ? '' : ', ' + w.name.toLowerCase()) + ', key of ' + sgPretty(sgNames(S)[SONGS.pc]) + (S.minor ? ' minor' : ''); };
function sgFinish(r){
  const loop = !!sgSong().br && !!window.brLoops && brLoops(); // a Bonus Rhythm goes round again
  if (loop) clearInterval(SONGS.tick); else sgStop(true);
  r.now = null;
  if (!r.hits) { if (loop) return brAgain(''); sgSay('Now you: press Play and play along to earn a star.'); sgAct('<button type="button" class="id-main" data-sgdo="wait">Practice it first</button>'); sgStaff(); sgKb(); return; }
  r.idx.forEach(i => { if (!r.res[i]) r.res[i] = 'miss'; }); SONGS.done = r;
  const N = r.idx.length, on = r.idx.filter(i => r.res[i] === 'ok').length, near = r.idx.filter(i => r.res[i] === 'near').length, score = Math.round(100 * (on + near / 2) / N * (N / (N + r.wrong)));
  const d = sgGet(), w = sgNow(), st = sgStep(w.hand, w.id), got = []; SG_T.forEach((t, i) => { if (t > SONGS.bpm) return; const k = SONGS.pc + ':' + st + ':' + t; if (score >= SG_PASS && !((d.s[k] || 0) >= SG_PASS)) got.push(SG_SPEED[i]); d.s[k] = Math.max(d.s[k] || 0, score); }); sgPut(d);
  const win = got.length > 0, nx = sgNext(d);
  if (loop) {
    try { opaRecord(...sgSaved('play', ', ' + SONGS.bpm + ' BPM'), score, 100, { right: on, close: near, wrong: r.wrong }); } catch (e) {}
    return brAgain('<b>' + score + '%.</b> ' + (win ? got.join(' and ') + (got.length > 1 ? ' stars earned!' : ' star earned!') : ''));
  }
  sgRender();
  sgSay('<b>' + score + '%.</b> ' + (win ? got.join(' and ') + (got.length > 1 ? ' stars earned!' : ' star earned!') : score >= SG_PASS ? 'You already have this star.' : SONGS.bpm < SG_T[0] ? 'Stars start at ' + SG_T[0] + '.' : '80% earns the star.'), score >= SG_PASS ? 'ok' : '');
  const whole = w.hand === 'all' && !w.id, more = SONGS.n < SG_BOOKS[SONGS.book].songs.length - 1;
  sgAct((score < SG_PASS ? '<button type="button" class="id-main" data-sgdo="play">Try again</button><button type="button" class="id-plain" data-sgdo="wait">Practice</button>'
    : (nx && !(whole && more && nx.g !== 'performance') ? '<button type="button" class="id-main" data-sgdo="next">Next: ' + (nx.r.name === w.name && nx.r.hand === w.hand ? SG_SPEED[SG_T.indexOf(nx.t)] : nx.r.name) + '</button>' : '') + (whole && more ? '<button type="button" class="' + (nx && nx.g === 'performance' ? 'id-plain' : 'id-main') + '" data-sgturn="1">Next ' + sgWord() + '</button>' : '') + '<button type="button" class="id-plain" data-sgdo="play">Play again</button>'));
  try { opaRecord(...sgSaved('play', ', ' + SONGS.bpm + ' BPM'), score, 100, { right: on, close: near, wrong: r.wrong }); } catch (e) {}
}
// ----- Learn and Options, in the sheet from the bottom -----
function sgPick(r, t){ SONGS.hand = r.hand === 'all' ? '' : r.hand; SONGS.part = r.part || null; SONGS.id = r.id; if (t) SONGS.bpm = t; SONGS.done = null; sgSay(''); sgAct(''); }
function sgLearn(){
  const d = sgGet(), nx = sgNext(d); if (!sgGroups().includes(SONGS.group)) SONGS.group = nx ? nx.g : 'performance'; const here = sgNext(d, [SONGS.group]);
  sgEl('sgLearn').innerHTML = '<div class="lpp-sub" role="tablist" aria-label="' + (sgSong().br ? 'Bar by bar, Performance' : 'Pieces, Pairs, Performance') + '">' + sgGroups().map(g => { const p = sgRowPct(d, g); return '<button type="button" role="tab" data-sggroup="' + g + '" class="' + (g === SONGS.group ? 'on' : '') + '" aria-selected="' + (g === SONGS.group) + '"><b>' + g[0].toUpperCase() + g.slice(1) + '</b><span class="lpp-meter"><i style="width:' + p + '%"></i></span><small>' + p + '% complete</small></button>'; }).join('') + '</div>' +
    '<div class="lpp-grid"><span></span>' + SG_T.map((t, i) => '<span class="lpp-h">' + SG_SPEED[i] + '<small>' + t + ' BPM</small></span>').join('') +
    sgRows(SONGS.group).map((r, i) => '<div class="lpp-step"><b>' + (i + 1) + '. ' + r.name + '</b></div>' + SG_T.map((t, j) => { const b = d.s[SONGS.pc + ':' + sgStep(r.hand, r.id) + ':' + t] || 0, me = here && here.t === t && here.r.id === r.id && here.r.hand === r.hand;
      return '<div class="lpp-cell"><button type="button" class="lpp-star' + (b >= SG_PASS ? ' got' : '') + '" data-sgstar="' + i + ':' + t + '" aria-label="' + r.name + ', ' + SG_SPEED[j] + ' ' + t + ' BPM' + (b >= SG_PASS ? ', star earned' : '') + ', best ' + b + '%">' + LPP_STAR + '<b>' + b + '</b></button>' + (me ? '<span class="lpp-here" data-sgstar="' + i + ':' + t + '">Start here</span>' : '') + '</div>'; }).join('')).join('') + '</div>';
}
// the drum loop is in four, so it fits bars of four beats, and a Bonus Rhythm's bars of two
function sgDrumFits(){ const S = sgSong(); return !S.sig && ((S.m || 4) === 4 || !!S.br && S.m === 2); }
function sgOpts(){
  const chip = (k, v, on, t) => '<button type="button" class="ng-chip' + (on ? ' on' : '') + '" data-sgopt="' + k + ':' + v + '" aria-pressed="' + on + '">' + t + '</button>', row = (t, k, on) => '<div class="ng-row"><span class="field-label">' + t + '</span>' + chip(k, 1, on, 'On') + chip(k, 0, !on, 'Off') + '</div>';
  sgEl('sgOptions').innerHTML = row('Piano', 'piano', SONGS.piano) + (sgDrumFits() ? row(sgSwings() ? 'Swing drums' : 'Drums', 'drums', DRUM.on) : '') + row('Metronome', 'metro', SONGS.metro) + row('Listen with the microphone', 'mic', SONGS.mic) + '<button type="button" class="id-plain" data-sgopt="kb:1">' + (window.kbConnected ? 'Keyboard connected' : 'Connect keyboard') + '</button>' + (sgSong().br ? '' : '<button type="button" class="id-plain" data-sgopt="pdf:1">Download PDF</button>');
}
function sgSheet(v){
  const s = sgEl('sgSheet'); if (!s) return; s.hidden = !v; sgEl('sgShade').hidden = v !== 'learn'; s.classList.toggle('tall', v === 'learn'); document.documentElement.classList.toggle('lpp-open', v === 'learn'); sgEl('sgSheetT').textContent = v === 'learn' ? 'Learn' : 'Options';
  sgEl('sgLearn').hidden = v !== 'learn'; sgEl('sgOptions').hidden = v !== 'opts'; if (v === 'learn') sgLearn(); if (v === 'opts') sgOpts();
  sgEl('sgOpt').setAttribute('aria-expanded', String(v === 'opts')); sgEl('sgLearnB').setAttribute('aria-expanded', String(v === 'learn'));
}
document.addEventListener('click', e => { const tb = e.target.closest && e.target.closest('#sgLand [data-sgtab]'); if (tb) { SONGS.tab = tb.dataset.sgtab; SONGS.show = null; sgLandRender(); return; } const sh = e.target.closest && e.target.closest('#sgLand [data-sgshow]'); if (sh) { const w = sh.parentNode.className || 'sg-case', y = scrollY; SONGS.show = Number(sh.dataset.sgshow); SONGS.tab = sgTab(SG_BOOKS[SONGS.show]); sgLandRender(); scrollTo(0, y); const f = document.querySelector('#sgLand .' + (w === 'sg-lvs' || w === 'sg-row' ? w : 'sg-case') + ' [data-sgshow="' + SONGS.show + '"]'); if (f) f.focus({ preventScroll: true }); return; } const c = e.target.closest && e.target.closest('#sgLand [data-sgsong]'); if (c) { const [b, n] = c.dataset.sgsong.split(':').map(Number); sgOpen(b, n); } });
sgEl('libSongs').addEventListener('click', e => {
  const q = s => e.target.closest(s), t = q('[data-sgturn],[data-sgdo],[data-sgwhole],[data-sggroup],[data-sgstar],[data-sgopt],[data-sgk],#sgPlay,#sgLearnB,#sgPracB,#sgOpt,#sgDone,#sgShade'); if (!t) return; const D = t.dataset;
  if (D.sgturn) { const n = SONGS.n + Number(D.sgturn); if (!SG_BOOKS[SONGS.book].songs[n]) return; sgStop(true); sgPiano(false); sgKeyFor(SG_BOOKS[SONGS.book].songs[n]); Object.assign(SONGS, { n, part: null, id: '', hand: '', group: null, done: null }); sgSay(''); sgAct(''); sgRender(); const y = sgEl('sgBanner').getBoundingClientRect(); if (y.top < 60) scrollTo({ top: Math.max(0, scrollY + y.top - 90), behavior: 'smooth' }); }
  else if (D.sgdo === 'next') { const nx = sgNext(sgGet()); if (nx) { sgPick(nx.r, nx.t); SONGS.group = nx.g; sgRender(); sgStart('wait'); } }
  else if (D.sgdo) sgStart(D.sgdo);
  else if (D.sgwhole) { sgStop(true); sgPick(sgRows('performance')[0]); sgRender(); }
  else if (D.sggroup) { SONGS.group = D.sggroup; sgLearn(); }
  else if (D.sgstar) { const [i, bpm] = D.sgstar.split(':').map(Number); sgStop(true); sgPick(sgRows(SONGS.group)[i], bpm); sgRender(); sgStart('wait'); }
  else if (D.sgopt) { const [k, v] = D.sgopt.split(':'), on = v === '1'; if (k === 'kb') { if (window.connectKeyboard) window.connectKeyboard(); return; } if (k === 'pdf') { songPdfSave('song', t); return; } if (k === 'drums') setDrums(on); else SONGS[k] = on; if (k === 'mic' && !on) lppMicOff(); sgOpts(); }
  else if (D.sgk) { const [k, v] = D.sgk.split(':'); if (k === 'key') { sgStop(true); SONGS.pc = (SONGS.pc + Number(v) + 12) % 12; SONGS.done = null; sgSay(''); sgAct(''); sgRender(); } else { const was = SONGS.run && SONGS.run.kind === 'play'; if (was) sgStop(); SONGS.bpm = Math.max(40, Math.min(160, SONGS.bpm + Number(v))); sgEl('sgBpm').textContent = SONGS.bpm; } }
  else if (t.id === 'sgPlay') { if (SONGS.run) sgStop(); else sgStart('play'); }
  else if (t.id === 'sgPracB') sgStart('wait');
  else if (t.id === 'sgLearnB') { sgStop(); sgSheet(sgEl('sgSheet').hidden || sgEl('sgLearn').hidden ? 'learn' : ''); }
  else if (t.id === 'sgOpt') sgSheet(sgEl('sgSheet').hidden || sgEl('sgOptions').hidden ? 'opts' : '');
  else sgSheet('');
});
sgEl('sgKbB').addEventListener('click', () => { sgPiano(!SONGS.kb); const r = SONGS.run; if (r && r.kind === 'wait' && r.groups && r.groups[r.g]) sgAsk(r); sgFit(); if (SONGS.kb && !SONGS.run) sgEl('sgKb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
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
