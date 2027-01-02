// ===== The 30-day challenge (Bryant, Dec 30) =====
// "We're going to take level one from each section and break it up into a 30-day plan that should take no more than 15
// minutes." And: "like a track. So like a path that they can follow. It will take them through each of the sections
// without them having to click every single section."
// Then: "six different tracks for each student's level ... one, 2 3 4 5 6". Track 3 is level 3 of every section.
// Only what the app already has. Each day is a short list of the track's level, in Home's order: Warm Up, Listen, Read,
// Play. Start opens the first one; a slim bar at the bottom says where you are, Next opens the one after it and Back the
// one before it (Bryant: "we don't have the freedom to go back to a previous lesson or ... exercise"), so nobody has to
// find a section. Any day's exercise can be opened again from the list; going back never takes a tick away.
// And it is a mode (Bryant, the same day: "you should stay in the challenge mode unless you decide to leave"): while it
// is on, a section's own back and close buttons return to the day's list, not to all the lessons. It ends with the x on
// the bar, "Leave the challenge", or Back from the challenge page. Days done are kept on this device per student and track (ch30:), like the stars.
(() => {
  const q = s => document.querySelector(s);
  // click a section's own level button, so each exercise opens exactly as it does from its section
  const tap = sel => () => { const b = q(sel); if (b) b.click(); return !!b; };
  const video = id => () => { fsVidOpen(id); return true; };
  const STEPS = { warm: ['Warm Up', '#7fd98c'], listen: ['Listen', '#f5c542'], read: ['Read', '#c58cf0'], play: ['Play', '#ff8f70'] };

  // A track is a level. Sections with numbered levels use that number; where a section counts by key, level 1 is C and
  // each level is the next stop on its key path; songs come from the same Milestone. A game with fewer levels stays on its
  // last one. Lesson videos exist for level 1 only in the Warm-Up Zone, so higher tracks warm up with games instead.
  const KEYS = [[0, 'C'], [5, 'F'], [10, 'B♭'], [3, 'E♭'], [8, 'A♭'], [1, 'D♭']]; // the key path: up in fourths
  const GAMES = { fn: 'Finger Numbers', wf: 'Which Finger?', al: 'Musical Alphabet', fm: 'Fill the Measure', ab: 'Add the Beats', ct: 'Compose a Tune', ls: 'Lines and Spaces' };
  const SEQ = [['pairPracCard', 'Two chords back and forth'], ['arpSeqCard', 'Up the scale'], ['arpFifthCard', 'One five one'], ['arpFourCard', 'One four one'], ['invPracCard', 'Inversions of one chord'], ['invPracCard', 'Inversions of one chord']];
  const RHYTHM = { tapr: ['Tap the rhythm', 'tplv', 'ten rhythms', 5], addb: ['Add the beats', 'ablv', 'ten questions', 3], cnt: ['Write the counts', 'ctlv', 'ten measures', 5], hear: ['Hear the rhythm', 'rhlv', 'ten measures', 5] };
  const SONG1 = { hcb: 'Hot Cross Buns', step: 'Step Up, Step Down', echo: 'Echo', mary: 'Mary Had a Little Lamb', rain: 'Raindrops', bells: 'Big Bells', clair: 'Au Clair de la Lune', lull: 'Lullaby', march: 'Marching', hop: 'Hopscotch', engine: 'Engine Engine Number 9' };
  const SLOTS = Object.keys(SONG1); // the eleven songs of a track, in the order the days use them
  const sequence = id => () => { const e = [...document.querySelectorAll('#libArp select')].find(x => [...x.options].some(o => o.value === id)); if (!e) return false; e.value = id; e.dispatchEvent(new Event('change', { bubbles: true })); return true; };

  // [step, name, what to do, minutes, section's address, how it opens]. A video's minutes are its real length, rounded up;
  // the rest are estimates for one session.
  function build(n){
    const i = n - 1, [pc, key] = KEYS[i], lv = 'Level ' + n;
    const hand = i < 4 ? 'right hand' : 'left hand';
    const game = (id, min) => { const k = Math.min(i, (id === 'ls' ? 4 : GM_GAMES.find(g => g.id === id).levels.length) - 1); return ['warm', GAMES[id], 'Game, level ' + (k + 1), min || 3, 'first', () => { gmOpen(id, k); return true; }]; };
    const rhythm = k => { const [name, attr, much, min] = RHYTHM[k]; return ['read', name, lv + ': ' + much, min, 'rhythm', tap('[data-' + attr + '="' + i + '"]')]; };
    const notes = (track, min) => ['read', 'Note Reading: ' + track, lv + ': one round', min, 'notes', tap('[data-go="' + track + '"][data-lv="' + i + '"]')];
    const onKey = (step, name, what, min, sec, attr, kattr, type) => [step, name, what, min, sec, tap('[' + attr + '="' + type + '"][' + kattr + '="' + pc + '"]')];
    const scale = what => onKey('play', key + ' major scale', what, 4, 'library', 'data-pathtype', 'data-pathkey', 0);
    const arp = what => onKey('play', key + ' major arpeggio', what, 4, 'arps', 'data-pathtype', 'data-pathkey', 16);
    const lick = what => ['listen', 'Impro Lick #1', 'Key of ' + ['C', 'D♭', 'D', 'E♭', 'E', 'F'][i] + ': ' + what, 4, 'improv', tap('[data-imlick="0:' + i + '"]')];
    const clip = (step, name, id, min, sec) => [step, name, 'Watch the lesson', min, sec, video(id)];
    const X = {
      // Warm Up
      v11: ['warm', 'Feet, seat and fingertips', 'Watch lesson 1.1', 2, 'first', video('l1')],
      v12: ['warm', 'Finding your fingertips', 'Watch lesson 1.2', 2, 'first', video('l2')],
      v13: ['warm', 'The one note exercise', 'Watch lesson 1.3', 3, 'first', video('l3')],
      v14: ['warm', 'Breath and the chromatic scale', 'Watch lesson 1.4', 4, 'first', video('l4')],
      v15: ['warm', 'Playing with the drums', 'Watch lesson 1.5', 5, 'first', video('l5')],
      nk: ['warm', 'Name the Key', lv + ': ' + NK_LEVELS[i].t, 2, 'first', tap('[data-nklv="' + i + '"]')],
      fn: game('fn'), wf: game('wf'), al: game('al'), fm: game('fm'), ab: game('ab'), ct: game('ct'), ls: game('ls'),
      one: ['warm', 'One Note', lv + ', ' + hand + ': practice, then play slow', 5, 'first', tap('[data-fslv="one:' + i + '"]')],
      int: ['warm', 'Intervals, fingers 1 and 2', lv + ', ' + hand + ': practice, then play slow', 5, 'first', tap('[data-fslv="int:' + i + '"]')],
      disc: ['warm', 'Discovery Mode', 'Play notes and see their names', 3, 'discovery', () => true],
      // Listen
      el: ['listen', 'Ear Training: Listen', lv + ': hear a note, name it', 3, 'ear', tap('[data-earmode="listen"][data-earlv="' + i + '"]')],
      es: ['listen', 'Ear Training: Sing', lv + ': see it, sing it', 4, 'ear', tap('[data-earmode="sing"][data-earlv="' + i + '"]')],
      ep: ['listen', 'Play it back', lv + ': five short tunes by ear', 5, 'ear', tap('[data-earmode="play"][data-earlv="' + i + '"]')],
      pbass: onKey('listen', 'Bass line and drums', 'Key of ' + key + ': play your own notes over it', 4, 'progressions', 'data-pgopen', 'data-pgkey', 0),
      proot: onKey('listen', 'Root Progression', 'Key of ' + key, 4, 'progressions', 'data-pgopen', 'data-pgkey', 1),
      p145: ['listen', ['One, four, five', 'Pop', '50s doo-wop', 'How Great Is Our God', 'Major 2-5-1', 'Minor 2-5-1'][i], 'Progression ' + n + ', in C', 4, 'progressions', tap('[data-pgopen="' + (n + 1) + '"][data-pgkey="0"]')],
      ivr: clip('listen', 'Impro Lick #1: right hand', 'impro-1-right', 6, 'improv'),
      ivl: clip('listen', 'Impro Lick #1: left hand', 'impro-1-left', 7, 'improv'),
      ivs: clip('listen', 'Impro Lick #1: slow it down', 'impro-1-slow', 2, 'improv'),
      ivk: clip('listen', 'Impro Lick #1: all 12 keys', 'impro-1-keys', 2, 'improv'),
      ivb: clip('listen', 'Impro Lick #1: the bassline', 'impro-1-bass', 2, 'improv'),
      lickr: lick('practice the right hand'), lickl: lick('practice the left hand'), lick: lick('both hands'),
      call: ['listen', 'Answer the call', 'Hear a measure, play it back', 4, 'improv', () => { imOpen({ mode: 'call', pc: i }); return true; }],
      jam: ['listen', 'Your turn', 'Four notes, your own ideas', 4, 'improv', () => { imOpen({ mode: 'jam', pc: i }); return true; }],
      // Read
      nn: notes('notes', 2), ni: notes('intervals', 3), nc: notes('chords', 3),
      tapr: rhythm('tapr'), addb: rhythm('addb'), cnt: rhythm('cnt'), hear: rhythm('hear'),
      path: ['read', 'Understanding the Path', lv + ': ' + ['minor seconds', 'major seconds', 'minor thirds', 'thirds make triads', 'seventh chords', 'diminished'][i], 3, 'path', () => { const b = document.querySelectorAll('#upLevels .lcard[data-upopen]')[i]; if (!b) return false; if (b.getAttribute('aria-expanded') !== 'true') b.click(); b.scrollIntoView({ block: 'center' }); return true; }],
      // Play
      scr: scale('Learn it with your right hand'), scl: scale('Learn it with your left hand'), scb: scale('Both hands, slow'),
      chord: onKey('play', key + ' major chords', 'The Path of Chords: the first two chords', 5, 'paths', 'data-tptype', 'data-tpkey', 0),
      arr: arp('Right hand'), arl: arp('Left hand'), arb: arp('Both hands, slow'),
      seq: ['play', 'Sequences by scale', SEQ[i][1] + ', in C', 4, 'arpeggios', sequence(SEQ[i][0])],
    };
    // the songs: Track 1 is the whole of Milestone 1A; the others take two or three from each book of their Milestone
    SLOTS.forEach((k, s) => {
      const b = n === 1 ? 0 : i * 5 + s % 5, at = n === 1 ? SG_BOOKS[0].songs.findIndex(x => x.t === SONG1[k]) : Math.floor(s / 5);
      const name = SG_BOOKS[b].songs[at].t, book = n + 'ABCDE'[b % 5];
      X[k] = ['play', name, 'Milestone ' + book + (n === 1 ? (k === 'engine' ? ': hands take turns, slow' : ': practice, then play slow') : ': practice it slowly'), k === 'engine' ? 5 : 4, 'songs', () => { sgOpen(b, at); return true; }];
    });
    // the chords lessons are 1.1 to 1.4; Tracks 5 and 6 take the two minor scale lessons instead
    if (n <= 4) {
      const L = IM_LESSONS[i];
      X.dorev = ['play', L.t, 'Watch chords lesson ' + L.n, [9, 12, 10, 6][i], 'paths', video('opa-1-' + n)];
      X.dore = ['play', L.t, 'Practice it in C', 5, 'paths', tap('#tpLand [data-imlick="' + n + ':0"]')];
    } else {
      const name = n === 5 ? 'Natural minor' : 'Melodic minor', t = HOUSES.findIndex(h => h.name === name);
      X.dorev = ['play', n === 5 ? 'C minor' : 'C melodic minor', 'Watch the lesson', n === 5 ? 9 : 10, 'library', video(n === 5 ? 'c-minor' : 'c-melodic-minor')];
      X.dore = ['play', 'C ' + name.toLowerCase() + ' scale', 'Practice it', 5, 'library', tap('[data-pathtype="' + t + '"][data-pathkey="0"]')];
    }
    // no level 2 lesson videos in the Warm-Up Zone: the first five days warm up with the track's own games
    if (n > 1) Object.assign(X, { v11: X.fn, v12: X.wf, v13: X.al, v14: X.fm, v15: X.one });
    return X;
  }

  const DAYS = [
    'v11 nk el nn hcb', 'v12 es ni step', 'v13 pbass addb echo', 'v14 proot nc mary', 'v15 el path rain',
    'fn ep nn scr', 'nk el nn engine', 'wf p145 addb scl', 'one el nn bells', 'fn ivr lickr nn',
    'al es ni clair', 'fm el tapr scb', 'nk ivl lickl nn', 'ab ep path arr', 'nk nn dorev',
    'int ni dore', 'ct proot nc lull', 'nk p145 cnt arl', 'ivs ivk lick ni scb', 'ls ivb lick addb',
    'al el nc arb', 'nk el hear chord', 'disc call nc seq', 'al pbass path march', 'fm ep nn hop',
    'ct jam nn bells', 'nk proot hear scb', 'nk tapr addb dore', 'wf ep nc arb', 'nk lick engine scb',
  ].map(s => s.split(' '));
  const WEEKS = [[0, 'Week 1: find your way'], [7, 'Week 2: build your hands'], [14, 'Week 3: put chords under it'], [21, 'Week 4: make it yours'], [28, 'The finish']];
  const WIND = [0, 1, 2, 1, 0, -1, -2, -1];
  const who = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me';
  const trackKey = () => 'ch30track:' + who();
  const track = () => { try { const n = Number(localStorage.getItem(trackKey())); return n >= 1 && n <= 6 ? n : 1; } catch (e) { return 1; } };
  const setTrack = n => { try { localStorage.setItem(trackKey(), String(n)); } catch (e) {} };
  const made = {};
  const items = n => made[n] || (made[n] = build(n));
  // Track 2's chords lesson runs 11:23, so that day leaves its reading round out to stay inside 15 minutes
  const list = (n, d) => n === 2 && d === 14 ? DAYS[d].filter(k => k !== 'nn') : DAYS[d];
  const mins = (n, d) => list(n, d).reduce((t, k) => t + items(n)[k][3], 0);
  const key = (n, d) => 'ch30:' + who() + ':' + (n > 1 ? 't' + n + '.' : '') + (d + 1);
  const bits = (n, d) => { try { return Number(localStorage.getItem(key(n, d))) || 0; } catch (e) { return 0; } };
  const done = (n, d) => { const full = (1 << list(n, d).length) - 1; return (bits(n, d) & full) === full; };
  const mark = (n, d, i) => { if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return; try { localStorage.setItem(key(n, d), String(bits(n, d) | (1 << i))); } catch (e) {} };
  const today = n => { const d = DAYS.findIndex((x, i) => !done(n, i)); return d < 0 ? DAYS.length - 1 : d; };
  const count = n => DAYS.filter((x, i) => done(n, i)).length;

  // ----- the page: today's list, then the track of 30 days -----
  let shown = null; // the day whose list is open; null is today's
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function render(){
    const host = q('#chBody'); if (!host) return;
    const T = track(), X = items(T), t = today(T), d = shown == null ? t : shown, n = count(T), b = bits(T, d), day = list(T, d), first = day.findIndex((k, i) => !(b & (1 << i)));
    const go = done(T, d) ? 'Do day ' + (d + 1) + ' again' : b ? 'Keep going' : 'Start day ' + (d + 1);
    const rows = day.map((k, i) => { const [step, name, what, m] = X[k], got = b & (1 << i), S = STEPS[step];
      return '<li><button type="button" class="ch-item' + (got ? ' got' : '') + '" data-chgo="' + d + ':' + i + '" style="--c:' + S[1] + '"><span class="ch-mark">' + (got ? TICK : i + 1) + '</span><span class="ch-txt"><small>' + S[0] + '</small><b>' + name + '</b><span>' + what + '</span></span><span class="ch-min">' + m + ' min</span></button></li>'; }).join('');
    const tracks = [1, 2, 3, 4, 5, 6].map(k => { const c = count(k); return '<button type="button" class="ch-tr' + (k === T ? ' on' : '') + '" data-chtrack="' + k + '" aria-pressed="' + (k === T) + '" aria-label="Track ' + k + ', ' + c + ' of 30 days done"><b>' + k + '</b><small>' + (c ? c + '/30' : 'Level ' + k) + '</small></button>'; }).join('');
    let road = '';
    WEEKS.forEach(([from, title], w) => {
      const to = w + 1 < WEEKS.length ? WEEKS[w + 1][0] : DAYS.length;
      road += '<h3 class="ch-week">' + title + '</h3><ol class="ch-road">';
      // the road winds: each stop sits a little left or right of the last, with the line drawn back to it
      for (let i = from; i < to; i++) { const x = WIND[i % 8], dx = i > from ? (x - WIND[(i - 1) % 8]) * 42 : 0; road += '<li style="--x:' + x + ';--len:' + Math.hypot(dx, 72).toFixed(1) + 'px;--turn:' + (-Math.atan2(dx, 72) * 180 / Math.PI).toFixed(1) + 'deg"><button type="button" class="ch-stop' + (done(T, i) ? ' got' : '') + (i === t ? ' now' : '') + (i === d ? ' on' : '') + '" data-chday="' + i + '" aria-label="Day ' + (i + 1) + ', ' + mins(T, i) + ' minutes' + (done(T, i) ? ', done' : i === t ? ', you are here' : '') + '">' + (done(T, i) ? TICK : i + 1) + '</button>' + (i === t ? '<em>You are here</em>' : '') + '</li>'; }
      road += '</ol>';
    });
    host.innerHTML = '<header class="ch-head"><h2>Your 30-day path</h2><p>15 minutes a day or less. One step after the other.</p></header>' +
      '<div class="ch-tracks" role="group" aria-label="Pick your track"><p>Pick your track</p><div>' + tracks + '</div></div>' +
      '<div class="ch-prog"><div class="ch-bar" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="' + n + '"><i style="width:' + (n / 30 * 100) + '%"></i></div><p class="ch-count">Track ' + T + ': ' + n + ' of 30 days done</p></div>' +
      '<section class="ch-card" id="chCard"><div class="ch-top"><b>Day ' + (d + 1) + '</b><span>About ' + mins(T, d) + ' min</span></div>' +
      (done(T, d) ? '<p class="ch-won">Day ' + (d + 1) + ' is done. ' + (n === 30 ? 'You finished all 30. Look how far you came.' : 'Well played.') + '</p>' : '') +
      '<ol class="ch-list">' + rows + '</ol>' + (b ? '<p class="ch-tip">Tap any exercise to practice it again. Your progress stays.</p>' : '') + '<button type="button" class="ch-start" data-chgo="' + d + ':' + Math.max(0, first) + '">' + go + '</button>' +
      (shown != null && shown !== t ? '<button type="button" class="ch-back" data-chday="' + t + '">Back to day ' + (t + 1) + '</button>' : '') +
      (run ? '<button type="button" class="ch-back" data-chleave>Leave the challenge</button>' : '') + '</section>' +
      '<section class="ch-track" aria-label="All 30 days">' + road + '</section>';
  }
  // the button on Home says where you are
  function home(){ const a = q('#hmChal span'); if (!a) return; const T = track(), any = DAYS.some((x, i) => bits(T, i)); a.textContent = !any ? '30-Day' : count(T) === 30 ? 'Done' : 'Day ' + (today(T) + 1); a.parentNode.setAttribute('aria-label', '30-Day Challenge' + (!any ? '' : count(T) === 30 ? ', done' : ', day ' + (today(T) + 1))); }

  // ----- following the path: one exercise after the other -----
  let run = null; // { t, d, i }: the track, the day, the exercise
  try { run = JSON.parse(sessionStorage.getItem('chRun')); if (!run || !(run.t >= 1 && run.t <= 6) || !DAYS[run.d] || !list(run.t, run.d)[run.i]) run = null; } catch (e) { run = null; }
  const keep = () => { try { if (run) sessionStorage.setItem('chRun', JSON.stringify(run)); else sessionStorage.removeItem('chRun'); } catch (e) {} };
  // shut what the last exercise had open
  function clean(){
    try { fsVidClose(); } catch (e) {}
    try { if (FS.open) fsClose(); } catch (e) {}
    try { if (GM.run) gmStop(); } catch (e) {}
    try { if (NK.run) nkStop(); } catch (e) {}
    try { if (LPP.run) lppStop(true); } catch (e) {}
    try { stopAllSound(); } catch (e) {}
    try { if (window.lastShown) opaSectionLevels(window.lastShown); } catch (e) {}
  }
  let turn = 0;
  function open(t, d, i){
    run = { t, d, i }; keep(); setTrack(t); shown = d; clean(); bar();
    const [, , , , sec, how] = items(t)[list(t, d)[i]], mine = ++turn;
    // Always set out from the challenge page, as from the list, so an exercise opens the same way by any road, and the
    // phone's own Back has the list behind it.
    const start = () => {
      if (mine !== turn || !run) return;
      go(sec);
      // the section draws itself first; a level button that isn't there yet is tried again for a moment
      let tries = 0;
      const attempt = () => { if (mine !== turn || !run) return; let ok = false; try { ok = how(); } catch (e) {} if (!ok && ++tries < 20) setTimeout(attempt, 150); else setTimeout(() => { if (mine === turn && run) { run.at = location.hash; run.sec = '#' + sec; keep(); } }, 600); };
      setTimeout(attempt, 120);
    };
    if (location.hash === '#challenge') start();
    else { addEventListener('hashchange', () => setTimeout(start, 30), { once: true }); location.replace('#challenge'); }
  }
  // the day's list, still in the challenge
  function plan(){
    turn++; if (run) { setTrack(run.t); shown = run.d; delete run.at; keep(); }
    clean(); go('challenge'); home();
  }
  function bar(){
    let el = q('#chRun');
    if (!run) { if (el) el.remove(); document.documentElement.classList.remove('ch-on'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'chRun'; document.body.appendChild(el); }
    document.documentElement.classList.add('ch-on');
    const day = list(run.t, run.d), last = run.i === day.length - 1, x = items(run.t)[day[run.i]];
    // an exercise already ticked just says Next; Back runs on into the day before
    const got = bits(run.t, run.d) & (1 << run.i), first = !run.i && !run.d;
    el.innerHTML = '<button type="button" class="ch-x" data-chstop aria-label="Stop following the challenge">&times;</button><button type="button" class="ch-where" data-chplan aria-label="See today\'s list"><small><span class="ch-trk">Track ' + run.t + ' · </span>Day ' + (run.d + 1) + ' · ' + (run.i + 1) + ' of ' + day.length + '</small><b>' + x[1] + '</b></button><button type="button" class="ch-prev" data-chprev aria-label="Previous exercise"' + (first ? ' disabled' : '') + '><svg width="9" height="15" viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Back</span></button><button type="button" class="ch-next" data-chnext>' + (last ? 'Finish day' : got ? 'Next' : 'Done, next') + '</button>';
  }
  function next(){
    if (!run) return;
    const { t, d, i } = run; mark(t, d, i);
    if (i + 1 < list(t, d).length) return open(t, d, i + 1);
    clean(); run = null; keep(); bar(); setTrack(t); shown = d; go('challenge'); home();
  }
  // back one exercise, without ticking or unticking anything
  function prev(){
    if (!run) return;
    const { t, d, i } = run;
    if (i > 0) open(t, d, i - 1);
    else if (d > 0) open(t, d - 1, list(t, d - 1).length - 1);
  }
  function stop(){ turn++; run = null; shown = null; keep(); bar(); if (location.hash === '#challenge') render(); }
  // a finished round or video lights the Next button
  const ready = () => { const b = q('#chRun .ch-next'); if (b) b.classList.add('ready'); };
  const saved = window.opaRoundSave;
  if (saved) window.opaRoundSave = function(){ ready(); return saved.apply(this, arguments); };
  const vid = q('#fsVPlay'); if (vid) vid.addEventListener('ended', ready);

  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-chgo],[data-chday],[data-chtrack],[data-chnext],[data-chprev],[data-chplan],[data-chstop],[data-chleave],#hmChal'); if (!t) return;
    if (t.id === 'hmChal') { shown = null; return; }
    if (t.dataset.chgo) { const [d, i] = t.dataset.chgo.split(':').map(Number); open(track(), d, i); }
    else if (t.dataset.chtrack) { setTrack(Number(t.dataset.chtrack)); shown = null; render(); home(); const b = q('.ch-tr.on'); if (b) b.focus({ preventScroll: true }); }
    else if (t.dataset.chday) { shown = Number(t.dataset.chday); render(); const c = q('#chCard'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    else if (t.hasAttribute('data-chnext')) next();
    else if (t.hasAttribute('data-chprev')) prev();
    else if (t.hasAttribute('data-chplan')) plan();
    else if (t.hasAttribute('data-chleave')) { stop(); go('home'); }
    else stop();
  });
  // Challenge mode: a tap on the app's own back, home or close button comes back to the day's list. Only a person's tap
  // counts, so the app's own tidying up (which clicks some of these) runs as ever.
  const OUT = '.navbar .nav-back,.navbar .nav-home,#fsClose,#fsShade,#lppClose,#ngBack,#rhBack,#ctBack,#abBack,#tpBack,#earBack,[data-gmall]';
  window.addEventListener('click', e => {
    if (!run || !e.isTrusted || !e.target.closest) return;
    const b = e.target.closest(OUT); if (!b) return;
    if (b.closest('#libChallenge')) { stop(); return; } // back from the challenge page: leaving it
    e.preventDefault(); e.stopImmediatePropagation(); plan();
  }, true);
  // the phone's or browser's own Back, out of an exercise: the same place
  addEventListener('hashchange', () => {
    const h = location.hash;
    if (run && run.at && h !== run.at && (h === '' || h === '#home' || h === run.sec || h.startsWith('#step-'))) { turn++; delete run.at; keep(); clean(); location.replace('#challenge'); }
  });
  addEventListener('hashchange', home);
  window.opaChal = { render, home, days: DAYS, list, items, minutes: mins };
  home(); bar();
  if (location.hash === '#challenge') route();
})();
