// What to practice before the next lesson, and messages between a student and the teacher (Bryant, Dec 24): "when they open up
// their account, it should show them what they need to complete before the next session", "based on our notes from our last
// meeting", and "a messaging section where they can send me a message". He looks over every list before a student sees it, and
// a family can read its own child's messages (his yes, Dec 24). The server decides who sees what (opa_mine*, opa_teach_*):
// this page only shows what it gets back. Until that server part is in place, none of this shows.
(() => {
const $ = id => document.getElementById(id), sb = () => opaSb;
const mk = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; };
const btn = (cls, text, fn, label) => { const b = mk('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; };
const svg = (d, w = 24) => { const s = document.createElement('span'); s.className = 'mi-svg'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; return s; };
const I = { talk: '<path d="M4 5.500h16v11H11l-4.500 3.500v-3.500H4z"/>', tick: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="3"/>', go: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>' };
// The sections a thing on the list can open, and the words that point to each. The first match wins.
const GO = [['first', 'Warm-Up Zone', /warm-?\s?up zone|first steps|finger numbers|which finger|musical alphabet|fill the measure|compose a tune|lines and spaces|add the beats|name the key/i], ['ear', 'Ear Training', /ear training|play it back|by ear|sing/i], ['notes', 'Note Reading', /note reading|note identification|interval|read(ing)? (the )?notes|chord drill/i],
  ['rhythm', 'Rhythm', /rhythm|count(ing)? (out )?loud|tap the/i], ['arps', 'The Path of Arpeggios', /arpeggio/i], ['progressions', 'Progressions', /progression|2-5-1|ii-v-i|circle of (fourths|fifths)/i], ['paths', 'The Path of Chords', /path of chords|chords?\b|triad|inversion/i], ['library', 'The Path of Scales', /scale|dorian|lydian|mixolydian|phrygian|locrian/i], ['discovery', 'Discovery Mode', /discover/i]];
const goName = id => (GO.find(g => g[0] === id) || [])[1];
const guess = t => /piano marvel|method book|binder|youtube/i.test(t) ? '' : (GO.find(g => g[2].test(t)) || [''])[0];
const newId = () => { const a = crypto.getRandomValues(new Uint8Array(8)); return [...a].map(n => 'abcdefghjkmnpqrstuvwxyz23456789'[n % 31]).join(''); };
const dayOf = d => new Date(d + 'T12:00:00'), day = d => dayOf(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const when = t => { const d = new Date(t), same = d.toDateString() === new Date().toDateString(), h = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); return same ? h : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + h; };
const ask = async (fn, a) => { try { const r = await sb().rpc(fn, a || {}); return r.error ? { fail: true, why: r.error.message || '' } : r.data; } catch (e) { return { fail: true, why: '' }; } };
const LOST = "That didn't go through. Check your connection and try again.";
// Messages stay out of the iPhone app until Apple has the right answers about them (its age rating and privacy questions ask).
const TALK_HERE = !OPA_IN_APP;

const css = mk('style'); css.textContent = `
.mi-home{display:flex;align-items:stretch;justify-content:center;gap:10px;width:min(640px,calc(100vw - 32px));justify-self:center;margin:0;box-sizing:border-box}
#libMenu{grid-template-columns:minmax(0,1fr)}
.mi-home[hidden]{display:none}
.mi-bar,.mi-talk{box-sizing:border-box;min-height:60px;border-radius:20px;background:#1d1c33;box-shadow:inset 0 0 0 1.5px rgba(217,180,106,.75),0 10px 26px -14px #000;color:#fff;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:transform .12s}
.mi-bar{flex:1;min-width:0;display:grid;grid-template-columns:44px minmax(0,1fr) 20px;align-items:center;gap:12px;padding:8px 14px 8px 10px}
.mi-bar:active,.mi-talk:active{transform:scale(.98)}
.mi-bar:focus-visible,.mi-talk:focus-visible,.mi button:focus-visible,.mi a:focus-visible{outline:3px solid #fff;outline-offset:2px}
.mi-bar b{display:block;font:700 15px/1.2 Montserrat,system-ui,sans-serif}.mi-bar small{display:block;margin-top:3px;font:500 13.5px/1.25 Montserrat,system-ui,sans-serif;color:rgba(236,236,241,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi-bar>.mi-svg{color:#d9b46a}
.mi-ring{position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font:800 13px/1 Montserrat,system-ui,sans-serif;color:#ffe39a;background:radial-gradient(closest-side,#1d1c33 77%,transparent 79%),conic-gradient(#ffd24d calc(var(--p,0)*1%),rgba(255,255,255,.16) 0)}
.mi-ring.all{background:#ffd24d;color:#1b1f4b}
.mi-talk{position:relative;flex:none;display:flex;align-items:center;gap:9px;padding:8px 16px;font:700 15px/1.2 Montserrat,system-ui,sans-serif}.mi-talk>.mi-svg{color:#d9b46a;display:grid}
.mi-n{display:inline-grid;place-items:center;box-sizing:border-box;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#e3132f;color:#fff;font:800 12.5px/1 Montserrat,system-ui,sans-serif}
.mi-talk .mi-n{position:absolute;right:-6px;top:-7px}
.mi-pip{position:fixed;z-index:9000;top:calc(max(8px,env(safe-area-inset-top,0px)) + 9px);display:grid;justify-items:center;gap:3px;min-width:52px;min-height:46px;color:#fff;font:600 11.5px/1 Montserrat,system-ui,sans-serif;text-decoration:none;text-shadow:0 1px 6px #0f1020;-webkit-tap-highlight-color:transparent}
.mi-pip[hidden]{display:none}.mi-pip>.mi-svg{display:grid;place-items:center;width:34px;height:34px;box-sizing:border-box;border-radius:50%;background:#1d1c33;box-shadow:inset 0 0 0 1.5px #d9b46a,0 4px 12px -4px rgba(0,0,0,.6);color:#d9b46a}
.mi-pip .mi-n{position:absolute;left:50%;top:-6px;margin-left:4px;min-width:19px;height:19px;padding:0 5px;font-size:11px;text-shadow:none}
.mi-pip:active{transform:scale(.95)}.mi-pip:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:12px}
@media (max-width:700px){html.mi-piped .lib-head-top{margin-top:54px}}
@media (max-width:480px){html.mi-piped body:has(#hmRoom:not([hidden]))>.opa-who-badge{max-width:22vw}}
@media (max-width:414px){html.mi-piped body:has(#hmRoom:not([hidden]))>.opa-who-badge b{display:none}}
@media (max-height:520px){.mi-bar,.mi-talk{min-height:46px;border-radius:16px;padding-top:4px;padding-bottom:4px}.mi-ring{width:36px;height:36px;font-size:12px}.mi-bar{grid-template-columns:36px minmax(0,1fr) 20px}}
.mi{font:500 16px/1.45 Montserrat,system-ui,sans-serif;color:var(--fg)}
.mi [hidden]{display:none!important}
.mi h2{margin:0;font:600 32px/1.1 "Cormorant Garamond",Georgia,serif;color:#fff}.mi h3{margin:0;font:700 17px/1.3 Montserrat,system-ui,sans-serif}.mi p{margin:0}
.mi-page{display:grid;gap:18px;max-width:680px;width:100%;margin:0 auto;box-sizing:border-box}
.mi-soft{color:var(--muted);font-size:14.5px}
.mi-note{padding:14px 16px;border-radius:16px;background:rgba(217,180,106,.13);box-shadow:inset 3px 0 0 #d9b46a;white-space:pre-wrap;overflow-wrap:anywhere}
.mi-items{display:grid;gap:10px;margin:0;padding:0;list-style:none}
.mi-it{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;padding:6px 12px 6px 6px;border-radius:18px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.mi button{font-family:inherit;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mi-tk{display:grid;grid-template-columns:44px minmax(0,1fr);align-items:center;gap:10px;min-height:52px;padding:4px;border:0;background:none;color:inherit;font-size:16.5px;font-weight:600;line-height:1.35;text-align:left;overflow-wrap:anywhere}
.mi-tk i{display:grid;place-items:center;width:32px;height:32px;margin:0 auto;box-sizing:border-box;border-radius:50%;border:2.5px solid rgba(255,227,154,.75);color:transparent;transition:background .15s,transform .2s}
.mi-tk[aria-checked=true] i{background:#ffd24d;border-color:#ffd24d;color:#1b1f4b;transform:scale(1.08)}
.mi-tk[aria-checked=true] span.t{color:rgba(236,236,241,.68);text-decoration:line-through;text-decoration-thickness:1.5px}
.mi-open{min-height:44px;padding:8px 14px;border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font-size:14px;font-weight:700;line-height:1.2}
@media (max-width:430px){.mi-it{gap:6px;padding-right:8px}.mi-tk{grid-template-columns:40px minmax(0,1fr);gap:6px;font-size:16px}}
.mi-main{min-height:52px;padding:12px 24px;border:0;border-radius:999px;background:linear-gradient(180deg,#ffd978,#f3b53f);color:#1b1533;font-size:16.5px;font-weight:800}
.mi-main:disabled,.mi-lite:disabled{opacity:.5;cursor:default}
.mi-lite{min-height:44px;padding:9px 18px;border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font-size:15px;font-weight:700}
.mi-red{color:#ff9d9d}
.mi-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.mi-yay{padding:16px;border-radius:18px;background:rgba(255,210,77,.14);display:grid;gap:12px;justify-items:start}
.mi-say{min-height:1.4em;font-size:14.5px}.mi-say.no{color:#ff9d9d}
.mi-log{display:grid;gap:10px;align-content:start;min-height:120px;max-height:52vh;overflow-y:auto;overscroll-behavior:contain;padding:4px 2px}
.mi-b{max-width:84%;justify-self:start;padding:10px 14px;border-radius:18px 18px 18px 5px;background:rgba(255,255,255,.1);white-space:pre-wrap;overflow-wrap:anywhere}
.mi-b.me{justify-self:end;border-radius:18px 18px 5px 18px;background:linear-gradient(120deg,#4a55a8,#6a5dd0);color:#fff}
.mi-b small{display:block;margin-top:4px;font-size:12.5px;color:rgba(255,255,255,.75)}
.mi textarea,.mi input[type=text],.mi input[type=date],.mi select{box-sizing:border-box;width:100%;padding:11px 14px;border:1px solid rgba(255,255,255,.2);border-radius:14px;background:rgba(255,255,255,.07);color:var(--fg);font:500 16px/1.4 Montserrat,system-ui,sans-serif}
.mi textarea{resize:vertical;min-height:52px}.mi select option{color:#111;background:#fff}
.mi textarea:focus-visible,.mi input:focus-visible,.mi select:focus-visible{outline:2px solid #ffd24d;outline-offset:1px}
.mi label{display:grid;gap:6px;font-size:14.5px;font-weight:600}
.mi-shade{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;overflow-y:auto;overscroll-behavior:contain;background:rgba(9,9,18,.74);padding:max(14px,env(safe-area-inset-top,0px)) 14px max(14px,env(safe-area-inset-bottom,0px))}
.mi-card{box-sizing:border-box;width:100%;max-width:560px;display:grid;gap:16px;padding:24px 20px;border-radius:26px;background:#191a2b;box-shadow:inset 0 0 0 1.5px rgba(217,180,106,.6),0 30px 70px -20px #000}
.mi-card.wide{max-width:720px}
.mi-top{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:10px;align-items:start}
.mi-x{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff}
.mi-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:999px;background:rgba(255,255,255,.08)}
.mi-tabs button{min-height:44px;border:0;border-radius:999px;background:none;color:#fff;font-size:15px;font-weight:700}.mi-tabs button[aria-selected=true]{background:#fff;color:#1b1f4b}
.mi-ed{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:10px;border-radius:16px;background:rgba(255,255,255,.05)}
.mi-ed textarea{grid-column:1/-1;min-height:48px}.mi-ed .mi-x{width:44px;height:44px}
.mi-tag{display:inline-block;margin-left:8px;padding:2px 9px;border-radius:999px;background:rgba(255,210,77,.18);color:#ffe39a;font-size:12.5px;font-weight:700}
.mi-tag.new{background:#e3132f;color:#fff}
.mi-in{display:grid;gap:8px}.mi-in button{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;width:100%;padding:12px 16px;border:0;border-radius:16px;background:rgba(255,255,255,.07);color:var(--fg);text-align:left}
.mi-in b{font-size:16px}.mi-in small{grid-column:1/-1;font-size:14px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi-sw{display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer}.mi-sw input{flex:none;width:22px;height:22px;margin:0;accent-color:#62c27e}
.mi label.mi-sw{display:flex}
@media (prefers-reduced-motion:reduce){.mi-bar,.mi-talk,.mi-tk i{transition:none}}`;
document.head.append(css);

// ===== the student =====
const M = { pid: null, d: null, n: 0, pop: false, seq: 0 };
const who = () => !opaUser || !opaProfile || opaTeacher || OPA_VIEW ? null : opaUser.code ? { p_session: opaCode.s } : { p_profile: opaProfile.id };
const box = $('hmMine'), page = $('libMine'), at = () => location.hash.slice(1), onHome = () => !$('libMenu').hidden;
const keep = () => { try { if (M.d && M.d.ok) localStorage.setItem('opaMine:' + M.pid, JSON.stringify(M.d)); else localStorage.removeItem('opaMine:' + M.pid); } catch (e) {} };
const left = l => l.items.filter(i => !l.done.includes(i.id));
const title = l => l.due && l.due >= iso(new Date()) ? 'Before ' + (l.due === iso(new Date()) ? 'today\'s lesson' : 'your lesson on ' + day(l.due)) : 'Before your next lesson';
let checking = null;
function check(){
  if (opaTeacher && opaUser && !opaUser.code && !OPA_VIEW) { M.pid = null; M.d = null; deskCheck(); if (at() === 'teacher' && !OPA_T) opaTeacherRender(); return; } // opened straight on the Students page: it can only fill once he's signed in
  const w = who(), pid = w && opaProfile.id;
  if (pid !== M.pid) { M.pid = pid; M.d = null; M.seq++; if (pid) try { M.d = JSON.parse(localStorage.getItem('opaMine:' + pid)); } catch (e) {} draw(); }
  if (!w || checking === pid) return;
  checking = pid; const seq = M.seq;
  ask('opa_mine', w).then(d => {
    if (checking === pid) checking = null; if (pid !== M.pid || seq !== M.seq || d.fail) return; // no answer: the last one stays, and a tick made meanwhile wins
    M.d = d.ok ? d : null; keep(); draw(); popMaybe();
  });
}
// Messages are on for every student (Bryant, Dec 24: "On for everyone") until the teacher switches one off. Then only what's already there shows.
const canTalk = () => TALK_HERE && !!M.d && (M.d.messages_on || !!M.d.talked);
function draw(){
  const d = M.d, l = d && d.list, talk = canTalk();
  if (!opaTeacher) {
    box.replaceChildren(); box.hidden = !l;
    if (l) {
      const go = left(l), n = l.items.length, ring = mk('span', 'mi-ring' + (go.length ? '' : ' all'), go.length ? (n - go.length) + '/' + n : svg(I.tick, 22)), a = mk('a', 'mi-bar', ring, mk('span', '', mk('b', '', title(l)), mk('small', '', go.length ? 'Next: ' + go[0].text : 'All done. Nice work!')), svg(I.go, 20));
      ring.style.setProperty('--p', (n - go.length) / n * 100); a.href = '#mylist'; a.setAttribute('aria-label', title(l) + '. ' + (n - go.length) + ' of ' + n + ' done.'); box.append(a);
    }
    place(); fit();
  }
  if (at() === 'mylist' && !opaTeacher) listPage();
}
// Bryant (Dec 24): "message your teacher. Just make it like a little icon ... next to the student's profile", with a short version of the words.
const pip = mk('a', 'mi-pip'), badge = $('opaWhoBadge'); pip.href = '#messages'; pip.id = 'hmTalk'; pip.hidden = true; document.body.append(pip);
function place(){
  const on = canTalk() && !opaTeacher && onHome() && !badge.hidden, n = on ? M.d.unread : 0;
  pip.hidden = !on; document.documentElement.classList.toggle('mi-piped', on); if (!on) return;
  pip.replaceChildren(svg(I.talk, 19), mk('span', '', 'Message'), ...(n ? [mk('span', 'mi-n', n > 99 ? '99+' : String(n))] : []));
  pip.setAttribute('aria-label', 'Message your teacher' + (n ? ', ' + n + ' new' : '')); beside();
}
function beside(){ const r = badge.getBoundingClientRect(); if (!pip.hidden && r.width && badge.parentNode === document.body) pip.style.right = document.documentElement.clientWidth - r.left + 6 + 'px'; }
new ResizeObserver(beside).observe(badge); addEventListener('resize', beside);
new MutationObserver(() => { if (pip.hidden === (canTalk() && !opaTeacher && onHome() && !badge.hidden)) { place(); fit(); } else beside(); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
function talkLink(words, n){ const a = mk('a', 'mi-talk', svg(I.talk, 24), mk('span', 'w', words), n ? mk('span', 'mi-n', n > 99 ? '99+' : String(n)) : null); a.href = '#messages'; a.setAttribute('aria-label', words + (n ? ', ' + n + ' new' : '')); return a; }
// Home fits the screen, and the path takes the height that is left: measure again when this comes or goes
let tall = null;
function fit(){ const h = (box.hidden ? 0 : box.offsetHeight) + (pip.hidden ? 0 : .5); if (h === tall || !onHome()) return; tall = h; hrLayout(); requestAnimationFrame(homeFit); }

// the list itself, on its page and on the card that opens with the app
function items(l, after, before){
  return mk('ul', 'mi-items', ...l.items.map((i, n) => {
    const on = l.done.includes(i.id), t = btn('mi-tk', '', () => tick(l, i, n, after)); t.append(mk('i', '', svg(I.tick, 20)), mk('span', 't', i.text)); t.setAttribute('role', 'checkbox'); t.setAttribute('aria-checked', on); t.dataset.item = i.id;
    return mk('li', 'mi-it', t, goName(i.go) ? btn('mi-open', 'Open', () => { if (before) before(); try { homeNote(60 + n); } catch (e) {} hrVisit(i.go); window.go(i.go); }, 'Open ' + goName(i.go)) : null);
  }));
}
async function tick(l, i, n, after){
  const w = who(), on = !l.done.includes(i.id); if (!w) return;
  l.done = on ? [...l.done, i.id] : l.done.filter(x => x !== i.id); M.seq++; const seq = M.seq;
  if (on) try { const S = [60, 62, 64, 65, 67, 69, 71, 72]; homeNote(S[(l.done.length - 1) % 8]); if (!left(l).length) [64, 67, 72, 76].forEach((m, k) => setTimeout(() => homeNote(m), 160 + k * 120)); } catch (e) {}
  keep(); draw(); after();
  const r = await ask('opa_mine_done', { p_list: l.id, p_item: i.id, p_on: on, ...w });
  if (r.fail || !r.ok) { l.done = on ? l.done.filter(x => x !== i.id) : [...l.done, i.id]; keep(); draw(); after(r.reason === 'list' ? 'Your teacher just changed this list. Here comes the new one.' : LOST); }
  if (seq === M.seq) { M.seq++; if (!r.fail) check(); }
}
const again = root => { const f = document.activeElement, id = f && root.contains(f) && f.dataset ? f.dataset.item : null; return () => { if (id) { const b = root.querySelector('[data-item="' + id + '"]'); if (b) b.focus({ preventScroll: true }); } }; };
const nav = t => { const n = $('libLesson').querySelector('.navbar').cloneNode(true); n.querySelectorAll('.opa-who-badge').forEach(b => b.remove()); if (!n.querySelector(':scope > span:empty')) n.append(mk('span')); n.querySelector('.nav-title').textContent = t; return n; };
let said = '';
function listPage(msg){
  if (msg !== undefined) said = msg || '';
  const l = M.d && M.d.list, back = again(page), card = mk('section', 'card path-sec mi mi-page');
  if (!l) card.append(mk('h2', '', 'Your list comes after your lesson'), mk('p', 'mi-soft', opaUser ? 'Your teacher picks what will move you forward next, and it shows up right here.' : 'Sign in to see your list.'));
  else {
    const go = left(l);
    card.append(mk('h2', '', title(l)), l.note ? mk('p', 'mi-note', l.note) : mk('p', 'mi-soft', 'A little each day takes your playing to the next level.'), items(l, m => listPage(m)));
    if (!go.length) card.append(mk('div', 'mi-yay', mk('h3', '', "That's your whole list!"), mk('p', '', "You're ready for your lesson. Play something you love, just for fun."), TALK_HERE && M.d.messages_on ? btn('mi-lite', 'Tell your teacher how it went', () => { T.text = T.text || 'I finished my list!'; window.go('messages'); }) : null));
    const s = mk('p', 'mi-say' + (said ? ' no' : ''), said); s.setAttribute('role', 'status'); card.append(s);
  }
  if (canTalk() && at() === 'mylist') { const a = talkLink('Message', M.d.unread); a.style.justifySelf = 'start'; card.append(a); }
  swap(card, 'My list'); back();
}
function swap(card, name){ const bar = page.querySelector('.navbar'), y = scrollY; if (bar && bar.dataset.for === name) { [...page.children].slice(1).forEach(c => c.remove()); page.append(card); } else { const n = nav(name); n.dataset.for = name; const b = $('opaWhoBadge'); if (page.contains(b)) document.body.append(b); page.replaceChildren(n, card); opaWhoPlace(); } scrollTo(0, y); }

// Opening the app shows the list: after the intro, on Home, once each time, while there's something left on it.
function opened(){ M.pop = true; setTimeout(popMaybe, 700); }
function popMaybe(){
  const l = M.d && M.d.list, html = document.documentElement;
  if (!M.pop || !l || checking || !onHome() || html.classList.contains('gated') || html.classList.contains('intro-on') || $('opaLive') || document.querySelector('.mi-shade')) return;
  M.pop = false; if (!left(l).length) return;
  const card = mk('div', 'mi mi-card'), s = shade(card, title(l));
  const show = m => { const k = M.d && M.d.list; if (!k) { s.close(); return; } const back = again(card), go = left(k).length;
    card.replaceChildren(mk('div', 'mi-top', mk('h2', '', title(k)), btn('mi-x', svg(I.x, 22), s.close, 'Close')), ...(k.note ? [mk('p', 'mi-note', k.note)] : []), items(k, show, s.close), ...(m ? [mk('p', 'mi-say no', m)] : []), btn('mi-main', go ? "Let's play" : 'Done!', s.close)); back(); };
  show(); card.tabIndex = -1; card.style.outline = 'none'; card.focus({ preventScroll: true });
}
function shade(card, label, onclose){
  const was = document.activeElement, s = mk('div', 'mi-shade', card), close = () => { if (!s.isConnected) return; s.remove(); document.removeEventListener('keydown', key, true); document.documentElement.style.overflow = ''; if (was && was.isConnected) was.focus({ preventScroll: true }); if (onclose) onclose(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { const f = [...card.querySelectorAll('button,a[href],input,textarea,select')].filter(x => !x.disabled && x.offsetParent), a = document.activeElement; if (!f.length) return; if (!card.contains(a) || (e.shiftKey ? a === f[0] : a === f.at(-1))) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } } };
  s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', label); document.body.append(s); document.addEventListener('keydown', key, true); document.documentElement.style.overflow = 'hidden'; return { el: s, close };
}

// ===== a conversation, for both sides =====
const T = { text: '' };
// o: { me: 'student' | 'teacher', name, load(): the conversation, send(text), can(), hint, starts: [words], foot }
function talk(o){
  const log = mk('div', 'mi-log'), say = mk('p', 'mi-say'), t = mk('textarea'), b = btn('mi-main', 'Send', send), off = mk('p', 'mi-soft'), starts = mk('div', 'mi-row', ...(o.starts || []).map(x => btn('mi-lite', x, () => { t.value = x; T.text = x; t.focus(); }))), form = mk('div', 'mi-page', starts, mk('label', '', o.label, t), mk('div', 'mi-row', b), say);
  log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Messages'); log.tabIndex = 0; say.setAttribute('role', 'status'); t.rows = 3; t.maxLength = 2000; t.placeholder = o.hint; t.value = o.keep ? T.text : ''; if (o.keep) t.addEventListener('input', () => { T.text = t.value; });
  let last = '', busy = false, gone = false;
  const show = d => { const L = d.messages || [], key = JSON.stringify([L.map(m => [m.id, m.seen]), d.messages_on]); if (key === last) return; last = key; const low = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
    log.replaceChildren(...(L.length ? L.map(m => { const me = m.mine === (o.me === 'teacher'); return mk('div', 'mi-b' + (me ? ' me' : ''), m.body, mk('small', '', when(m.at) + (me ? m.seen ? ' · Read' : ' · Sent' : ''))); }) : [mk('p', 'mi-soft', o.empty)])); if (low || key) log.scrollTop = log.scrollHeight;
    starts.hidden = L.length > 0 || !o.starts; const can = o.me === 'teacher' || d.messages_on !== false; form.hidden = !can; off.hidden = can; off.textContent = 'Messages are off for now. Talk with your teacher at your next lesson.'; };
  const say1 = (x, no) => { say.textContent = x; say.classList.toggle('no', !!no); };
  async function load(){ if (gone) return; const d = await o.load(); if (gone) return; if (d.fail || !d.ok) { if (!last) log.replaceChildren(mk('p', 'mi-soft', "Messages couldn't be loaded just now. Check your connection.")); return; } show(d); }
  async function send(){ const x = t.value.trim(); if (busy) return; if (!x) { t.focus(); return; } busy = b.disabled = true; say1('Sending...');
    const r = await o.send(x); busy = b.disabled = false; if (gone) return;
    if (r.fail || !r.ok) { say1(r.reason === 'wait' ? "That's a lot of messages. Take a break, then try again in a few minutes." : r.reason === 'off' ? 'Messages were just turned off.' : r.reason === 'length' ? 'That message is too long.' : LOST, true); return; }
    t.value = T.text = ''; say1(o.sent || 'Sent.'); load(); }
  const clock = setInterval(() => { if (!log.isConnected) stop(); else if (document.visibilityState === 'visible') load(); }, 15000), stop = () => { gone = true; clearInterval(clock); };
  load(); return { els: [log, off, form], stop, load };
}
let live = null, liveFor = '';
function talkPage(){
  const w = who(), key = opaTeacher ? 'desk' : w && M.d && TALK_HERE ? M.pid : 'none:' + !!opaUser;
  if (key === 'desk') { if (live) live.stop(); live = null; liveFor = key; inbox(); return; }
  if (key === liveFor && page.querySelector('.mi-log')) return;
  if (live) live.stop(); live = null; liveFor = key; const card = mk('section', 'card path-sec mi mi-page');
  if (key.startsWith('none')) card.append(mk('h2', '', 'Messages'), mk('p', 'mi-soft', !opaUser ? 'Sign in to write to your teacher.' : !TALK_HERE ? 'To write to your teacher, open One Path Away in your web browser.' : 'Messages come with lessons at Durham Music Academy.'));
  else {
    live = talk({ me: 'student', keep: true, label: 'Your message', hint: 'Ask a question, or share a win', starts: ['I finished my list!', "I'm stuck on ", 'Can you show me again?'], empty: "Stuck on something, or proud of something? Tell your teacher. You don't have to wait for your next lesson.", sent: 'Sent. Your answer shows up right here.',
      load: async () => { const d = await ask('opa_mine_talk', w); if (d.ok && M.d && M.d.unread) { M.d.unread = 0; keep(); draw(); } return d; },
      send: async x => { const r = await ask('opa_mine_send', { p_body: x, ...w }); if (r.ok) try { sb().functions.invoke('message-note', { body: {} }).catch(() => {}); } catch (e) {} return r; } });
    const help = mk('p', 'mi-soft', "Your teacher reads these. So can anyone who uses your family's sign-in. Something not right? Email ", Object.assign(mk('a', '', 'support@durhammusicacademy.com'), { href: 'mailto:support@durhammusicacademy.com', style: 'color:inherit' }), '.');
    card.append(mk('h2', '', 'Message your teacher'), ...live.els, help);
  }
  swap(card, 'Messages');
}

// ===== the teacher =====
const D = { all: null, at: 0, open: null, box: 0 };
async function deskCheck(){
  const d = await ask('opa_teach_all'); if (!opaTeacher) return; if (!Array.isArray(d)) { box.hidden = true; fit(); return; }
  D.all = d; const n = groups().reduce((a, g) => a + g.unread, 0); D.box = n;
  if (!OPA_VIEW) { const a = mk('a', 'mi-talk', svg(I.tick, 24), mk('span', '', 'Practice lists')); a.href = '#teacher'; box.replaceChildren(a, talkLink('Messages', n)); box.hidden = false; fit(); }
  tags(); if (at() === 'messages') inbox();
}
// one row for each student: sign-ins that the server knows are one student come together
function groups(){ const by = {}; (D.all || []).forEach(x => { const k = x.learner || x.profile, g = by[k] || (by[k] = { ...x, profiles: [] }); g.profiles.push(x.profile); }); return Object.values(by); }
const kid = pid => (OPA_T || []).find(s => s.pids.includes(pid));
async function names(){ if (!D.names) { const r = await sb().from('opa_profiles').select('id,email,username'); if (r.error) return {}; D.names = {}; r.data.forEach(p => { D.names[p.id] = p; }); } return D.names; }
const onNow = () => { const n = groups().filter(g => !g.messages_on).length; return mk('p', 'mi-soft', 'Every student who takes lessons can write to you' + (n ? ', except the ' + n + ' you switched off' : '') + '. To switch one off, open the student on the Students page, tap Messages, and untick "can write to me".'); };
async function inbox(){
  const nm = await names(); if (at() !== 'messages' || !opaTeacher) return;
  const L = groups().filter(g => g.last).sort((a, b) => (b.unread > 0) - (a.unread > 0) || b.last.at.localeCompare(a.last.at)), key = JSON.stringify([L.map(g => [g.last, g.unread]), groups().filter(g => g.messages_on).length]); if (page.dataset.key === key && page.querySelector('.mi-in')) return; page.dataset.key = key;
  const row = g => { const b = btn('', '', () => desk(g.profiles, (nm[g.profile] || {}).username || 'Student', 'talk')); b.append(mk('b', '', (nm[g.profile] || {}).username || 'Student', g.unread ? mk('span', 'mi-tag new', g.unread + ' new') : null), mk('span', 'mi-soft', when(g.last.at)), mk('small', '', (g.last.mine ? 'You: ' : '') + g.last.body)); return b; };
  swap(mk('section', 'card path-sec mi mi-page', mk('h2', '', 'Messages'), L.length ? mk('div', 'mi-in', ...L.map(row)) : mk('p', 'mi-soft', 'Nobody has written yet. When a student writes, it shows up here.'), mk('div', 'mi-row', btn('mi-lite', 'Write to a student', () => window.go('teacher'))), onNow()), 'Messages');
}
// what each student's row on the Students page says
function tags(){
  if (!OPA_T || !D.all) return; const g = groups();
  document.querySelectorAll('#tchList [data-tch]').forEach(b => { const s = OPA_T.find(x => x.key === b.dataset.tch), m = s && g.filter(x => x.profiles.some(p => s.pids.includes(p))); b.querySelectorAll('.mi-tag').forEach(t => t.remove()); if (!m || !m.length) return;
    const n = m.reduce((a, x) => a + x.unread, 0), l = m.find(x => x.shared_at), d = m.some(x => x.draft), to = b.querySelector('b');
    if (n) to.append(mk('span', 'mi-tag new', n + ' new')); if (l) to.append(mk('span', 'mi-tag', 'List ' + l.done + ' of ' + l.total)); if (d) to.append(mk('span', 'mi-tag', 'Draft')); });
}
// Notes from a lesson, or a recap email, become separate things to practice. From My Notes only the assignment is taken.
function read(text){
  let L = String(text || '').replace(/\r/g, '').split('\n').map(x => x.trim());
  const a = L.findIndex(x => /^assignments?:?$/i.test(x)); if (a >= 0) { const e = L.findIndex((x, i) => i > a && /^(notes|what i said|transcript):?$/i.test(x)); L = L.slice(a + 1, e < 0 ? undefined : e); }
  const out = [];
  for (const x of L) {
    if (/^(best|sincerely|bryant|thank you|thanks|much appreciated|kind regards|see you)\b.{0,40}$/i.test(x) && out.length && !/\d/.test(x)) break; // a recap's goodbye, and everything under it
    let y = x.replace(/^\s*(?:[-*•–]+|\(?\d{1,2}[.)])\s+/, '').trim(); if (!y || /^(hi|hello|hey|dear)\b.{0,40},?$/i.test(y) || /^(notes|practice|this week|homework)( this week)?:?$/i.test(y) || (/:$/.test(y) && y.length < 90)) continue;
    const parts = y.length > 140 ? y.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) || [y] : [y];
    for (const p of parts) { const z = p.trim(); if (z) out.push(z.slice(0, 300)); }
  }
  return out.slice(0, 20);
}
async function desk(pids, name, tab, given){
  const card = mk('div', 'mi mi-card wide'), body = mk('div', 'mi-page'), s = shade(card, name, () => { if (chat) chat.stop(); D.open = null; deskCheck(); if (at() === 'messages') { page.dataset.key = ''; inbox(); } });
  let one = null, chat = null, ed = null, pid = pids[0], dirty = false; const shut = () => { if (!dirty || confirm("Close without saving this list?")) s.close(); };
  s.el.addEventListener('click', e => { if (e.target === s.el) shut(); });
  const tabs = mk('div', 'mi-tabs'), tb = (id, t) => { const b = btn('', t, () => { tab = id; draw(); }); b.setAttribute('role', 'tab'); b.dataset.t = id; return b; }; tabs.setAttribute('role', 'tablist'); tabs.append(tb('list', 'Practice list'), tb('talk', 'Messages'));
  card.append(mk('div', 'mi-top', mk('h2', '', name), btn('mi-x', svg(I.x, 22), shut, 'Close')), tabs, body); body.append(mk('p', 'mi-soft', 'One moment...')); tabs.children[0].focus({ preventScroll: true });
  async function load(){ one = await ask('opa_teach_one', { p_profile: pid }); if (one.fail || !one.ok) { body.replaceChildren(mk('p', 'mi-say no', "This student couldn't be loaded just now. Check your connection and try again.")); return false; } return true; }
  const start = l => ({ items: (l ? l.items : []).map(i => ({ ...i })), note: l && l.note || '', due: l && l.due || '' });
  const blank = () => ({ items: [], note: '', due: '' });
  function draw(){ if (!one || !one.ok) return; [...tabs.children].forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); if (chat) { chat.stop(); chat = null; }
    const g = groups().filter(x => x.profiles.some(p => pids.includes(p))); body.replaceChildren();
    if (g.length > 1) { body.append(mk('p', 'mi-note', 'Two sign-ins use the name ' + name + ', and each has its own list and messages: ' + pids.map(p => (D.names && D.names[p] || {}).email).filter(Boolean).join(' and ') + '.'), btn('mi-lite', 'They are the same student', async () => { for (const p of pids.slice(1)) await ask('opa_teach_join', { p_profile: pid, p_with: p }); await deskCheck(); if (await load()) draw(); })); }
    if (tab === 'talk') talkTab(); else listTab(); }
  function talkTab(){
    chat = talk({ me: 'teacher', label: 'Write to ' + name, hint: 'Your answer', empty: 'No messages yet.', load: () => ask('opa_teach_one', { p_profile: pid, p_seen: true }), send: x => ask('opa_teach_reply', { p_profile: pid, p_body: x }) });
    const sw = mk('input'); sw.type = 'checkbox'; sw.checked = one.messages_on; sw.addEventListener('change', async () => { const r = await ask('opa_teach_messages', { p_profile: pid, p_on: sw.checked }); if (r.fail || !r.ok) sw.checked = !sw.checked; else one.messages_on = sw.checked; });
    body.append(...chat.els, mk('label', 'mi-sw', sw, name + ' can write to me'), mk('p', 'mi-soft', 'Who can read this: you, and whoever signs in with ' + (one.readers || []).join(' or ') + (one.code ? ", or with the student's QR code" : '') + '.'));
  }
  function listTab(){
    if (given) { ed = blank(); add(given); given = null; dirty = true; } else if (!ed && one.draft) ed = start(one.draft);
    if (ed) return editor();
    const l = one.list; if (!l) { ed = blank(); return editor(); }
    body.append(mk('p', '', 'Shared ' + when(l.shared_at) + (l.due ? ', for the lesson on ' + day(l.due) : '') + '. ' + l.done.length + ' of ' + l.items.length + ' done.'),
      mk('ul', 'mi-items', ...l.items.map(i => { const x = mk('div', 'mi-tk', mk('i', '', svg(I.tick, 20)), mk('span', 't', i.text)); x.setAttribute('aria-checked', l.done.includes(i.id)); return mk('li', 'mi-it', x, goName(i.go) ? mk('span', 'mi-soft', goName(i.go)) : null); })), ...(l.note ? [mk('p', 'mi-note', l.note)] : []),
      mk('div', 'mi-row', btn('mi-main', 'Write the next list', () => { ed = blank(); draw(); }), btn('mi-lite', 'Change this one', () => { ed = start(l); draw(); }), btn('mi-lite mi-red', 'Take it back', async () => { if (!confirm('Take this list back? ' + name + " won't see it any more.")) return; await ask('opa_teach_drop', { p_profile: pid, p_what: 'list' }); if (await load()) draw(); })));
  }
  function add(text){ const have = new Set(ed.items.map(i => i.text)); for (const t of read(text)) if (ed.items.length < 20 && !have.has(t)) ed.items.push({ id: newId(), text: t, go: guess(t) || undefined }); }
  function editor(msg, no){
    body.querySelectorAll('.mi-edit').forEach(x => x.remove()); const E = mk('div', 'mi-page mi-edit'), paste = mk('textarea'); paste.rows = 4; paste.placeholder = 'Paste your assignment from My Notes, or your recap email. Or just type, one thing on each line.';
    E.append(mk('p', 'mi-soft', ed.items.length ? 'Only you see this until you share it. Change any words, or take out what ' + name + " doesn't need." : 'What should ' + name + ' practice before the next lesson?'), mk('label', '', 'Your notes', paste), mk('div', 'mi-row', btn('mi-lite', ed.items.length ? 'Add to the list' : 'Make the list', () => { if (!paste.value.trim()) { paste.focus(); return; } add(paste.value); dirty = true; editor(); })));
    const rows = ed.items.map((i, n) => { const t = mk('textarea'), g = mk('select'); t.rows = Math.min(4, Math.ceil(i.text.length / 52) || 1); t.maxLength = 300; t.value = i.text; t.setAttribute('aria-label', 'Number ' + (n + 1)); t.addEventListener('input', () => { i.text = t.value; dirty = true; });
      g.append(new Option('No button', ''), ...GO.map(x => new Option('Opens ' + x[1], x[0]))); g.value = i.go || ''; g.setAttribute('aria-label', 'What it opens in the app'); g.addEventListener('change', () => { i.go = g.value || undefined; dirty = true; });
      const up = btn('mi-x', svg(I.up, 20), () => { ed.items.splice(n - 1, 0, ed.items.splice(n, 1)[0]); dirty = true; editor(); }, 'Move number ' + (n + 1) + ' up'); up.disabled = !n; up.style.opacity = n ? 1 : .35;
      return mk('div', 'mi-ed', t, g, up, btn('mi-x', svg(I.x, 20), () => { ed.items.splice(n, 1); dirty = true; editor(); }, 'Take out number ' + (n + 1))); });
    if (rows.length) {
      const due = mk('input'), note = mk('textarea'), say = mk('p', 'mi-say' + (no ? ' no' : ''), msg || ''); due.type = 'date'; due.value = ed.due; due.min = iso(new Date()); due.addEventListener('change', () => { ed.due = due.value; dirty = true; }); note.rows = 2; note.maxLength = 600; note.value = ed.note; note.placeholder = 'Something you were proud of in the lesson'; note.addEventListener('input', () => { ed.note = note.value; dirty = true; }); say.setAttribute('role', 'status');
      const week = btn('mi-lite', 'A week from today', () => { const d = new Date(); d.setDate(d.getDate() + 7); due.value = ed.due = iso(d); dirty = true; });
      const save = async share => { const its = ed.items.map(i => ({ ...i, text: i.text.trim() })).filter(i => i.text); if (!its.length) { editor('Write at least one thing to practice.', true); return; } E.querySelectorAll('button').forEach(b => { b.disabled = true; });
        const r = await ask('opa_teach_list', { p_profile: pid, p_items: its, p_note: ed.note.trim() || null, p_due: ed.due || null, p_share: share }); if (r.fail || !r.ok) { editor(LOST, true); return; }
        dirty = false; if (share) ed = null; if (!await load()) return; draw(); if (!share) editor('Saved. Only you can see it.'); else body.prepend(mk('p', 'mi-note', 'Shared. ' + name + ' sees it the next time the app opens.')); };
      E.append(mk('h3', '', name + "'s list"), ...rows, mk('label', '', 'Next lesson (if you know it)', due), mk('div', 'mi-row', week), mk('label', '', 'A word from you (if you like)', note), mk('div', 'mi-row', btn('mi-main', 'Share with ' + name, () => save(true)), btn('mi-lite', 'Save for later', () => save(false)), one.draft || one.list ? btn('mi-lite mi-red', one.draft ? 'Delete this draft' : 'Never mind', async () => { if (one.draft && !confirm('Delete this draft?')) return; if (one.draft) await ask('opa_teach_drop', { p_profile: pid, p_what: 'draft' }); ed = null; dirty = false; if (await load()) draw(); }) : null), say);
    } else if (one.list) E.append(mk('div', 'mi-row', btn('mi-lite', 'Back to the list ' + name + ' has', () => { ed = null; dirty = false; draw(); })));
    body.append(E);
  }
  await names(); if (!D.all) { const a = await ask('opa_teach_all'); if (Array.isArray(a)) D.all = a; } if (await load()) draw();
}
// The lesson room can hand an assignment over in the address (#list=...): nothing is saved or shared until he does it here.
function handed(){
  let v = null; try { v = sessionStorage.getItem('opaList'); } catch (e) {} if (!v || !opaTeacher || !OPA_T) return; try { sessionStorage.removeItem('opaList'); } catch (e) {}
  let g; try { g = JSON.parse(decodeURIComponent(v)); } catch (e) { return; } if (!g || typeof g.text !== 'string') return;
  const n = String(g.name || '').trim().toLowerCase(), s = kid(g.id) || OPA_T.filter(x => x.pids.length && n && x.name.trim().toLowerCase() === n)[0];
  if (s) { desk(s.pids, s.name, 'list', g.text); return; }
  const card = mk('div', 'mi mi-card'), z = shade(card, 'Whose list is this?'), pick = mk('select'); OPA_T.filter(x => x.pids.length).sort((a, b) => a.name.localeCompare(b.name)).forEach(x => pick.append(new Option(x.name, x.key)));
  card.append(mk('h2', '', 'Whose list is this?'), pick, mk('div', 'mi-row', btn('mi-main', 'Go on', () => { const x = OPA_T.find(y => y.key === pick.value); z.close(); if (x) desk(x.pids, x.name, 'list', g.text); }), btn('mi-lite', 'Cancel', z.close)));
}
$('tchList').addEventListener('click', e => { const b = e.target.closest('[data-mine]'); if (!b || !OPA_T) return; const s = OPA_T.find(x => x.key === b.dataset.key); if (s) desk(s.pids, s.name, b.dataset.mine); });

// ===== hooks for the page =====
window.opaMine = {
  check, // who is signed in may have changed
  route(h){ if (h !== 'messages' && live) { live.stop(); live = null; liveFor = ''; } if (h === 'mylist') { said = ''; if (opaTeacher) { window.go('teacher'); return; } listPage(); check(); } else if (h === 'messages') { page.dataset.key = ''; talkPage(); if (opaTeacher) deskCheck(); } else if (onHome()) { check(); fit(); popMaybe(); } },
  opened, students(){ D.names = null; deskCheck().then(handed); },
  tags,
  buttons(key){ return D.all ? '<button type="button" class="tch-vas" data-mine="list" data-key="' + opaEsc(key) + '">Practice list</button><button type="button" class="tch-vas" data-mine="talk" data-key="' + opaEsc(key) + '">Messages</button>' : ''; }, read, guess
};
setInterval(() => { if (document.visibilityState === 'visible' && opaUser && (onHome() || at() === 'mylist' || opaTeacher)) check(); }, 60000);
const again2 = () => { if (at() === 'messages') talkPage(); };
const was = check; window.opaMine.check = () => { was(); again2(); };
if (opaUser) window.opaMine.check(); if (['mylist', 'messages'].includes(at())) window.opaMine.route(at());
})();
