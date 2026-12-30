// ===== The 30-day challenge (Bryant, Dec 30) =====
// "We're going to take level one from each section and break it up into a 30-day plan that should take no more than 15
// minutes." And: "like a track. So like a path that they can follow. It will take them through each of the sections
// without them having to click every single section."
// Only what the app already has. Each day is a short list of level 1 exercises, in Home's order: Warm Up, Listen, Read,
// Play. Start opens the first one; a slim bar at the bottom says where you are and Next opens the one after it, so
// nobody has to find a section. Days done are kept on this device per student (ch30:), like the stars.
(() => {
  const q = s => document.querySelector(s);
  // click a section's own level button, so each exercise opens exactly as it does from its section
  const tap = sel => () => { const b = q(sel); if (b) b.click(); return !!b; };
  const video = id => () => { fsVidOpen(id); return true; };
  const game = id => () => { gmOpen(id, 0); return true; };
  const song = title => () => { const i = SG_BOOKS[0].songs.findIndex(s => s.t === title); if (i < 0) return false; sgOpen(0, i); return true; };
  const STEPS = { warm: ['Warm Up', '#7fd98c'], listen: ['Listen', '#f5c542'], read: ['Read', '#c58cf0'], play: ['Play', '#ff8f70'] };

  // [step, name, what to do, minutes, section's address, how it opens]. A video's minutes are its real length, rounded up;
  // the rest are estimates for one round at a beginner's pace.
  const X = {
    // Warm Up
    v11: ['warm', 'Feet, seat and fingertips', 'Watch lesson 1.1', 2, 'first', video('l1')],
    v12: ['warm', 'Finding your fingertips', 'Watch lesson 1.2', 2, 'first', video('l2')],
    v13: ['warm', 'The one note exercise', 'Watch lesson 1.3', 3, 'first', video('l3')],
    v14: ['warm', 'Breath and the chromatic scale', 'Watch lesson 1.4', 4, 'first', video('l4')],
    v15: ['warm', 'Playing with the drums', 'Watch lesson 1.5', 5, 'first', video('l5')],
    nk: ['warm', 'Name the Key', 'Level 1: C, D and E', 2, 'first', tap('[data-nklv="0"]')],
    fn: ['warm', 'Finger Numbers', 'Game, level 1', 3, 'first', game('fn')],
    wf: ['warm', 'Which Finger?', 'Game, level 1', 3, 'first', game('wf')],
    al: ['warm', 'Musical Alphabet', 'Game, level 1', 3, 'first', game('al')],
    fm: ['warm', 'Fill the Measure', 'Game, level 1', 3, 'first', game('fm')],
    ab: ['warm', 'Add the Beats', 'Game, level 1', 3, 'first', game('ab')],
    ct: ['warm', 'Compose a Tune', 'Game, level 1', 3, 'first', game('ct')],
    ls: ['warm', 'Lines and Spaces', 'Game, level 1', 3, 'first', game('ls')],
    one: ['warm', 'One Note', 'Level 1, right hand: practice, then play slow', 5, 'first', tap('[data-fslv="one:0"]')],
    int: ['warm', 'Intervals, fingers 1 and 2', 'Level 1, right hand: practice, then play slow', 5, 'first', tap('[data-fslv="int:0"]')],
    disc: ['warm', 'Discovery Mode', 'Play notes and see their names', 3, 'discovery', () => true],
    // Listen
    el: ['listen', 'Ear Training: Listen', 'Level 1: hear a note, name it', 3, 'ear', tap('[data-earmode="listen"][data-earlv="0"]')],
    es: ['listen', 'Ear Training: Sing', 'Level 1: see it, sing it', 4, 'ear', tap('[data-earmode="sing"][data-earlv="0"]')],
    ep: ['listen', 'Play it back', 'Level 1: five short tunes by ear', 5, 'ear', tap('[data-earmode="play"][data-earlv="0"]')],
    pbass: ['listen', 'Bass line and drums', 'Key of C: play your own notes over it', 4, 'progressions', tap('[data-pgopen="0"][data-pgkey="0"]')],
    proot: ['listen', 'Root Progression', 'Key of C', 4, 'progressions', tap('[data-pgopen="1"][data-pgkey="0"]')],
    p145: ['listen', 'One, four, five', 'Key of C', 4, 'progressions', tap('[data-pgopen="2"][data-pgkey="0"]')],
    ivr: ['listen', 'Impro Lick #1: right hand', 'Watch the lesson', 6, 'improv', video('impro-1-right')],
    ivl: ['listen', 'Impro Lick #1: left hand', 'Watch the lesson', 7, 'improv', video('impro-1-left')],
    ivs: ['listen', 'Impro Lick #1: slow it down', 'Watch the lesson', 2, 'improv', video('impro-1-slow')],
    ivk: ['listen', 'Impro Lick #1: all 12 keys', 'Watch the lesson', 2, 'improv', video('impro-1-keys')],
    ivb: ['listen', 'Impro Lick #1: the bassline', 'Watch the lesson', 2, 'improv', video('impro-1-bass')],
    lickr: ['listen', 'Impro Lick #1', 'Key of C: practice the right hand', 4, 'improv', tap('[data-imlick="0:0"]')],
    lickl: ['listen', 'Impro Lick #1', 'Key of C: practice the left hand', 4, 'improv', tap('[data-imlick="0:0"]')],
    lick: ['listen', 'Impro Lick #1', 'Key of C: both hands', 4, 'improv', tap('[data-imlick="0:0"]')],
    call: ['listen', 'Answer the call', 'Hear a measure, play it back', 4, 'improv', tap('#imLand [data-immode="call"]')],
    jam: ['listen', 'Your turn', 'Four notes, your own ideas', 4, 'improv', tap('#imLand [data-immode="jam"]')],
    // Read
    nn: ['read', 'Note Reading: notes', 'Level 1: one round', 2, 'notes', tap('[data-go="notes"][data-lv="0"]')],
    ni: ['read', 'Note Reading: intervals', 'Level 1: one round', 3, 'notes', tap('[data-go="intervals"][data-lv="0"]')],
    nc: ['read', 'Note Reading: chords', 'Level 1: one round', 3, 'notes', tap('[data-go="chords"][data-lv="0"]')],
    tapr: ['read', 'Tap the rhythm', 'Level 1: ten rhythms', 5, 'rhythm', tap('[data-tplv="0"]')],
    addb: ['read', 'Add the beats', 'Level 1: ten questions', 3, 'rhythm', tap('[data-ablv="0"]')],
    cnt: ['read', 'Write the counts', 'Level 1: ten measures', 5, 'rhythm', tap('[data-ctlv="0"]')],
    hear: ['read', 'Hear the rhythm', 'Level 1: ten measures', 5, 'rhythm', tap('[data-rhlv="0"]')],
    path: ['read', 'Understanding the Path', 'Level 1: minor seconds', 3, 'path', () => { const b = q('#upLevels [data-upopen]'); if (!b) return false; if (b.getAttribute('aria-expanded') !== 'true') b.click(); return true; }],
    // Play
    hcb: ['play', 'Hot Cross Buns', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Hot Cross Buns')],
    step: ['play', 'Step Up, Step Down', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Step Up, Step Down')],
    echo: ['play', 'Echo', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Echo')],
    mary: ['play', 'Mary Had a Little Lamb', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Mary Had a Little Lamb')],
    rain: ['play', 'Raindrops', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Raindrops')],
    bells: ['play', 'Big Bells', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Big Bells')],
    clair: ['play', 'Au Clair de la Lune', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Au Clair de la Lune')],
    lull: ['play', 'Lullaby', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Lullaby')],
    march: ['play', 'Marching', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Marching')],
    hop: ['play', 'Hopscotch', 'Milestone 1A: practice, then play slow', 4, 'songs', song('Hopscotch')],
    engine: ['play', 'Engine Engine Number 9', 'Milestone 1A: hands take turns, slow', 5, 'songs', song('Engine Engine Number 9')],
    scr: ['play', 'C major scale', 'Learn it with your right hand', 4, 'library', tap('[data-pathtype="0"][data-pathkey="0"]')],
    scl: ['play', 'C major scale', 'Learn it with your left hand', 4, 'library', tap('[data-pathtype="0"][data-pathkey="0"]')],
    scb: ['play', 'C major scale', 'Both hands, slow', 4, 'library', tap('[data-pathtype="0"][data-pathkey="0"]')],
    dorev: ['play', 'Do Re', 'Watch chords lesson 1.1', 9, 'paths', video('opa-1-1')],
    dore: ['play', 'Do Re', 'Practice it in C', 5, 'paths', tap('#tpLand [data-imlick="1:0"]')],
    chord: ['play', 'C major chords', 'The Path of Chords: the first two chords', 5, 'paths', tap('[data-tptype="0"][data-tpkey="0"]')],
    arr: ['play', 'C major arpeggio', 'Right hand', 4, 'arps', tap('[data-pathtype="16"][data-pathkey="0"]')],
    arl: ['play', 'C major arpeggio', 'Left hand', 4, 'arps', tap('[data-pathtype="16"][data-pathkey="0"]')],
    arb: ['play', 'C major arpeggio', 'Both hands, slow', 4, 'arps', tap('[data-pathtype="16"][data-pathkey="0"]')],
    seq: ['play', 'Sequences by scale', 'Two chords back and forth, in C', 4, 'arpeggios', () => true],
  };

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
  const mins = d => DAYS[d].reduce((t, k) => t + X[k][3], 0);

  const who = () => (typeof opaProfile !== 'undefined' && opaProfile) ? opaProfile.id : 'me';
  const key = d => 'ch30:' + who() + ':' + (d + 1);
  const bits = d => { try { return Number(localStorage.getItem(key(d))) || 0; } catch (e) { return 0; } };
  const full = d => (1 << DAYS[d].length) - 1;
  const done = d => (bits(d) & full(d)) === full(d);
  const mark = (d, i) => { if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return; try { localStorage.setItem(key(d), String(bits(d) | (1 << i))); } catch (e) {} };
  const today = () => { const d = DAYS.findIndex((x, i) => !done(i)); return d < 0 ? DAYS.length - 1 : d; };
  const count = () => DAYS.filter((x, i) => done(i)).length;

  // ----- the page: today's list, then the track of 30 days -----
  let shown = null; // the day whose list is open; null is today's
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function render(){
    const host = q('#chBody'); if (!host) return;
    const t = today(), d = shown == null ? t : shown, n = count(), b = bits(d), first = DAYS[d].findIndex((k, i) => !(b & (1 << i)));
    const go = done(d) ? 'Do day ' + (d + 1) + ' again' : b ? 'Keep going' : 'Start day ' + (d + 1);
    const list = DAYS[d].map((k, i) => { const [step, name, what, m] = X[k], got = b & (1 << i), S = STEPS[step];
      return '<li><button type="button" class="ch-item' + (got ? ' got' : '') + '" data-chgo="' + d + ':' + i + '" style="--c:' + S[1] + '"><span class="ch-mark">' + (got ? TICK : i + 1) + '</span><span class="ch-txt"><small>' + S[0] + '</small><b>' + name + '</b><span>' + what + '</span></span><span class="ch-min">' + m + ' min</span></button></li>'; }).join('');
    let track = '';
    WEEKS.forEach(([from, title], w) => {
      const to = w + 1 < WEEKS.length ? WEEKS[w + 1][0] : DAYS.length;
      track += '<h3 class="ch-week">' + title + '</h3><ol class="ch-road">';
      // the road winds: each stop sits a little left or right of the last, with the line drawn back to it
      for (let i = from; i < to; i++) { const x = WIND[i % 8], dx = i > from ? (x - WIND[(i - 1) % 8]) * 42 : 0; track += '<li style="--x:' + x + ';--len:' + Math.hypot(dx, 72).toFixed(1) + 'px;--turn:' + (-Math.atan2(dx, 72) * 180 / Math.PI).toFixed(1) + 'deg"><button type="button" class="ch-stop' + (done(i) ? ' got' : '') + (i === t ? ' now' : '') + (i === d ? ' on' : '') + '" data-chday="' + i + '" aria-label="Day ' + (i + 1) + ', ' + mins(i) + ' minutes' + (done(i) ? ', done' : i === t ? ', you are here' : '') + '">' + (done(i) ? TICK : i + 1) + '</button>' + (i === t ? '<em>You are here</em>' : '') + '</li>'; }
      track += '</ol>';
    });
    host.innerHTML = '<header class="ch-head"><h2>Your 30-day path</h2><p>15 minutes a day or less. One step after the other.</p>' +
      '<div class="ch-bar" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="' + n + '"><i style="width:' + (n / 30 * 100) + '%"></i></div><p class="ch-count">' + n + ' of 30 days done</p></header>' +
      '<section class="ch-card" id="chCard"><div class="ch-top"><b>Day ' + (d + 1) + '</b><span>About ' + mins(d) + ' min</span></div>' +
      (done(d) ? '<p class="ch-won">Day ' + (d + 1) + ' is done. ' + (n === 30 ? 'You finished all 30. Look how far you came.' : 'Well played.') + '</p>' : '') +
      '<ol class="ch-list">' + list + '</ol><button type="button" class="ch-start" data-chgo="' + d + ':' + Math.max(0, first) + '">' + go + '</button>' +
      (shown != null && shown !== t ? '<button type="button" class="ch-back" data-chday="' + t + '">Back to day ' + (t + 1) + '</button>' : '') + '</section>' +
      '<section class="ch-track" aria-label="All 30 days">' + track + '</section>';
  }
  // the button on Home says where you are
  function home(){ const a = q('#hmChal span'); if (!a) return; const any = DAYS.some((x, i) => bits(i)); a.textContent = !any ? '30-Day Challenge' : count() === 30 ? '30-Day Challenge · done' : '30-Day Challenge · Day ' + (today() + 1); }

  // ----- following the path: one exercise after the other -----
  let run = null; // { d, i }
  try { run = JSON.parse(sessionStorage.getItem('chRun')); if (!run || !DAYS[run.d] || !DAYS[run.d][run.i]) run = null; } catch (e) { run = null; }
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
  function open(d, i){
    run = { d, i }; keep(); clean();
    const [, , , , sec, how] = X[DAYS[d][i]], mine = ++turn;
    go(sec); bar();
    // the section draws itself first; a level button that isn't there yet is tried again for a moment
    let tries = 0;
    const attempt = () => { if (mine !== turn || !run) return; let ok = false; try { ok = how(); } catch (e) {} if (!ok && ++tries < 20) setTimeout(attempt, 150); };
    setTimeout(attempt, 120);
  }
  function bar(){
    let el = q('#chRun');
    if (!run) { if (el) el.remove(); document.documentElement.classList.remove('ch-on'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'chRun'; document.body.appendChild(el); }
    document.documentElement.classList.add('ch-on');
    const list = DAYS[run.d], last = run.i === list.length - 1, x = X[list[run.i]];
    el.innerHTML = '<button type="button" class="ch-x" data-chstop aria-label="Stop following the challenge">&times;</button><button type="button" class="ch-where" data-chplan aria-label="See today\'s list"><small>Day ' + (run.d + 1) + ' · ' + (run.i + 1) + ' of ' + list.length + '</small><b>' + x[1] + '</b></button><button type="button" class="ch-next" data-chnext>' + (last ? 'Finish day' : 'Done, next') + '</button>';
  }
  function next(){
    if (!run) return;
    const { d, i } = run; mark(d, i);
    if (i + 1 < DAYS[d].length) return open(d, i + 1);
    clean(); run = null; keep(); bar(); shown = d; go('challenge'); home();
  }
  function stop(){ turn++; run = null; keep(); bar(); }
  // a finished round or video lights the Next button
  const ready = () => { const b = q('#chRun .ch-next'); if (b) b.classList.add('ready'); };
  const saved = window.opaRoundSave;
  if (saved) window.opaRoundSave = function(){ ready(); return saved.apply(this, arguments); };
  const vid = q('#fsVPlay'); if (vid) vid.addEventListener('ended', ready);

  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-chgo],[data-chday],[data-chnext],[data-chplan],[data-chstop],#hmChal'); if (!t) return;
    if (t.id === 'hmChal') { shown = null; return; }
    if (t.dataset.chgo) { const [d, i] = t.dataset.chgo.split(':').map(Number); shown = null; open(d, i); }
    else if (t.dataset.chday) { shown = Number(t.dataset.chday); render(); const c = q('#chCard'); if (c) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
    else if (t.hasAttribute('data-chnext')) next();
    else if (t.hasAttribute('data-chplan')) { shown = run ? run.d : null; clean(); go('challenge'); }
    else stop();
  });
  addEventListener('hashchange', home);
  window.opaChal = { render, home, days: DAYS, items: X, minutes: mins };
  home(); bar();
  if (location.hash === '#challenge') route();
})();
