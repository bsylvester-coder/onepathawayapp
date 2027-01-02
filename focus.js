// ===== Just the music (Bryant, Dec 28) =====
// "All the settings ... should like move out of the way ... you should only see the Sheet Music": the moment Practice or
// Play starts, the screen is the music, big, with a red Stop at the bottom (and Pause while it plays) and a Piano button
// that brings the keys up when they're wanted. Stop brings everything back.
// Nothing is moved or rebuilt: the parts to keep are marked, everything around them is hidden, and the boxes that held
// them step aside (display: contents), so each section's own code and buttons work as before.
const OPAF = window.OPAF = { a: null, kb: false, was: null, y: 0, lastY: 0, practice: false, marked: [], on: false };
const ofEl = id => document.getElementById(id), ofShown = id => { const e = ofEl(id); return !!e && !e.closest('[hidden]'); };
const ofHas = e => !!e && !!e.children.length;
const ofText = (e, or) => (e && [...e.childNodes].map(n => n.textContent).join(' ').replace(/\s+/g, ' ').trim()) || or || '';
// what stays on top of the music: the count, the confetti, the sign-in screens and the piano connection windows
const OF_OVER = '#countBig,.cele-canvas,.cele-banner,.opa-gate,.opa-intro,.float-win,.ble-sheet,.opa-aswait,#opaFocusBar,#opaFocusTop,#chRun,#opaAsk';

// One entry for each place with Practice or Play. token: what is running (a new one means a new round just started);
// view: its page is still up; result: the round is over and its score or next step is showing.
const OF_WAYS = [
  { id: 'songs', // The Path of Songs
    token: () => window.SONGS && SONGS.run || null, view: () => location.hash === '#songplay', result: () => ofHas(ofEl('sgActs')),
    practice: () => SONGS.run.kind === 'wait', title: () => SG_BOOKS[SONGS.book].songs[SONGS.n].t,
    keep: () => ({ info: ['sgStepNow'], staff: ['sgStaff'], after: ['sgFeed', 'sgActs'], kbd: ['sgKb'] }),
    tabs: () => ({ learn: null, practice: ofEl('sgPracB'), play: ofEl('sgPlay') }),
    kbSave: () => SONGS.kb, kbSet: v => sgPiano(v), kbBack: was => sgPiano(!!was),
    redraw: () => { SONGS.atLine = -1; sgStaff(); sgKb(); },
    stop: () => { sgStop(true); SONGS.done = null; SONGS.lit = {}; sgSay(''); sgAct(''); sgRender(); } },
  { id: 'firststeps', // Book 1A's songs and the First Steps exercises
    token: () => typeof FS !== 'undefined' && FS.run && FS.run.kind !== 'learn' ? FS.run : null, view: () => FS.open && !fsAway(), result: () => ofHas(ofEl('fsActions')),
    practice: () => FS.run.kind === 'wait', title: () => ofText(ofEl('fsName')),
    keep: () => ({ info: ['fsSay', 'fsCount'], staff: ['fsStaff'], after: ['fsFeed', 'fsActions'], kbd: ['fsKb'] }),
    kbSave: () => FS.kb, kbSet: v => { if (FS.ex === 'song') FS.kb = v; fsKbShow(true); fsKb(); }, kbBack: was => { FS.kb = was; if (FS.open) fsPop(); },
    redraw: () => { if (FS.open && !ofEl('fsRun').hidden) { fsMusic(); fsKb(); } },
    stop: () => { fsStop(); fsFeed(''); } },
  { id: 'improv', // The Path of Improvisation
    token: () => window.IMP && IMP.run && IMP.run.kind !== 'hear' ? IMP.run : null, view: () => location.hash === '#lickplay', result: () => ofHas(ofEl('imActs')),
    practice: () => IMP.run.kind === 'wait', title: () => imLick().t,
    keep: () => ({ info: ['imStepNow'], staff: ['imStaff'], after: ['imFeed', 'imActs'], kbd: ['imKb'] }),
    tabs: () => ({ learn: null, practice: ofEl('imPracB'), play: ofEl('imPlay') }),
    redraw: () => { if (!IMP.run || imShown(IMP.run)) imStaff(); imKb(); },
    stop: () => { imStop(true); IMP.done = null; imSay(''); imAct(''); imRender(); } },
  { id: 'steps', // Learn, Practice, Play on the scales and The Path of Chords
    token: () => typeof LPP !== 'undefined' && LPP.run || null, view: () => !lppViewHidden(), result: () => !ofEl('lppRun').hidden && ofHas(ofEl('lppActions')),
    practice: () => LPP.run.kind === 'wait', title: () => ofText(ofEl('lppRunName')).replace(/^(Practice|Play in time): /, ''),
    keep: () => ({ info: ['lppCountIn'], staff: [LPP.cm ? 'tpStaff' : 'bothStaff'], after: ['lppFeed', 'lppActions'], kbd: [LPP.cm ? 'tpKb' : 'bothKb'] }),
    tabs: () => ofTabs('#lppCard', 'data-lpptab'),
    redraw: () => { if (!LPP.cm) renderRhythmKb(); lppPageLight(); },
    stop: () => { lppStop(true); LPP.tab = null; LPP.page = false; LPP.shown = null; ofEl('lppRun').hidden = true; lppRender(); lppPageLight(); } },
  { id: 'scale', // the big Play on a scale page
    token: () => typeof playing !== 'undefined' && playing ? loopInfo || true : null, view: () => !ofEl('practiceView').hidden, result: () => false,
    practice: () => false, title: () => lppTitle(),
    keep: () => ({ info: [], staff: ['bothStaff'], after: [], kbd: ['bothKb'] }),
    redraw: () => renderRhythmKb(),
    stop: () => stopPlayback() },
  { id: 'chords', // the chords and arpeggios that are written out under a scale
    card: null,
    token(){ const p = typeof chordNow !== 'undefined' ? chordNow : null; return p && p !== PG && p !== TPA && p !== window.SONGS && p !== window.IMP && p.card && p.card.querySelector('.seq-staff') ? (this.card = p.card).id + ':' + p.gen : null; },
    view(){ return !!this.card && !this.card.closest('[hidden]'); }, result: () => false,
    practice: () => arppAlive() && ARPP.run.kind === 'wait', title(){ return ofText(this.card.querySelector('h2,h3,.group-title')); },
    kbFirst: () => arppAlive() && !window.kbConnected, // Practice and Play on Sequences without a keyboard use the screen keys
    keep(){ return { info: [], staff: [this.card.querySelector('.seq-staff')], after: [this.card.querySelector('.arp-now'), this.card.querySelector('#arppSay')], kbd: [this.card.querySelector('.kbox .kb')] }; },
    tabs: () => arppAlive() ? ofTabs('#arppTabs', 'data-arpptab') : null,
    stop: () => stopChordPlayer() },
  { id: 'progressions',
    token: () => typeof chordNow !== 'undefined' && chordNow === PG ? 'pg' + PG.gen : null, view: () => location.hash === '#progplay', result: () => false,
    practice: () => !!(PGP.run && PGP.run.kind === 'wait'), title: () => ofText(ofEl('pgNavTitle'), 'Progressions'),
    kbFirst: () => !!PGP.run && !window.kbConnected, // Practice and Play without a keyboard are played on the screen keys
    tabs: () => ofTabs('#pgpTabs', 'data-pgptab'),
    keep: () => ({ info: ofEl('pgStaff').hidden ? [] : ['pgJam'], staff: [ofEl('pgStaff').hidden ? 'pgJam' : 'pgStaff'], after: ['pgNow', 'pgpSay'], kbd: ['pgKb'] }),
    stop: () => { pgStop(); ofEl('pgPlay').innerHTML = '&#9654; Play'; if (pgJamOn()) pgRender(); } },
  { id: 'path', // Play on The Path of Chords
    token: () => typeof chordNow !== 'undefined' && chordNow === TPA ? 'tp' + TPA.gen : null, view: () => location.hash === '#pathplay', result: () => false,
    practice: () => false, title: () => 'The Path of Chords',
    keep: () => ({ info: [], staff: ['tpStaff'], after: ['tpNow'], kbd: ['tpKb'] }),
    stop: () => tpaStop() },
  { id: 'notes', // Note Reading: the question and its answers are what's kept
    token: () => typeof NG !== 'undefined' && NG.on ? 'ng' : null, view: () => ofShown('ngBoardWrap'), result: () => !ofEl('ngEnd').hidden,
    practice: () => !NG.timed, title: () => ofText(ofEl('ngLevel'), 'Note Reading'),
    keep: () => ({ info: [], staff: ['ngBoardWrap'], after: [], kbd: [] }),
    pause: () => ngPause(!NG.paused), paused: () => !!NG.paused,
    stop: () => { if (NG.on) { ngStop(); ngRender(); ofEl('ngStart').hidden = false; ofEl('ngFeed').textContent = ''; } } }
];

// Bryant (Jan 1): "you should be able to click perform at the top and also learn at the top, even when you're inside an
// exercise, and it should bring you right there". The music-only view puts the page's own Learn, Practice and Play away, so
// it shows the three at its top; each one presses the page's button.
function ofTabs(box, attr){
  const at = k => document.querySelector(box + ' [' + attr + '="' + k + '"]');
  return at('practice') ? { learn: at('learn'), practice: at('practice'), play: at('play') } : null;
}
// Which of the three is on: the one the page has chosen, so that Learn's listen-along doesn't read as Play
function ofCur(a){
  const t = a.tabs && a.tabs();
  return (t && ['learn', 'practice', 'play'].find(k => t[k] && t[k].getAttribute('aria-selected') === 'true')) || (OPAF.practice ? 'practice' : 'play');
}
function ofMode(k){
  const a = OPAF.a; if (!a || !a.tabs) return;
  if (k === ofCur(a) && a.token() != null) return; // already there
  const t = a.tabs(); if (!t) return;
  ofStop();
  if (t[k]) t[k].click();
  if (k === 'learn') window.scrollTo(0, 0);
  ofTick();
}
function ofModes(a){
  const top = ofEl('opaFocusTop'), t = a.tabs && a.tabs(); if (!t) return;
  const row = document.createElement('div'); row.className = 'ofm'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Learn, Practice, Play');
  [['learn', 'Learn'], ['practice', 'Practice'], ['play', 'Play']].forEach(([k, name]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.ofm = k; b.textContent = name;
    b.addEventListener('click', () => ofMode(k)); row.appendChild(b);
  });
  // the three say which one you're in, so the word beside the title isn't needed too (Bryant, Jan 1)
  top.classList.add('has-ofm'); top.appendChild(row);
}
function ofBar(){
  let bar = ofEl('opaFocusBar'); if (bar) return bar;
  const top = document.createElement('div'); top.id = 'opaFocusTop'; top.setAttribute('aria-live', 'polite'); document.body.prepend(top);
  bar = document.createElement('div'); bar.id = 'opaFocusBar';
  bar.innerHTML = '<button type="button" id="opaFocusPause"></button><button type="button" id="opaFocusStop"></button>' +
    '<button type="button" id="opaFocusKb" aria-pressed="false"><svg viewBox="0 0 32 24" aria-hidden="true"><rect x="1.2" y="1.2" width="29.6" height="21.6" rx="3.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M11 13v9M21 13v9" stroke="currentColor" stroke-width="2"/><path d="M8.6 1.5h4.8v11.3a1.2 1.2 0 0 1-1.2 1.2H9.8a1.2 1.2 0 0 1-1.2-1.2zM18.6 1.5h4.8v11.3a1.2 1.2 0 0 1-1.2 1.2h-2.4a1.2 1.2 0 0 1-1.2-1.2z" fill="currentColor"/></svg><span>Piano</span></button>';
  document.body.appendChild(bar);
  ofEl('opaFocusStop').addEventListener('click', ofStop);
  ofEl('opaFocusPause').addEventListener('click', ofPause);
  ofEl('opaFocusKb').addEventListener('click', () => ofKeys(!OPAF.kb));
  return bar;
}
function ofUnmark(){ OPAF.marked.forEach(([e, c]) => e.classList.remove(c)); OPAF.marked = []; }
function ofMark(e, c){ if (!e.classList.contains(c)) { e.classList.add(c); OPAF.marked.push([e, c]); } }
// mark what stays, the boxes around it, and everything else
function ofArrange(a){
  const k = a.keep(), found = {};
  Object.entries(k).forEach(([role, list]) => { found[role] = list.map(x => typeof x === 'string' ? ofEl(x) : x).filter(Boolean); });
  if (!found.staff.length) return false;
  ofUnmark(); ofBar();
  const keep = Object.values(found).flat(), path = new Set();
  keep.forEach(e => { for (let p = e.parentElement; p; p = p.parentElement) { path.add(p); if (p === document.body) break; } });
  Object.entries(found).forEach(([role, list]) => list.forEach(e => { if (!path.has(e)) { ofMark(e, 'opa-keep'); ofMark(e, 'opa-' + role); } }));
  path.forEach(p => { if (p !== document.body) ofMark(p, 'opa-path'); [...p.children].forEach(c => { if (!path.has(c) && !keep.includes(c) && !c.matches(OF_OVER)) ofMark(c, 'opa-away'); }); });
  return true;
}
function ofEnter(a){
  if (!a.view()) return;
  if (OPAF.a && OPAF.a !== a) ofExit();
  const first = !OPAF.a, practice = !!a.practice();
  if (first) { OPAF.y = OPAF.lastY; OPAF.kb = a.kbFirst ? !!a.kbFirst() : false; OPAF.was = a.kbSave ? a.kbSave() : null; }
  if (!ofArrange(a)) { if (!first) ofExit(); return; }
  OPAF.a = a; OPAF.on = true; OPAF.practice = practice;
  const html = document.documentElement; html.classList.add('opa-focus'); html.classList.toggle('opa-kb', OPAF.kb); html.classList.toggle('opa-practice', practice);
  const top = ofEl('opaFocusTop'), mode = practice ? 'Practice' : 'Play';
  top.classList.remove('has-ofm'); top.innerHTML = '<b></b><span></span>'; top.firstChild.textContent = mode; top.children[1].textContent = a.title();
  ofModes(a);
  window.scrollTo(0, 0);
  if (first && a.kbSet) a.kbSet(false);
  if (a.redraw) a.redraw();
  ofPaint();
}
function ofExit(){
  const a = OPAF.a; if (!a) return;
  OPAF.a = null; OPAF.on = false;
  const html = document.documentElement; html.classList.remove('opa-focus', 'opa-kb', 'opa-paused', 'opa-practice');
  ofUnmark();
  try { if (window.opaPaused) opaPause(false); } catch (e) {}
  try { if (a.kbBack) a.kbBack(OPAF.was); if (a.redraw) a.redraw(); } catch (e) {}
  try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  window.scrollTo(0, OPAF.y);
}
// the bar says what can be done now: Pause and Stop while it runs, Done once the round is over
function ofPaint(){
  const a = OPAF.a; if (!a) return;
  const running = a.token() != null, paused = a.paused ? a.paused() : !!window.opaPaused;
  // the way can change without leaving the view (Practice to Play inside a Note Reading level)
  const practice = !!a.practice();
  if (running && practice !== OPAF.practice) { OPAF.practice = practice; document.documentElement.classList.toggle('opa-practice', practice); const t = ofEl('opaFocusTop'); if (t.firstChild) t.firstChild.textContent = practice ? 'Practice' : 'Play'; }
  ofEl('opaFocusTop').querySelectorAll('[data-ofm]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ofm === ofCur(a))));
  const pause = ofEl('opaFocusPause'), stop = ofEl('opaFocusStop'), kb = ofEl('opaFocusKb');
  const set = (b, h) => { if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } };
  // Bryant (Dec 28): "when you're in practice and play mode, you should be able to stop it and even pause it"
  pause.hidden = !running;
  set(pause, paused ? (OPAF.practice ? '&#9654; Resume' : '&#9654; Play') : '&#10074;&#10074; Pause');
  set(stop, running ? '&#9632; Stop' : 'Done');
  kb.hidden = !a.keep().kbd.length;
  kb.setAttribute('aria-pressed', String(OPAF.kb)); kb.setAttribute('aria-label', OPAF.kb ? 'Hide the piano' : 'Show the piano');
  document.documentElement.classList.toggle('opa-paused', paused);
}
function ofStop(){
  const a = OPAF.a; if (!a) return;
  // stop first, then let the clock go again, so nothing that was waiting sounds in between
  try { a.stop(); } catch (e) { console.error(e); }
  a.seen = a.token();
  ofExit();
}
function ofPause(){
  const a = OPAF.a; if (!a) return;
  if (a.pause) a.pause(); else opaPause(!window.opaPaused);
  ofPaint();
}
function ofKeys(on){
  const a = OPAF.a; if (!a) return;
  OPAF.kb = on; document.documentElement.classList.toggle('opa-kb', on);
  if (a.kbSet) a.kbSet(on);
  // the keys size themselves to the screen, so they're drawn again once they're on it
  window.dispatchEvent(new Event('resize'));
  if (a.redraw) a.redraw();
  ofPaint();
}
function ofTick(){
  let start = null;
  for (const a of OF_WAYS) {
    let t = null; try { t = a.token(); } catch (e) {}
    if (t != null && t !== a.seen) start = start || a;
    a.seen = t;
  }
  if (start) { ofEnter(start); return; }
  const a = OPAF.a; if (!a) return;
  let still = false; try { still = a.view() && (a.token() != null || a.result()); } catch (e) {}
  if (!still) ofExit(); else ofPaint();
}
setInterval(ofTick, 100);
// right after a tap, so the settings are gone before the eye gets to them
document.addEventListener('pointerdown', () => { if (!OPAF.a) OPAF.lastY = window.scrollY; }, { capture: true, passive: true });
document.addEventListener('click', () => setTimeout(ofTick, 0));
window.addEventListener('hashchange', () => setTimeout(ofTick, 0));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && OPAF.a) { e.stopPropagation(); ofStop(); } }, true);
{ let q = 0; window.addEventListener('resize', e => { if (!OPAF.a || !e.isTrusted) return; clearTimeout(q); q = setTimeout(() => { if (OPAF.a && OPAF.a.redraw) OPAF.a.redraw(); }, 150); }); }
