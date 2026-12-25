// ===== The Path of Songs =====
// Bryant (Dec 24): "Let's Add the Paths of Songs", "Folk tunes first", and "1A Song Book to 1E Song Book then 2A Book TO
// 2E song Book ... EACH SONGS BOOK HAS 20 SONGS". Ten books on one path; a book opens once its 20 songs are ready. Every tune
// here is in the public domain and was checked note by note against a printed source, named beside it (src). Nothing comes from
// another teaching method. The page looks and works like The Path of Chords: Learn has the steps and stars, Practice waits for
// the right notes with no clock, and Play is in time with the drums, the metronome and the piano.
//
// How a song is written: bars split by |, each note a letter with an optional b or #, then , or ' for an octave down or up, then
// h (half), d (dotted half) or w (whole); no letter means a quarter note. r is a rest, R a whole bar of rest. The
// right hand starts at middle C, the left hand an octave lower. rf and lf are the fingers, one for each note. m is the beats in a
// bar, pick the beats before the first full bar. It is written in C and moves to all 12 keys.
const SG_BOOKS = [
  { id: '1A', c: '#cf7a2a', what: 'One hand, then both', songs: [
    { t: 'Hot Cross Buns', from: 'England', by: 'rh', rh: 'Eh Dh | Cw | Eh Dh | Cw | C C C C | D D D D | Eh Dh | Cw', w: 'Hot cross buns! Hot cross buns! One a pen- ny, two a pen- ny, hot cross buns!', src: 'English folk song, bethsnotesplus.com' },
    { t: 'Au Clair de la Lune', from: 'France', by: 'rh', rh: 'C C C D | Eh Dh | C E D D | Cw | C C C D | Eh Dh | C E D D | Cw', w: 'Au clair de la lu- ne, mon a- mi Pier- rot, prê- te- moi ta plu- me, pour é- crire un mot.', src: 'Edinburgh Repository of Music, vol. 2, p. 78' },
    { t: 'Mary Had a Little Lamb', from: 'United States', by: 'rh', rh: 'E D C D | E E Eh | D D Dh | E E Eh | E D C D | E E E E | D D E D | Cw', w: 'Ma- ry had a lit- tle lamb, lit- tle lamb, lit- tle lamb. Ma- ry had a lit- tle lamb, its fleece was white as snow.', src: 'folktunefinder.com 174581' },
    { t: 'Little Crab Apple Tree', from: 'Germany', by: 'rh', rh: 'Ch E C | Gh F F | E E D D | Cw | Ch E C | Gh F F | E E D D | Cw', src: 'Essen collection E1030, Holzäpfelbäumchen' },
    { t: 'Sound the Alarm', from: 'Germany', by: 'lh', minor: true, lh: 'Ebh C Eb | Fh Eb Eb | Ebh C Eb | Fh Eb Eb | Fh Eb Eb | Ebh C Eb | Fh Eb Eb | Ebh C Eb | Fh Eb Eb | Ebh Ch', src: 'Essen collection E1279, Hermann sla Lärm an' },
    { t: 'Go Tell Aunt Rhody', from: 'United States', by: 'lh', lh: 'Eh E D | Ch Ch | Dh Dh | E D Ch | Gh G F | Eh Eh | D C D E | Cw', src: 'flutetunes.com 114, traditional' },
    { t: 'Pull, White Horse', from: 'Germany', by: 'lh', lh: 'Gh E F | Gh r G | G G E F | Gh rh | E F G F | E D C C | E F G F | E D C C | Eh D D | Ch rh', src: 'Essen collection E1576, Zieh Schimmel zieh' },
    { t: 'Two Little Hares', from: 'Germany', by: 'lh', pick: 1, lh: 'C | E E E D | Eh D C | C D E F | Gh G F | E C Dh | Ch r', src: 'Essen collection E1110, Ich sah einmal zwei Hasen' },
    { t: 'The Ring Game', from: 'Germany', by: 'turns', rh: 'Gh Eh | R | C D E F | Gh Eh | R | R | C D E F | Gh Eh | R | Gh Eh | R | Gh Eh | G F E D | Cw', lh: 'R | G G E C | R | R | G G E E | G G E C | R | R | G G E E | R | G G E E | R | R | Cw', src: 'Essen collection K2137, Ding ding Thalering' },
    { t: 'Frère Jacques', from: 'France', by: 'turns', rh: 'Ch Dh | Eh Ch | R | R | Eh Fh | Gw | R | R | G A G F | Eh Ch | R | R | Ch rh | Cw | Ch rh | Cw', lh: 'R | R | Ch Dh | Eh Ch | R | R | Eh Fh | Gw | R | R | G A G F | Eh Ch | rh Gh | R | rh Gh | Cw',
      rf: '1 2 3 1 3 4 5 4 5 4 3 2 1 1 1 1 1', lf: '5 4 3 5 3 2 1 2 1 2 3 4 5 1 1 5', w: 'Frè- re Jac- ques, Frè- re Jac- ques, dor- mez- vous? Dor- mez- vous? Son- nez les ma- ti- nes, son- nez les ma- ti- nes. Din, dan, don. Din, dan, don.', src: 'Singing Together, Summer 1951, folkinfo.org' },
    { t: 'Old MacDonald', from: 'United States', by: 'turns', rh: 'C C C r | R | E E D D | Cd r | C C C r | R | E E D D | Cw', lh: 'rd G | A A Gh | R | rd G | rd G | A A Gh | R | Cw', lf: '2 1 1 2 2 2 1 1 2 5', w: 'Old Mac- Don- ald had a farm, E- I- E- I- O. And on that farm he had a cow, E- I- E- I- O.', src: 'flutetunes.com 12, traditional' },
    { t: 'Sur le Pont d’Avignon', from: 'France', by: 'turns', rh: 'C C Ch | D D Dh | E F G C | r C D r | C C Ch | D D Dh | E F G C | D r Ch', lh: 'R | R | R | B rh G | R | R | R | r B rh', lf: '1 3 1', w: 'Sur le pont d’A- vi- gnon, l’on y dan- se, l’on y dan- se, sur le pont d’A- vi- gnon, l’on y dan- se tous en rond.', src: 'flutetunes.com 856, traditional French' },
    { t: 'Lightly Row', from: 'Germany', by: 'both', rh: 'G E Eh | F D Dh | C D E F | G G Gh | G E Eh | F D Dh | C E G G | Cw', lh: 'Cw | Gw | Cw | Cw | Cw | Gw | Cw | Cw', src: 'Essen collection DVA 191, Hänschen klein' },
    { t: 'The Cuckoo', from: 'Germany', by: 'both', m: 3, rh: 'Gh E | Gh E | D C D | Ch r | D D E | Fh D | E E F | Gh E | Gh E | Gh E | D C D | Cd', lh: 'Cd | Cd | Gd | Cd | Gd | Gd | Cd | Cd | Cd | Cd | Gd | Cd', src: 'Essen collection B0627 and F0776, Kuckuck' },
    { t: 'All My Little Ducklings', from: 'Germany', by: 'both', rh: 'C D E F | Gh Gh | A A A A | Gw | A A A A | Gw | F F F F | Eh Eh | D D D D | Cw', lh: 'Cw | Cw | Fw | Cw | Fw | Cw | Fw | Cw | Gw | Cw', rf: '1 2 3 4 5 5 5 5 5 5 4 5 5 5 5 4 3 3 3 3 2 2 2 2 2 2 1', src: 'Essen collection K2254, Alle meine Entchen' },
    { t: 'Winter Is Here', from: 'Germany', by: 'both', rh: 'Eh Fh | Gd F | E E D D | Cw | G G F F | E E D D | G G F F | E E D D | Eh Fh | Gd F | E E D D | Cw', lh: 'Ch Gh | Cw | Ch Gh | Cw | Ch Gh | Ch Gh | Ch Gh | Ch Gh | Ch Gh | Cw | Ch Gh | Cw', src: 'Essen collection B0637, A a a, der Winter der ist da' },
    { t: 'Three Farmers', from: 'Germany', by: 'both', m: 3, pick: 1, rh: 'C | C C D | Eh C | E E F | Gh C | C C D | Eh C | E E F | Gh G | G G G | G F E | F E D | Ch', lh: 'r | Cd | Cd | Cd | Gd | Cd | Cd | Cd | Gd | Cd | Cd | Gd | Ch', src: 'Essen collection E0161, Es gingen drei Bauern' },
    { t: 'The Sickle', from: 'Germany', by: 'both', pick: 1, rh: 'C | C E D C | Gh G C | G G F E | Dh r G | F E D C | Gh E C | D E F D | Ch r G | F E D C | Gh E C | D E F D | Ch r', lh: 'r | Cw | Cw | Cw | Gw | Fw | Cw | Gw | Cw | Fw | Cw | Gw | Cd', src: 'Essen collection E0678, Ich hört ein Sichlein rauschen' },
    { t: 'Twinkle, Twinkle, Little Star', from: 'France', by: 'both', rh: 'C C G G | A A Gh | F F E E | D D Ch | G G F F | E E Dh | G G F F | E E Dh | C C G G | A A Gh | F F E E | D D Ch', lh: 'Cw | Fh Ch | Fh Ch | Gh Ch | Ch Fh | Ch Gh | Ch Fh | Ch Gh | Cw | Fh Ch | Fh Ch | Gh Ch',
      rf: '1 1 4 4 5 5 4 4 4 3 3 2 2 1 5 5 4 4 3 3 2 5 5 4 4 3 3 2 1 1 4 4 5 5 4 4 4 3 3 2 2 1', w: 'Twin- kle, twin- kle, lit- tle star, how I won- der what you are! Up a- bove the world so high, like a dia- mond in the sky. Twin- kle, twin- kle, lit- tle star, how I won- der what you are!', src: 'Essen collection Q3115, Ah! vous dirai-je, maman' },
    { t: 'When the Saints Go Marching In', from: 'United States', by: 'both', rh: 'r C E F | Gw | r C E F | Gw | r C E F | Gh Eh | Ch Eh | Dw | r E E D | Cd C | Eh G G | G Fd | rh E F | Gh Eh | Ch Dh | Cw', lh: 'R | Cw | Cw | Cw | Cw | Cw | Cw | Gw | Gw | Cw | Cw | Fw | Fw | Cw | Ch Gh | Cw',
      w: 'Oh, when the saints go march- ing in, oh, when the saints go march- ing in, oh Lord, I want to be in that num- ber, when the saints go march- ing in.', src: 'folktunefinder.com 125223, printed 1927' }] },
  { id: '1B', c: '#cc5344' }, { id: '1C', c: '#d9577f' }, { id: '1D', c: '#b06ad6' }, { id: '1E', c: '#7c7bea' },
  { id: '2A', c: '#4f8fe6' }, { id: '2B', c: '#38a9c9' }, { id: '2C', c: '#35ab8b' }, { id: '2D', c: '#69ab4f' }, { id: '2E', c: '#b3a03a' }];
const SG_RF = { C: 1, D: 2, E: 3, F: 4, G: 5, A: 5, B: 5 }, SG_LF = { C: 5, D: 4, E: 3, F: 2, G: 1, A: 1, B: 1 };
const SG_BY = { rh: 'Right hand', lh: 'Left hand', turns: 'Hands take turns', both: 'Both hands' };
const SG_T = [60, 80, 100], SG_SPEED = ['Slow', 'Medium', 'Fast'], SG_PASS = 80, SG_GROUPS = ['pieces', 'pairs', 'performance'];
const SONGS = window.SONGS = { card: null, btn: null, timer: 0, gen: 0, jam: null, book: 0, n: 0, pc: 0, bpm: 60, part: null, id: '', hand: '', group: null, metro: true, piano: true, mic: false, run: null, lit: {}, done: null };
const sgEl = id => document.getElementById(id), sgSong = () => SG_BOOKS[SONGS.book].songs[SONGS.n];
const sgEsc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const sgPretty = nm => nm.replace('b', '♭').replace('#', '♯');
const sgNames = S => keyNames(HOUSES.findIndex(h => h.name === (S.minor ? 'Aeolian (natural minor)' : 'Ionian (Major)')), SONGS.pc);
const sgHandsOf = S => ['rh', 'lh'].filter(h => S[h]);
// every note and rest of a song in the key on screen: hand, bar, beat t (0 is the first full bar's downbeat), length, key, finger, word
function sgMusic(S, pc){
  const m = S.m || 4, pick = S.pick || 0, shift = pc > 7 ? pc - 12 : pc, was = SONGS.pc; SONGS.pc = pc; const nm = sgNames(S); SONGS.pc = was;
  const ev = [], rests = []; let bars = 0;
  sgHandsOf(S).forEach(hand => {
    const f = ((hand === 'rh' ? S.rf : S.lf) || '').split(' ').filter(Boolean); let i = 0;
    S[hand].split('|').forEach((bar, b) => {
      let t = b === 0 && pick ? -pick : (b - (pick ? 1 : 0)) * m; bars = Math.max(bars, b + 1);
      bar.trim().split(/\s+/).forEach(k => {
        if (k === 'R') { rests.push({ hand, bar: b, t, d: m, full: true }); return; }
        const x = /^([A-Gr])([b#]?)([,']*)([hdw]?)$/.exec(k), d = { '': 1, h: 2, d: 3, w: 4 }[x[4]];
        if (x[1] === 'r') rests.push({ hand, bar: b, t, d });
        else {
          const n = (hand === 'rh' ? 60 : 48) + LETTER_PC[LETTERS.indexOf(x[1])] + (x[2] === '#' ? 1 : x[2] ? -1 : 0) + 12 * ((x[3].match(/'/g) || []).length - (x[3].match(/,/g) || []).length) + shift, s = nm[n % 12];
          ev.push({ hand, bar: b, t, d, n, nm: s, dia: (Math.floor(n / 12) - 1) * 7 + 'CDEFGAB'.indexOf(s[0]), acc: s[1] === 'b' ? -1 : s[1] === '#' ? 1 : 0, f: Number(f[i]) || (hand === 'rh' ? SG_RF : SG_LF)[x[1]] }); i++;
        }
        t += d;
      });
    });
  });
  ev.sort((a, b) => a.t - b.t || (a.hand === 'rh' ? -1 : 1));
  // the words go with the melody: the right hand, or whichever hand has it when the hands take turns
  if (S.w) { const w = S.w.split(' '); let i = 0, at = null; ev.forEach(e => { if (S.by === 'both' && e.hand === 'lh') return; if (at !== null && Math.abs(at - e.t) < 1e-6) return; at = e.t; e.w = w[i++] || ''; }); }
  const beatOf = b => pick ? (b ? (b - 1) * m : -pick) : b * m;
  return { ev, rests, bars, m, pick, beatOf, end: beatOf(bars - 1) + (pick ? m - pick : m), hands: sgHandsOf(S) };
}
// ----- stars, kept on the device and sent along with the other stars -----
const sgWho = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me';
const sgKey = (b, n) => 'tp:' + sgWho() + ':song:' + SG_BOOKS[b].id + '-' + (n + 1);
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
function sgLandRender(){
  const box = sgEl('sgLand'); if (!box) return;
  const open = SG_BOOKS.map((B, b) => B.songs ? lvCard('Book ' + B.id, B.songs.length + ' folk songs · ' + B.what, B.c, B.songs.map((S, i) => { const n = sgBest(b, i); return lvRow('data-sgsong="' + b + ':' + i + '"', i, S.t, S.t, '', [0, .34, .67, 1][n], { label: 'Song ' + (i + 1) + ', ' + sgEsc(S.t) + ', ' + SG_BY[S.by].toLowerCase() + ', ' + n + (n === 1 ? ' star' : ' stars') }); }), { kick: 'Song Book', start: true }) : '').join('');
  const soon = SG_BOOKS.filter(B => !B.songs);
  box.innerHTML = open + (soon.length ? '<section class="sg-soon" aria-label="Books on the way"><h3>Next on your path</h3><div class="sg-books">' + soon.map(B => '<div class="sg-book" style="--c:' + B.c + '"><small>Song Book</small><b>' + B.id + '</b><span>Coming soon</span></div>').join('') + '</div></section>' : '');
}
function sgOpen(b, n){ if (!SG_BOOKS[b] || !(SG_BOOKS[b].songs || [])[n]) return; sgStop(); Object.assign(SONGS, { book: b, n, part: null, id: '', hand: '', group: null, done: null, lit: {} }); go('songplay'); }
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
  ban.innerHTML = '<span class="lkick">Book ' + B.id + ' · Song ' + (SONGS.n + 1) + '</span><span class="lname">' + sgEsc(S.t) + '</span><span class="sg-won" role="img" aria-label="' + n + ' of 3 stars in this key">' + stopStars(n) + '</span><span class="lfam">' + S.from + ' · ' + SG_BY[S.by] + '</span>' +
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
// The music, in lines that fit the screen: two bars to a line on a phone, four on a computer. One staff for a song in one hand.
function sgStaff(){
  const host = sgEl('sgStaff'), S = sgSong(), M = sgMusic(S, SONGS.pc), box = host.clientWidth - 20 || 330, wide = box > 640, sp = 10, k = wide ? Math.min(1.3, box / 760) : box < 300 ? .8 : .86, W = box / k, ink = '#1b1f4b', wf = wide ? 12.5 : 11.5;
  const F = 'font-family="OPA Music" font-size="' + 4 * sp + '"', clef = 46, first = M.pick ? 1 : 0, T = 'font-family="Montserrat,system-ui,sans-serif"', B = SG_BOOKS[SONGS.book];
  // how wide a bar has to be: room for each note with its sign, and for the words side by side
  const ww = e => (e.w || '').length * wf * .56, need = Math.max(...Array.from({ length: M.bars }, (_, b) => { if (b < first) return 0; const L = M.ev.filter(e => e.bar === b); let g = 0;
    M.hands.forEach(h => { const l = L.filter(e => e.hand === h); for (let i = 1; i < l.length; i++) g = Math.max(g, (l[i].acc ? 31 : 25) / (l[i].t - l[i - 1].t)); }); const l = L.filter(e => e.w); for (let i = 1; i < l.length; i++) g = Math.max(g, ((ww(l[i]) + ww(l[i - 1])) / 2 + 3) / (l[i].t - l[i - 1].t));
    return Math.max(96, g * M.m + 26); }));
  let per = Math.max(1, Math.floor((W - clef - 26) / need)); per = per >= 4 ? 4 : per >= 2 ? 2 : 1;
  const lines = []; for (let b = first; b < M.bars; b += per) lines.push([b === first ? 0 : b, Math.min(M.bars, b + per) - 1]);
  const words = !!S.w, two = M.hands.length > 1, gapT = 34, wordH = words ? 24 : 0, staffGap = two ? 62 + wordH : 0, tail = two ? 34 : 22 + wordH, sysH = gapT + 4 * sp + (two ? staffGap + 4 * sp : 0) + tail;
  const res = SONGS.run || SONGS.done, at = SONGS.run && SONGS.run.now != null ? SONGS.run.now : null; let out = '';
  lines.forEach(([a, z], L) => {
    const y0 = L * (sysH + 12), yb = h => y0 + gapT + 4 * sp + (h === 'lh' && two ? staffGap + 4 * sp : 0), pickW = a === 0 && first ? 46 : 0, n = z - Math.max(a, first) + 1, sig = L ? 0 : 20, x0 = clef + sig, full = Math.min((W - x0 - pickW - 6) / n, L && n < per ? (W - clef - 6) / per : 1e9);
    const barX = b => b < first ? x0 : x0 + pickW + (b - Math.max(a, first)) * full, barW = b => b < first ? pickW : full, xEnd = barX(z) + barW(z);
    const xOf = e => { const b = e.bar, p = b < first ? 12 : 16 + (M.ev.some(q => q.bar === b && q.t === M.beatOf(b) && q.acc) ? 9 : 0); return barX(b) + p + (e.t - M.beatOf(b)) / M.m * (barW(b) - p - (b < first ? 0 : 6)); };
    // the part being learned stands out
    if (SONGS.part) { const pa = Math.max(a, SONGS.part[0]), pz = Math.min(z, SONGS.part[1]); if (pa <= pz) out += '<rect x="' + (barX(pa) + 1) + '" y="' + (y0 + 4) + '" width="' + (barX(pz) + barW(pz) - barX(pa) - 2) + '" height="' + (sysH - 4) + '" rx="10" fill="' + B.c + '" opacity=".16"/>'; }
    M.hands.forEach(h => {
      const y = yb(h), on = !SONGS.hand || SONGS.hand === 'all' || SONGS.hand === h;
      out += '<g' + (on ? '' : ' opacity=".28"') + '>';
      for (let i = 0; i < 5; i++) out += '<line x1="4" x2="' + xEnd + '" y1="' + (y - i * sp) + '" y2="' + (y - i * sp) + '" stroke="' + ink + '" stroke-width="1"/>';
      out += '<text x="9" y="' + (h === 'rh' ? y - sp : y - 3 * sp) + '" ' + F + ' fill="' + ink + '">' + (h === 'rh' ? '\ue050' : '\ue062') + '</text>';
      if (!L) out += '<g font-family="Georgia,serif" font-weight="700" font-size="25" text-anchor="middle" fill="' + ink + '"><text x="' + (clef + 6) + '" y="' + (y - 2 * sp - 1) + '">' + M.m + '</text><text x="' + (clef + 6) + '" y="' + (y - 1) + '">4</text></g>';
      for (let b = a; b <= z; b++) { const x = barX(b) + barW(b), end = b === M.bars - 1; out += '<line x1="' + (end ? x - 5 : x) + '" x2="' + (end ? x - 5 : x) + '" y1="' + (y - 4 * sp) + '" y2="' + y + '" stroke="' + ink + '" stroke-width="1.1"/>' + (end ? '<rect x="' + (x - 3) + '" y="' + (y - 4 * sp) + '" width="3.4" height="' + 4 * sp + '" fill="' + ink + '"/>' : ''); }
      M.rests.filter(r => r.hand === h && r.bar >= a && r.bar <= z).forEach(r => {
        if (r.full) { const x = barX(r.bar) + barW(r.bar) / 2; out += '<rect x="' + (x - 7) + '" y="' + (y - 3 * sp) + '" width="14" height="5.5" fill="' + ink + '"/>'; return; }
        const x = xOf(r) + 6;
        if (r.d === 1) out += '<path d="M' + (x - 3) + ' ' + (y - 2 * sp - 14) + 'l6 7-4 6 5 7c-4-2-8 0-5 6-6-4-4-10 1-9l-5-7 4-6z" fill="' + ink + '"/>';
        else { out += '<rect x="' + (x - 7) + '" y="' + (y - 2 * sp - 5.5) + '" width="14" height="5.5" fill="' + ink + '"/>'; if (r.d === 3) out += '<circle cx="' + (x + 12) + '" cy="' + (y - 2.5 * sp) + '" r="2" fill="' + ink + '"/>'; }
      });
      const held = {}; let hb = -1;
      M.ev.forEach((e, i) => {
        if (e.hand !== h || e.bar < a || e.bar > z) return;
        if (e.bar !== hb) { hb = e.bar; for (const q in held) delete held[q]; }
        const base = h === 'rh' ? 30 : 18, step = e.dia - base, x = xOf(e), ny = y - step * sp / 2, up = step < 4, w = 11.8;
        const r = res && res.res[i], now = at !== null && Math.abs(e.t - at) < 1e-6 && sgHand(e), col = now ? '#c2410c' : r === 'ok' ? '#1f8a5b' : r === 'near' ? '#b7791f' : r === 'no' || r === 'miss' ? '#c53030' : ink;
        for (let q = -2; q >= step; q -= 2) out += '<line x1="' + (x - 4) + '" x2="' + (x + w + 4) + '" y1="' + (y - q * sp / 2) + '" y2="' + (y - q * sp / 2) + '" stroke="' + ink + '" stroke-width="1.3"/>';
        for (let q = 10; q <= step; q += 2) out += '<line x1="' + (x - 4) + '" x2="' + (x + w + 4) + '" y1="' + (y - q * sp / 2) + '" y2="' + (y - q * sp / 2) + '" stroke="' + ink + '" stroke-width="1.3"/>';
        if (now) out += '<ellipse cx="' + (x + w / 2) + '" cy="' + ny + '" rx="13" ry="11" fill="#f6c768" opacity=".55"/>';
        if (e.acc || held[e.dia]) out += '<text x="' + (x - (e.acc > 0 ? 13 : 11)) + '" y="' + ny + '" ' + F + ' fill="' + col + '">' + (e.acc < 0 ? '\ue260' : e.acc > 0 ? '\ue262' : '\ue261') + '</text>'; held[e.dia] = e.acc;
        out += '<text x="' + x + '" y="' + ny + '" ' + F + ' fill="' + col + '" data-sgn="' + i + '">' + (e.d === 4 ? '\ue0a2' : e.d > 1 ? '\ue0a3' : '\ue0a4') + '</text>';
        if (e.d < 4) { const sx = up ? x + w - .6 : x + .6; out += '<line x1="' + sx + '" x2="' + sx + '" y1="' + (ny + (up ? -1.7 : 1.7)) + '" y2="' + (up ? Math.min(ny - 33, y - 2 * sp) : Math.max(ny + 33, y - 2 * sp)) + '" stroke="' + col + '" stroke-width="1.2"/>'; }
        if (e.d === 3) out += '<circle cx="' + (x + w + 5) + '" cy="' + (step % 2 ? ny : ny - sp / 2) + '" r="2" fill="' + col + '"/>';
        // the finger: over the right hand's staff, under the left hand's
        const fy = h === 'rh' ? Math.min(y - 4 * sp - 8, up ? ny - 40 : ny - 12) : Math.max(y + 17, up ? ny + 18 : ny + 47);
        out += '<text x="' + (x + w / 2) + '" y="' + fy + '" text-anchor="middle" ' + T + ' font-size="12.5" font-weight="800" fill="' + (now ? '#c2410c' : '#6b5bd6') + '">' + e.f + '</text>';
        if (e.w) out += '<text x="' + (x + w / 2) + '" y="' + (yb(two ? 'rh' : h) + (two ? 38 : h === 'lh' ? 40 : 36)) + '" text-anchor="middle" ' + T + ' font-size="' + wf + '" font-weight="600" fill="' + (now ? '#c2410c' : '#3a3f63') + '">' + sgEsc(e.w) + '</text>';
      });
      out += '</g>';
    });
    if (two) out += '<path d="M4 ' + (yb('rh') - 4 * sp) + 'V' + yb('lh') + '" stroke="' + ink + '" stroke-width="1.3"/>';
  });
  const H = lines.length * (sysH + 12) - 4;
  host.innerHTML = '<svg viewBox="0 0 ' + (W + 2) + ' ' + H + '" width="100%" role="img" aria-label="' + sgEsc(S.t) + ', sheet music">' + out + '</svg>';
  SONGS.lineOf = b => lines.findIndex(([a, z]) => b >= a && b <= z); SONGS.lineH = (sysH + 12) / H; SONGS.perLine = per;
}
// The keyboard: the keys this song uses, the one to play now lit with its name and finger. Two keyboards on a phone, one a hand.
function sgPal(h){ const c = SG_BOOKS[SONGS.book].c, p = h === 'rh' ? [mixHex(c, '#ffffff', .25), c] : [mixHex('#5aa7ee', '#ffffff', .25), '#3f86d8'], key = mixHex(p[0], p[1], .5); PAL_GRAD[key] = p; return key; }
function sgKb(){
  const host = sgEl('sgKb'), S = sgSong(), M = sgMusic(S, SONGS.pc), run = SONGS.run, part = M.ev.filter(e => sgIn(e) && sgHand(e)); if (!part.length) return;
  const t = run && run.now != null ? run.now : part[0].t, due = M.ev.filter(e => sgHand(e) && Math.abs(e.t - t) < 1e-6 && (!run || sgIn(e))), narrow = (host.clientWidth || innerWidth) < BIG_KB_NARROW;
  const one = narrow && run && M.hands.length > 1 && innerHeight < 760; // a short phone: both hands on one keyboard while the song runs
  const board = (hs, o) => { const all = M.ev.filter(e => hs.includes(e.hand)).map(e => e.n), on = due.filter(e => hs.includes(e.hand)), tags = {}, colors = {}; let lo = Math.min(...all), hi = Math.max(...all);
    while (hi - lo < 11) { hi++; if (hi - lo < 11 && lo % 12) lo--; }
    on.forEach(e => { tags[e.n] = [e.nm, String(e.f)]; colors[e.n] = sgPal(e.hand); });
    // while a song runs the keys get shorter, so the music and both hands stay on the screen together
    const size = {}; if (run) { let W = 0; for (let m = lo; m <= hi; m++) if (WHITE_PCS.includes(m % 12)) W += o.W; const k = narrow ? (host.clientWidth || 320) / W : 1.3; size.H = Math.round(Math.max(76, Math.min(o.H, innerHeight * (!narrow ? .27 : !one && M.hands.length > 1 ? .145 : .22) / k))); size.BH = Math.round(size.H * .6); }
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
  const q = 60 / SONGS.bpm, m = M.m, down = M.beatOf(0) < 0 && r.from < 0 ? 0 : r.from; r.q = q; r.t0 = audio().currentTime + .35 + (m + (r.from < 0 && M.pick > 1 ? m : 0)) * q - down * q; r.next = Math.round(down - Math.round((r.t0 + down * q - audio().currentTime - .35) / q)); r.k = 0;
  SONGS.gen++; SONGS.card = sgEl('sgCard'); SONGS.btn = sgEl('sgPlay'); chordNow = SONGS; SONGS.btn.innerHTML = '&#9632; Stop';
  voiceCount(r.t0 + down * q, q, '', () => SONGS.run === r, m);
  sgSay('Play along with the beat. 80% earns a star.'); sgStaff(); sgKb(); sgFit(); musicIntoView(sgEl('sgStaff'), sgEl('sgKb'), sgEl('sgBar'));
  SONGS.tick = setInterval(() => sgTick(r), 25);
}
function sgTick(r){
  if (SONGS.run !== r || chordNow !== SONGS || location.hash !== '#songplay') { clearInterval(SONGS.tick); if (SONGS.run === r) sgStop(); return; }
  const now = audio().currentTime, M = r.M;
  intoChordOut(() => {
    while (r.next < r.to && r.t0 + r.next * r.q < now + .3) { const k = r.next, T = r.t0 + k * r.q, one = ((k % M.m) + M.m) % M.m === 0; if (T > now - .02) { if (DRUM.on && M.m === 4) beatDrum(T, k + 400, r.q, .8); if (SONGS.metro) woodBlock(T, one, DRUM.on && M.m === 4 ? .6 : .9); } r.next++; }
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
  sgSay((pre || '') + 'Play ' + G.map(e => '<b>' + sgPretty(e.nm) + '</b> with ' + (two ? (e.hand === 'rh' ? 'right' : 'left') + ' ' : '') + 'finger ' + e.f).join(' and ') + '.');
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
const sgLevel = () => { const S = sgSong(), w = sgNow(); return 'Book ' + SG_BOOKS[SONGS.book].id + ', ' + S.t + (w.hand === 'all' && !w.id ? '' : ', ' + w.name.toLowerCase()) + ', key of ' + sgPretty(sgNames(S)[SONGS.pc]) + (S.minor ? ' minor' : ''); };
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
  sgEl('sgOptions').innerHTML = row('Piano', 'piano', SONGS.piano) + ((sgSong().m || 4) === 4 ? row('Drums', 'drums', DRUM.on) : '') + row('Metronome', 'metro', SONGS.metro) + row('Listen with the microphone', 'mic', SONGS.mic) + '<button type="button" class="id-plain" data-sgopt="kb:1">' + (window.kbConnected ? 'Keyboard connected' : 'Connect keyboard') + '</button>';
}
function sgSheet(v){
  const s = sgEl('sgSheet'); if (!s) return; s.hidden = !v; sgEl('sgShade').hidden = v !== 'learn'; s.classList.toggle('tall', v === 'learn'); document.documentElement.classList.toggle('lpp-open', v === 'learn'); sgEl('sgSheetT').textContent = v === 'learn' ? 'Learn' : 'Options';
  sgEl('sgLearn').hidden = v !== 'learn'; sgEl('sgOptions').hidden = v !== 'opts'; if (v === 'learn') sgLearn(); if (v === 'opts') sgOpts();
  sgEl('sgOpt').setAttribute('aria-expanded', String(v === 'opts')); sgEl('sgLearnB').setAttribute('aria-expanded', String(v === 'learn'));
}
document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('#sgLand [data-sgsong]'); if (c) { const [b, n] = c.dataset.sgsong.split(':').map(Number); sgOpen(b, n); } });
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
{ let w = 0, T = 0; addEventListener('resize', () => { if (location.hash !== '#songplay' || innerWidth === w) return; w = innerWidth; clearTimeout(T); T = setTimeout(() => { sgStaff(); sgKb(); sgFit(); }, 80); }); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (location.hash === '#songplay') sgStaff(); });
if (!sgEl('libSongs').hidden) sgEnter();
try { renderMenu(); } catch (e) {}
