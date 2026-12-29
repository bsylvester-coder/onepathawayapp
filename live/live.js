// The live lesson inside One Path Away (Bryant, Dec 23): "click back into the app and then I can see what they're clicking".
// The lesson room sits in a frame on top of the app. It can fill the screen or shrink to a small window that floats over
// the app, so the call never stops. While it's small, and only while the student leaves it on, the teacher in that lesson
// sees this page as it changes, and where it's tapped. Loaded only when a student taps Join live session.
(() => {
if (window.opaLive) return;
const ROOM = new URL(window.OPA_ROOM || location.origin).origin;
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const CSS = `.ol{position:fixed;z-index:12000;display:flex;flex-direction:column;background:#111219;color:#ececf1;font:600 14px/1.2 Montserrat,system-ui,sans-serif;overflow:hidden}
.ol.full{inset:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)}
.ol.small{width:clamp(200px,48vw,290px);border-radius:18px;box-shadow:0 0 0 2px #d9b46a,0 18px 40px -12px #000}
.ol iframe{flex:1;width:100%;min-height:0;border:0;display:block;background:#111219}
.ol.small iframe{flex:none;height:clamp(110px,30vw,180px)}.ol.bare{width:min(92vw,310px)}.ol.bare iframe{height:1px;opacity:0}
.ol-bar{flex:none;display:flex;align-items:center;gap:8px;min-height:48px;padding:4px 8px 4px 14px;touch-action:none;-webkit-user-select:none;user-select:none}
.ol.small .ol-bar{cursor:grab;padding:2px 4px 2px 12px;gap:2px}.ol-t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ol button{flex:none;min-height:44px;min-width:44px;padding:0 16px;border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font:700 14px Montserrat,system-ui,sans-serif;box-shadow:none;cursor:pointer}
.ol button.ol-go{background:linear-gradient(120deg,#4a55a8,#6a5dd0)}.ol.small button{padding:0 7px;background:none}.ol [hidden]{display:none!important}
.ol-eye{display:flex;align-items:center;gap:9px;margin:0;padding:8px 12px;min-height:44px;cursor:pointer;background:#1d1c33;font-size:13px}.ol-eye input{flex:none;width:20px;height:20px;margin:0;accent-color:#62c27e}
.ol-rec{display:flex;align-items:center;gap:8px;padding:0 14px 10px;font-size:13px}.ol-rec::before{content:'';width:10px;height:10px;border-radius:50%;background:#ff6b6b}.ol-rec.w::before{background:#5fbf8a}
.ol-help{padding:20px;display:grid;gap:14px;justify-items:center;text-align:center}.ol-help a{color:#c9bdff}
.ol.small.tall{width:min(330px,94vw)}.ol.small.tall iframe{height:clamp(230px,42vh,300px)}
html.opa-focus #opaLiveKeys:not([hidden]),html.opa-focus #opaLive:is(.panel,.tall){display:flex!important}
@media (max-height:500px){.ol.small:not(.tall,.panel,.bare){width:196px}.ol.small:not(.tall,.panel,.bare) iframe{height:98px}}
.ol.small.panel{width:min(400px,calc(100vw - 12px));height:min(660px,calc(100vh - var(--ol,62px) - 12px));height:min(660px,calc(100dvh - var(--ol,62px) - 12px))}.ol.small.panel iframe{height:auto;flex:1;min-height:0}
.ol-keys{position:fixed;z-index:11999;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:clamp(0px,.6vw,8px);box-sizing:border-box;height:calc(62px + env(safe-area-inset-bottom,0px));padding:3px max(4px,env(safe-area-inset-right,0px)) calc(3px + env(safe-area-inset-bottom,0px)) max(4px,env(safe-area-inset-left,0px));background:#17181f;border-top:1px solid rgba(255,255,255,.12);font-family:Montserrat,system-ui,sans-serif}
.ol-keys[hidden]{display:none}.ol-keys button{position:relative;flex:1 1 auto;min-width:0;max-width:92px;min-height:0;margin:0;padding:3px 2px;display:grid;grid-template-rows:25px auto;gap:2px;justify-items:center;align-content:center;border:0;border-radius:13px;background:none;color:#e4e4ee;box-shadow:none;font:600 clamp(9px,2.5vw,12.5px)/1.15 Montserrat,system-ui,sans-serif;letter-spacing:-.02em;white-space:nowrap;cursor:pointer;touch-action:manipulation}
.ol-keys svg{width:25px;height:25px;display:block}.ol-keys .cut{stroke:#17181f;stroke-width:6}.ol-keys .on{background:linear-gradient(120deg,#4a55a8,#6a5dd0);color:#fff}.ol-keys .off{background:#4d1c2a;color:#ffb3bf}.ol-keys .off .cut{stroke:#4d1c2a}.ol-keys button:focus-visible{outline:3px solid #ffcf5a;outline-offset:-3px}
.ol-keys [data-n]::after{content:attr(data-n);position:absolute;top:1px;left:calc(50% + 5px);min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:99px;background:#e6b04a;color:#1b1b24;font:700 11px/18px Montserrat,sans-serif}
@media (max-height:500px){.ol-keys{height:calc(48px + env(safe-area-inset-bottom,0px))}.ol-keys button{grid-template-rows:21px auto;gap:1px;flex:1 1 0;padding:1px;font-size:11px}.ol-keys svg{width:21px;height:21px}}
@media (max-width:560px) and (min-height:501px){.ol-keys{flex-wrap:wrap;height:calc(102px + env(safe-area-inset-bottom,0px))}.ol-keys button{flex:1 1 18%;max-width:none;height:47px;padding:1px;grid-template-rows:23px auto;gap:1px;font-size:11.5px}.ol-keys svg{width:23px;height:23px}}
.ol-say{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:12001;box-sizing:border-box;width:max-content;max-width:min(92vw,440px);padding:12px 18px;border-radius:18px;background:#f5f2ff;color:#1b1f4b;font:600 15px/1.35 Montserrat,system-ui,sans-serif;box-shadow:0 14px 34px -12px #000;pointer-events:none}
.ol-hand{position:fixed;left:0;top:0;z-index:12003;display:flex;align-items:flex-start;pointer-events:none;opacity:0;transition:transform .09s linear,opacity .25s;will-change:transform}.ol-hand.on{opacity:1}.ol-hand svg{flex:none;width:34px;height:38px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55))}
.ol-hand b{margin:26px 0 0 -6px;padding:5px 10px;border-radius:99px;background:#ffcf5a;color:#1b1b24;font:700 12.5px/1.1 Montserrat,system-ui,sans-serif;white-space:nowrap}.ol-hand.left b{order:-1;margin:26px 2px 0 0}
.ol-hit{position:fixed;z-index:12002;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;pointer-events:none;box-shadow:0 0 0 4px #ffcf5a,0 0 0 7px rgba(0,0,0,.4);background:rgba(255,207,90,.28);animation:olHit 1s ease-out forwards}@keyframes olHit{0%{transform:scale(.35);opacity:1}55%{transform:scale(1);opacity:1}100%{transform:scale(1.2);opacity:0}}
.ol-ring{position:fixed;inset:0;z-index:11998;pointer-events:none;box-shadow:inset 0 0 0 4px #ffcf5a}
.ol-held{position:fixed;z-index:12001;left:50%;top:env(safe-area-inset-top,0px);transform:translateX(-50%);display:flex;align-items:center;gap:4px;box-sizing:border-box;width:max-content;max-width:96vw;padding:0 4px 0 16px;border-radius:0 0 18px 18px;background:#ffcf5a;color:#1b1b24;font:700 13.5px/1.2 Montserrat,system-ui,sans-serif}.ol-held button{min-height:44px;padding:0 14px;border:0;border-radius:99px;background:none;color:#1b1b24;box-shadow:none;font:800 13.5px Montserrat,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.ol-ask{position:fixed;inset:0;z-index:12002;display:grid;place-items:center;padding:16px;background:rgba(8,9,16,.72)}.ol-ask div{box-sizing:border-box;width:min(400px,100%);max-height:100%;overflow:auto;display:grid;gap:12px;padding:24px 22px 18px;border-radius:24px;background:#1d1c33;color:#ececf1;box-shadow:0 0 0 1.5px #d9b46a,0 24px 60px -16px #000;text-align:center;font:500 15.5px/1.45 Montserrat,system-ui,sans-serif}.ol-ask h2{margin:0;font:600 28px/1.1 'Cormorant Garamond',Georgia,serif;color:#fff}.ol-ask p{margin:0}
.ol-ask button{min-height:50px;border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;box-shadow:none;font:700 16px Montserrat,system-ui,sans-serif;cursor:pointer}.ol-ask button.go{background:linear-gradient(120deg,#4a55a8,#6a5dd0)}.ol-ask button:focus-visible,.ol-held button:focus-visible{outline:3px solid #fff;outline-offset:-3px}`;
let box = null, frame, keys, title, bApp, bBack, bHide, bOut, eye, eyeBox, eyeText, help, recLine, mode = 'full', state = 'out', share = true, seen = false, rec = false, wr = false, ready = 0, sayAt = 0, who = '', want = '';
let have = [], tall = false;
const kept = new Set;
const post = (k, more) => frame && frame.contentWindow && frame.contentWindow.postMessage({ opa: 1, k, ...more }, ROOM);
function say(t, ms){ document.querySelector('.ol-say')?.remove(); const e = mk('div', 'ol-say', t); e.setAttribute('role', 'status'); document.body.append(e); clearTimeout(sayAt); sayAt = setTimeout(() => e.remove(), ms || 5000); }
function size(v){
  if (v === 'full' && mode !== 'full' && state !== 'in') hold(); // the lesson screen covers the app: nothing plays on under it
  document.querySelector('.ol-say')?.remove();
  if (v !== mode && (v === 'panel' || mode === 'panel')) box.style.left = box.style.top = box.style.right = box.style.bottom = ''; // the bigger window opens in its own corner
  mode = v; box.className = 'ol ' + (v === 'full' ? 'full' : v === 'panel' ? 'small panel' : 'small') + (v === 'bare' ? ' bare' : '') + (v === 'small' && tall ? ' tall' : ''); bar();
  if (v === 'full') { box.style.left = box.style.top = box.style.right = box.style.bottom = ''; }
  else if (!box.style.left) { box.style.right = v === 'panel' ? '6px' : 'max(10px,env(safe-area-inset-right,0px))'; box.style.bottom = v === 'panel' ? 'calc(var(--ol,0px) + 6px)' : 'calc(var(--ol,env(safe-area-inset-bottom,0px)) + 14px)'; }
  if (v !== 'full' && location.hash === '#lesson') location.hash = '#home';
  words(); post('shown', { v }); if (v !== 'full') requestAnimationFrame(inside);
}
// ---- The lesson's buttons, at the bottom of the app (Bryant, Dec 28): "they should have the same icon at the bottom of the screen". The room says which
// ones there are and how each one looks; a tap goes back to it. App is ours: whether the teacher sees this app.
const ART = { people:'<circle cx="8" cy="8" r="3.2"/><path d="M2.500 19c0-3.400 2.300-5.600 5.500-5.600s5.500 2.200 5.500 5.600M16 7.500h5.500M16 12h5.500M16 16.500h5.500"/>',rec:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.8" fill="currentColor" stroke="none"/>',stop:'<circle cx="12" cy="12" r="8.5"/><rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1.2" fill="currentColor" stroke="none"/>', mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',cam:'<rect x="2.5" y="6.5" width="13" height="11" rx="3"/><path d="m15.5 11 6-3.2v8.4l-6-3.2"/>',sound:'<path d="M5 4v6M5 14v6M12 4v3M12 11v9M19 4v9M19 17v3"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="19" cy="15" r="2"/>',hand:'<path d="M7.5 12.5V6.4a1.4 1.4 0 0 1 2.8 0V11M10.3 10.5V4.8a1.4 1.4 0 0 1 2.8 0v5.7M13.1 10.5V5.8a1.4 1.4 0 0 1 2.8 0V12M15.9 11.2V8.4a1.4 1.4 0 0 1 2.8 0v6c0 3.7-2.4 6.1-5.8 6.1-2.6 0-4.1-1-5.4-3.2l-2.4-3.9c-.9-1.6 1.1-2.7 2.4-1.4"/>',keys:'<rect x="3" y="4.5" width="18" height="15" rx="2.6"/><path d="M9 19v-6M15 19v-6"/><path d="M7.6 5h2.8v7.5H7.6zM13.6 5h2.8v7.5h-2.8z" fill="currentColor" stroke="none"/>',app:'<rect x="6" y="2.5" width="12" height="19" rx="2.8"/><path d="M10.5 18.2h3M9.5 13.5c3.5 0 5-1 5-2.8S9.5 9 9.5 6.5"/>',chat:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11L6.5 20v-4A2.5 2.5 0 0 1 4 13.5z"/>',share:'<rect x="3" y="4" width="18" height="12.5" rx="2.6"/><path d="M12 13.3V7.5M9.3 10 12 7.3l2.7 2.7M8.5 20h7"/>',metro:'<path d="M9.300 3.500h5.400l3.800 17h-13z"/><path d="M6.600 15.500h10.800M12 15.500l5.500-9.500"/>' };
const lifted = () => document.documentElement.classList.contains('ol-on');
function bar(){
  if (!keys) return; const on = state === 'in' && mode !== 'full' && have.length > 0; keys.hidden = !on;
  if (on !== lifted()) { document.documentElement.classList.toggle('ol-on', on); dispatchEvent(new Event('resize')); if (window.homeFit) requestAnimationFrame(window.homeFit); } // the page finds its new height
  if (!on) return;
  const app = ['app', 'app', share ? 'App on' : 'App off', share ? 'Your teacher can see your app. Turn it off' : 'Only you see your app. Let your teacher see it', share ? 'on' : 'off', !share, 0], at = have.findIndex(b => b[0] === 'chat'), all = have.slice(); all.splice(at < 0 ? all.length : at, 0, app);
  const k = JSON.stringify(all); if (keys._k === k) return; keys._k = k; const was = document.activeElement && keys.contains(document.activeElement) ? document.activeElement.dataset.a : '';
  keys.replaceChildren(...all.map(([a, pic, word, name, look, cut, n]) => { const b = mk('button', look === 'on' || look === 'off' ? look : ''); b.type = 'button'; b.dataset.a = a; if (n) b.dataset.n = n > 9 ? '9+' : n; b.setAttribute('aria-label', String(name)); b.title = String(name);
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (Object.hasOwn(ART, pic) ? ART[pic] : '') + (cut ? '<path class="cut" d="M4 4 20 20"/><path d="M4 4 20 20"/>' : '') + '</svg>'; b.append(mk('span', '', String(word)));
    b.addEventListener('click', () => a === 'app' ? show(!share) : post('do', { a })); return b; }));
  if (was) { const b = keys.querySelector('[data-a="' + was + '"]'); if (b) b.focus(); }
}
function show(v){ share = v; if (!v) { mirror.stop(); music.stop(); } post('share', { on: v }); words(); bar(); say(v ? 'Your teacher can see and hear your app.' : 'Your teacher no longer sees or hears your app.'); }
function words(){
  const s = mode !== 'full';
  title.textContent = mode === 'bare' && state === 'in' ? (share ? 'Teacher sees this' : 'Only you see this') : mode === 'panel' ? 'Your lesson' : s ? (state === 'in' ? 'Live' : 'Waiting') : 'One Path Away';
  bApp.hidden = s || state === 'out'; bBack.hidden = !s; bHide.hidden = !s; bHide.textContent = mode === 'panel' ? 'Close' : mode === 'bare' ? 'Show' : 'Hide'; bOut.hidden = s || state !== 'out';
  recLine.hidden = !(mode === 'bare' && state === 'in' && (rec || wr)); // with the picture put away, the recording and the transcript still show
  recLine.textContent = rec ? wr ? 'Recording, transcript on' : 'Recording' : 'Transcript on'; recLine.classList.toggle('w', !rec);
  eyeBox.hidden = mode !== 'small' || state !== 'in' || have.length > 0; eyeText.textContent = !share ? 'Only you see the app' : seen ? 'Teacher sees your app' : 'Teacher can see your app';
}
// ---- While they wait to be let in (Bryant, Dec 25): Path of Scales and Path of Chords in the waiting area "should bring you right
// into the app", and "anything that you complete while you're waiting counts". Same day: everything in the Warm-Up Zone (#first) too, and a button to the whole path. The room says which student it belongs to (from their
// ticket), and nothing is opened or saved for anyone else who may be signed in on this device.
const PLACE = { warm: 'first', scales: 'library', chords: 'paths', home: 'home' };
const signedIn = () => typeof opaUser !== 'undefined' && !!opaUser && !OPA_VIEW && !!opaProfile && !document.documentElement.classList.contains('gated');
const mine = () => signedIn() && !!who && opaProfile.id === who;
function tellMine(){ if (who) post('me', { ok: mine(), gm: mine() ? gmGet() : null }); }
// A family's sign-in holds a few students. The room's student is the one practicing.
function align(){ if (!who || typeof opaProfiles === 'undefined' || !opaUser || opaUser.code || OPA_VIEW || !opaProfiles || (opaProfile && opaProfile.id === who)) return; const p = opaProfiles.find(x => x.id === who); if (p) opaProfPick(p); }
function into(at){
  align(); want = '';
  if (mine()) { size('small'); if (PLACE[at]) go(PLACE[at]); say('Your place is kept. Your lesson opens by itself when your teacher lets you in.', 7000); }
  else if (signedIn()) { size('small'); go('account'); say('Someone else is signed in here. Sign out, then sign in as yourself to earn your stars. Your place is kept.', 9000); }
  else { want = PLACE[at] || ''; size('small'); say('Sign in to earn stars. Your place in the waiting area is kept.', 7000); }
}
// The app calls this when someone signs in or out, or changes student
function changed(){
  if (!box || !who) return;
  if (!opaProfile) align(); // just signed in to the family's account: no need to type the username too
  if (mine() && want) { const h = want; want = ''; setTimeout(() => { if (box && mode !== 'full') go(h); }, 60); } // after the app has put them back where they were
  tellMine();
}
// A game finished in the waiting area: the same stars and the same saved round as a game finished in the app
function round(d){
  const G = GM_GAMES.find(g => g.id === d.g), int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  if (!mine() || d.who !== who || typeof d.id !== 'string' || !G || !int(d.lv, 0, G.levels.length - 1) || !int(d.score, 0, 100) || !int(d.secs, 0, 36000) || !int(d.wrong, 0, 9999)) return;
  if (!kept.has(d.id)) {
    kept.add(d.id); gmPut1(x => { x[G.id] = x[G.id] || {}; x[G.id][d.lv] = Math.max(x[G.id][d.lv] || 0, d.score, 1); });
    opaRoundSave('first-steps', gmRoundName(G, d.lv), d.score, 100, { seconds: d.secs, wrong: d.wrong });
    try { if (!document.getElementById('libMenu').hidden) renderMenu(); if (!document.getElementById('libFirst').hidden && !GM.run) gmHome(); } catch (e) {}
  }
  post('kept', { id: d.id });
}
// Quiet, with a round of questions paused where it is, until the next tap in the app
function hold(){ try { opaAwayP = performance.now(); opaHold(); } catch (e) { try { stopAllSound(); } catch (x) {} } }
// The small window can be moved by its bar, and always stays on the screen
function at(x, y){ const r = box.getBoundingClientRect(); box.style.right = box.style.bottom = 'auto'; box.style.left = Math.max(4, Math.min(innerWidth - r.width - 4, x)) + 'px'; box.style.top = Math.max(4, Math.min(innerHeight - r.height - 4 - (lifted() ? keys.offsetHeight : 0), y)) + 'px'; }
function inside(){ if (!box || mode === 'full') return; const r = box.getBoundingClientRect(); if (box.style.left && box.style.left !== 'auto') at(r.left, r.top); }
function drag(bar){ let d = null;
  bar.addEventListener('pointerdown', e => { if (mode === 'full' || e.target.closest('button')) return; const r = box.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; bar.setPointerCapture(e.pointerId); });
  bar.addEventListener('pointermove', e => { if (d) at(e.clientX - d[0], e.clientY - d[1]); });
  for (const k of ['pointerup', 'pointercancel']) bar.addEventListener(k, () => { d = null; }); }
// iPhone, iPad and Safari: the app asks for "playback" sound, so the piano is heard with the silent switch on, and that keeps every microphone
// in the page shut, the lesson room's too. While the room is open the page asks for play-and-record (Dec 27: a student couldn't get past the sound check).
function sound(talk){ try { if (navigator.audioSession) navigator.audioSession.type = talk ? 'play-and-record' : 'playback'; } catch (e) {} }
// The app and this file as this page has them, and as they are online now. A page that has been open for a while loads itself again before the room
// opens, so a student never joins with last week's buttons. It comes back by itself: index.html opens the room for #room= and for opaRoomStay.
const FILES = [location.pathname, 'live/live.js'], born = Date.now(); let asking = false;
const stamp = cache => Promise.all(FILES.map(async u => { const r = await fetch(u, { cache }), t = r.ok && r.headers.get('etag') || ''; if (r.body) r.body.cancel().catch(() => {}); return t.replace(/^W\//, '').replace(/"|-ssl.*|-df|-br/g, ''); })).catch(() => []);
const had = stamp('force-cache');
async function older(){ const now = await Promise.race([stamp('no-cache'), new Promise(r => setTimeout(r, 2500, []))]), was = await Promise.race([had, []]); return now.length > 0 && now.some((t, i) => t && was[i] && t !== was[i]); }
// url: where they were going. None when they pressed Refresh themselves, which always works.
function reload(url){ const t = /#t=([\w-]{22})$/.exec(url || ''); try { if (url && Date.now() - (+sessionStorage.getItem('opaFresh') || 0) < 6e4) return false; sessionStorage.setItem('opaFresh', Date.now()); if (!t) sessionStorage.setItem('opaRoomStay', '1'); } catch (e) { return false; }
  if (t) history.replaceState(null, '', location.pathname + location.search + '#room=' + t[1]); location.reload(); return true; }
function open(url){
  if (box) { size('full'); return; } if (asking) return;
  if (Date.now() - born < 6e4) { put(url); return; }
  asking = true; older().catch(() => false).then(o => { asking = false; if (!(o && reload(url))) put(url); });
}
function put(url){
  if (box) { size('full'); return; }
  if (!document.getElementById('olCss')) { const s = mk('style'); s.id = 'olCss'; s.textContent = CSS; document.head.append(s); }
  box = mk('section'); box.id = 'opaLive'; box.setAttribute('aria-label', 'Live session');
  const bar = mk('div', 'ol-bar'); title = mk('b', 'ol-t');
  const b = (t, f, c) => { const x = mk('button', c, t); x.type = 'button'; x.addEventListener('click', f); return x; };
  bApp = b('Open the app', () => size('small'), 'ol-go'); bBack = b('Go back', () => size('full')); bHide = b('Hide', () => { if (mode === 'panel') post('do', { a: 'close' }); size(mode === 'small' ? 'bare' : 'small'); }); bOut = b('Close', close);
  bBack.setAttribute('aria-label', 'Back to the lesson screen'); bar.append(title, bHide, bBack, bApp, bOut); drag(bar);
  eyeBox = mk('label', 'ol-eye'); eye = mk('input'); eye.type = 'checkbox'; eye.checked = share = true; eyeText = mk('span'); eyeBox.append(eye, eyeText);
  eye.addEventListener('change', () => { share = eye.checked; if (!share) mirror.stop(); post('share', { on: share }); words(); });
  recLine = mk('div', 'ol-rec', 'Recording'); recLine.setAttribute('role', 'status'); recLine.hidden = true;
  frame = mk('iframe'); frame.title = 'Durham Music Academy Session Room'; frame.allow = 'camera; microphone; midi; autoplay; display-capture; fullscreen; screen-wake-lock; speaker-selection; clipboard-write'; frame.src = url;
  help = mk('div', 'ol-help'); help.hidden = true; const p = mk('p', '', "The Session Room didn't open here."), a = mk('a', '', 'Open it in its own tab'); a.target = '_blank'; a.rel = 'noopener'; a.href = '#lesson'; help.append(p, a);
  a.addEventListener('click', e => { const g = document.getElementById('rmGo'); a.href = g && g.href || url; setTimeout(close, 300); });
  sound(true); // before the frame loads
  box.append(bar, recLine, eyeBox, help, frame); document.body.append(box); have = []; tall = false; keys = mk('div', 'ol-keys'); keys.id = 'opaLiveKeys'; keys.hidden = true; keys.setAttribute('role', 'toolbar'); keys.setAttribute('aria-label', 'Lesson buttons'); document.body.append(keys);
  if (!document.getElementById('olLift')) { const l = mk('link'); l.id = 'olLift'; l.rel = 'stylesheet'; l.href = 'live/lesson.css'; document.head.append(l); }
  state = 'out'; who = want = ''; seen = rec = wr = false; hand.forget(); mode = 'full'; size('full');
  ready = setTimeout(() => { help.hidden = false; }, 12000);
}
function close(){ if (!box) return; mirror.stop(); music.stop(); clearTimeout(ready); have = []; bar(); keys.remove(); box.remove(); box = frame = keys = null; sound(false); }
addEventListener('message', e => {
  const d = e.data; if (!frame || e.source !== frame.contentWindow || e.origin !== ROOM || !d || d.opa !== 1) return;
  if (d.k === 'ready') { clearTimeout(ready); help.hidden = true; post('hi', { v: mode, share, can: 1, warm: 1, snd: 1, bar: 1, fresh: 1, hand: 1 }); }
  else if (d.k === 'who') { who = typeof d.id === 'string' ? d.id.slice(0, 64) : ''; align(); tellMine(); }
  else if (d.k === 'fresh') reload('');
  else if (d.k === 'open') into(d.at);
  else if (d.k === 'round') round(d);
  else if (d.k === 'state') { const was = state; state = ['in', 'wait'].includes(d.v) ? d.v : 'out'; if (was === 'wait' && state === 'in') letIn(); if (state === 'out') { rec = wr = false; mirror.stop(); music.stop(); have = []; tall = false; if (mode !== 'full') size('full'); } words(); bar(); }
  else if (d.k === 'rec') { rec = !!d.on; wr = !!d.w; words(); }
  else if (d.k === 'big') size('full');
  else if (d.k === 'bar') { have = Array.isArray(d.b) ? d.b.filter(b => Array.isArray(b) && typeof b[0] === 'string').slice(0, 10) : []; words(); bar(); }
  else if (d.k === 'grow') { tall = !!d.on; if (mode === 'small' || (tall && mode === 'bare')) size('small'); }
  else if (d.k === 'size') { if (['panel', 'small'].includes(d.v) && state === 'in' && (mode !== 'full' || d.v === 'small')) size(d.v); }
  else if (d.k === 'say') say(String(d.x || '').slice(0, 200));
  else if (d.k === 'watch') { seen = !!d.on && share; if (seen) mirror.start(); else mirror.stop(); words(); }
  else if (d.k === 'ack') mirror.ack(d.f);
  else if (d.k === 'again') mirror.again();
  else if (d.k === 'move') { if (seen) mirror.move(d); }
  else if (d.k === 'point') { if (seen) hand.point(d); }
  else if (d.k === 'ctl') { if (seen) hand.ask(d.on === true); }
  else if (d.k === 'act') { if (seen) hand.act(d); }
  else if (d.k === 'sound') { if (d.on && share && e.ports[0]) music.start(e.ports[0], d.relay === true); else music.stop(); }
});
// Let in while they were in the app: the lesson comes up by itself. What they finished is already saved.
function letIn(){ want = ''; if (mode === 'full') return; hold(); size('full'); say("You're in! Your lesson has started. Everything you finished is saved.", 7000); }
addEventListener('resize', inside);

// ---- What the teacher hears (Bryant, Dec 28): "I should be able to hear their piano. And the music in the app at the same time." The student's microphone
// only carries the piano: with headphones it never hears the app, and on speakers the call's echo cleanup takes the app out. So a copy of what the
// app plays goes to the lesson room in this page, which sends it with the piano. Only while the app is open in a lesson and the teacher may see it.
const music = (() => {
  let node = null, still = null, tick = 0, turn = 0;
  function stop(){ turn++; clearInterval(tick); if (node) { try { master.disconnect(node); } catch (e) {} node.disconnect(); still.disconnect(); node.port.onmessage = null; node = still = null; } }
  // How late sound comes out of this device, so the room can line it up with the piano from the microphone
  const lag = c => post('sound', { lag: c.outputLatency || c.baseLatency || .02 });
  async function start(port, relay){
    stop(); const t = turn, c = audioMake(); if (!c.audioWorklet || !master) return;
    try { await c.audioWorklet.addModule(new URL('live/tap.js', document.baseURI).href); } catch (e) { return; } if (t !== turn) return;
    node = new AudioWorkletNode(c, 'opa-tap', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2, channelCountMode: 'explicit' }); still = c.createGain(); still.gain.value = 0;
    master.connect(node); node.connect(still); still.connect(c.destination); // an unconnected node may never run
    if (relay) node.port.onmessage = e => port.postMessage(e.data, [e.data.l.buffer, e.data.r.buffer]); else node.port.postMessage({ port }, [port]);
    lag(c); tick = setInterval(() => lag(c), 3000);
  }
  return { start, stop };
})();

// ---- The teacher's hand in the app (Bryant, Dec 29): "I can use my cursor and point to different things that I want them to notice", and "I want to be
// able to control their app". Pointing only draws an arrow. Controlling is asked for once in a lesson, on the student's own screen, shows for as long as
// it's on, and the student can stop it any time. Both reach this app's own page and nothing else on the device: a web page can't touch another app.
// Left to the student: typing, choosing a file, links out of the app, and the pages the teacher never sees (sign-in, account, plans, messages).
const hand = (() => {
  const ID = 77001, GONE = ['#account', '#plans', '#teacher', '#messages'];
  let arrow = null, at = null, still = 0, beat = 0, may = false, on = false, box2 = null, ring = null, held = null, press = null, cap = null, alive2 = 0, undo = null;
  const own = (tag, cls, text) => { const e = mk(tag, cls + ' ol-own', text); document.body.append(e); return e; };
  const num = v => typeof v === 'number' && Number.isFinite(v), spot = d => { const n = Number.isInteger(d.i) && d.i >= 0 ? mirror.node(d.i) : null; if (!n || !num(d.fx) || !num(d.fy)) return null; const r = n.getBoundingClientRect(); return { n, x: r.left + r.width * d.fx, y: r.top + r.height * d.fy }; };
  // The arrow stays with the thing it points at when the page moves under it. Something off the screen is pointed to at the edge.
  function place(){
    if (!arrow || !at) return; let p = at.p; if (!p) { p = spot(at); if (!p) return hide(); }
    if (performance.now() - still > 20000) return hide();
    const low = innerHeight - (lifted() ? keys.offsetHeight : 0) - 22, x = Math.max(4, Math.min(innerWidth - 22, p.x)), y = Math.max(4, Math.min(low, p.y));
    arrow.classList.toggle('left', x > innerWidth - 170); arrow.style.transform = 'translate(' + (x > innerWidth - 170 ? 'calc(' + (x + 30) + 'px - 100%)' : x - 4 + 'px') + ',' + (y - 3) + 'px)'; arrow.classList.add('on');
  }
  function hide(){ at = null; clearInterval(beat); beat = 0; if (arrow) arrow.classList.remove('on'); }
  function show(a){
    if (!arrow) { arrow = own('div', 'ol-hand'); arrow.setAttribute('aria-hidden', 'true'); arrow.innerHTML = '<svg viewBox="0 0 34 38"><path d="M4 3v26l7-6.200 4.600 10.600 5.200-2.300-4.600-10.300h9.600z" fill="#ffcf5a" stroke="#1b1b24" stroke-width="2.400" stroke-linejoin="round"/></svg>'; arrow.append(mk('b', '', 'Your teacher')); }
    at = a; still = performance.now(); if (!beat) beat = setInterval(place, 100); place();
  }
  function hit(x, y){ const e = own('i', 'ol-hit'); e.style.left = x + 'px'; e.style.top = y + 'px'; setTimeout(() => e.remove(), 1000); }
  function point(d){ if (d.i === -1) return hide(); const p = spot(d); if (!p) return hide(); show({ i: d.i, fx: d.fx, fy: d.fy }); if (d.p === 1) { p.n.scrollIntoView && (p.y < 0 || p.y > innerHeight) && p.n.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => { const q = spot(d); if (q) hit(q.x, q.y); }, p.y < 0 || p.y > innerHeight ? 450 : 0); } }

  // ---- Control
  const tell = v => post('ctl', { v });
  function closeAsk(){ if (box2) { box2.remove(); box2 = null; } }
  function ask(yes){
    if (!yes) { if (on) end(); closeAsk(); return; }
    if (on) return tell('on'); if (may) return begin(); if (box2) return;
    box2 = own('div', 'ol-ask'); const c = mk('div'), h = mk('h2', '', 'Let your teacher help?'), p = mk('p', '', 'Your teacher would like to tap and scroll in One Path Away on your screen. They can\'t touch anything else on your device, and you can stop it any time.'), y = mk('button', 'go', 'Yes, let them'), n = mk('button', '', 'Not now');
    box2.setAttribute('role', 'dialog'); box2.setAttribute('aria-modal', 'true'); box2.setAttribute('aria-label', 'Let your teacher help?'); y.type = n.type = 'button'; c.append(h, p, y, n); box2.append(c);
    y.addEventListener('click', () => { closeAsk(); if (!seen) return; may = true; begin(); }); n.addEventListener('click', () => { closeAsk(); tell('no'); }); y.focus({ preventScroll: true });
  }
  function begin(){
    on = true; ring = own('div', 'ol-ring'); held = own('div', 'ol-held'); held.setAttribute('role', 'status'); const b = mk('button', '', 'Stop'); b.type = 'button'; b.setAttribute('aria-label', 'Stop your teacher controlling the app'); b.addEventListener('click', () => { may = false; end(); say('Your teacher only sees your app now.'); }); held.append(mk('span', '', 'Your teacher is controlling your app'), b);
    // The app holds on to a finger that's down. The browser only allows that for a real one, so the teacher's is kept here.
    const E = Element.prototype, was = { s: E.setPointerCapture, r: E.releasePointerCapture, h: E.hasPointerCapture };
    E.setPointerCapture = function (id) { if (id === ID) cap = this; else was.s.call(this, id); }; E.releasePointerCapture = function (id) { if (id === ID) { if (cap === this) cap = null; } else was.r.call(this, id); }; E.hasPointerCapture = function (id) { return id === ID ? cap === this : was.h.call(this, id); };
    undo = () => { E.setPointerCapture = was.s; E.releasePointerCapture = was.r; E.hasPointerCapture = was.h; }; tell('on');
  }
  function end(){ if (!on) return; lift(true); on = false; undo(); undo = null; ring.remove(); held.remove(); ring = held = null; tell('off'); }
  const fire = (n, type, x, y, down) => { const P = type.startsWith('pointer'), e = new (P ? PointerEvent : MouseEvent)(type, { bubbles: true, cancelable: true, composed: true, view: window, detail: P ? 0 : 1, clientX: x, clientY: y, screenX: x, screenY: y, button: type === 'pointermove' || type === 'mousemove' ? P ? -1 : 0 : 0, buttons: down ? 1 : 0, ...(P ? { pointerId: ID, pointerType: 'mouse', isPrimary: true, width: 1, height: 1, pressure: down ? .5 : 0 } : {}) }); e.opaHand = true; return n.dispatchEvent(e); };
  // Not the teacher's to press, and why
  function barred(n){
    if (n.closest('#opaLive,#opaLiveKeys,.ol-own,.opa-gate')) return 'no';
    const f = n.closest('input,textarea,[contenteditable]'), lab = n.closest('label'), c = f || lab && lab.control; if (c && !(c.tagName === 'INPUT' && ['checkbox', 'radio', 'range', 'button'].includes(c.type))) return c.type === 'file' ? 'no' : 'type';
    const a = n.closest('a[href]'); if (a && (a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin || a.pathname !== location.pathname)) return 'out'; if (a && GONE.includes(a.hash) || n.closest('#opaWhoBadge')) return 'own';
    return '';
  }
  const slider = (n, x, last) => { const r = n.getBoundingClientRect(), a = +(n.min || 0), z = +(n.max || 100), pad = 8, rtl = getComputedStyle(n).direction === 'rtl', t = Math.max(0, Math.min(1, (x - r.left - pad) / Math.max(1, r.width - pad * 2))), was = n.value; n.value = a + (z - a) * (rtl ? 1 - t : t); if (n.value !== was) n.dispatchEvent(new Event('input', { bubbles: true })); if (last) n.dispatchEvent(new Event('change', { bubbles: true })); };
  function down(d){
    lift(true); const p = spot(d); if (!p) return; show({ p }); const why = barred(p.n); if (why || p.n.disabled) { if (why && why !== 'no') tell(why); return; }
    const n = p.n, range = n.tagName === 'INPUT' && n.type === 'range'; press = { n, x: p.x, y: p.y, lx: p.x, ly: p.y, range, far: false }; cap = null; alive2 = setInterval(() => { if (press && performance.now() - press.t > 7000) lift(true); }, 1000); press.t = performance.now();
    if (fire(n, 'pointerdown', p.x, p.y, 1)) fire(n, 'mousedown', p.x, p.y, 1); if (range && !n.disabled) slider(n, p.x);
  }
  function move(d){ if (!press || !num(d.dx) || !num(d.dy)) return; press.t = performance.now(); const x = press.x + d.dx, y = press.y + d.dy; if (x === press.lx && y === press.ly) return; press.lx = x; press.ly = y; if (Math.hypot(d.dx, d.dy) > 8) press.far = true; show({ p: { x, y } }); const n = to(); fire(n, 'pointermove', x, y, 1); fire(n, 'mousemove', x, y, 1); if (press && press.range) slider(press.n, x); }
  const to = () => cap && cap.isConnected ? cap : press.n.isConnected ? press.n : document.body;
  function lift(lost){
    if (!press) return; const q = press, n = to(); clearInterval(alive2);
    if (lost) fire(n, 'pointercancel', q.lx, q.ly, 0); else { if (!q.far) hit(q.lx, q.ly); fire(n, 'pointerup', q.lx, q.ly, 0); fire(n, 'mouseup', q.lx, q.ly, 0); } if (q.range) slider(q.n, q.lx, true); press = null; cap = null;
    if (lost || q.range || q.n.isConnected && q.far && !q.n.contains(document.elementFromPoint(q.lx, q.ly))) return;
    const was = location.hash; fire(q.n.isConnected ? q.n : document.body, 'click', q.lx, q.ly, 0);
    // The press led to a page that's only theirs: straight back, and the teacher is told
    if (GONE.includes(location.hash)) { location.replace(was || '#home'); tell('own'); }
  }
  function wheel(d){
    if (!num(d.dx) || !num(d.dy)) return; let n = Number.isInteger(d.i) && d.i >= 0 ? mirror.node(d.i) : null; if (!n || n.closest('.ol-own')) return;
    const can = el => { const s = getComputedStyle(el); return d.dy && /auto|scroll/.test(s.overflowY) && (d.dy > 0 ? el.scrollTop < el.scrollHeight - el.clientHeight - 1 : el.scrollTop > 0) || d.dx && /auto|scroll/.test(s.overflowX) && (d.dx > 0 ? el.scrollLeft < el.scrollWidth - el.clientWidth - 1 : el.scrollLeft > 0); };
    while (n && n !== document.body && n !== document.documentElement && !can(n)) n = n.parentElement; if (!n || n === document.body || n === document.documentElement) n = document.scrollingElement; n.scrollBy({ left: d.dx, top: d.dy, behavior: 'instant' });
  }
  function set(d){ const n = mirror.node(d.i); if (!n || n.tagName !== 'SELECT' || n.disabled || !Number.isInteger(d.v) || !n.options[d.v] || n.options[d.v].disabled || n.selectedIndex === d.v) return; n.selectedIndex = d.v; for (const k of ['input', 'change']) n.dispatchEvent(new Event(k, { bubbles: true })); }
  function act(d){ if (!on || mirror.hid) return; if (d.a === 'down') down(d); else if (d.a === 'move') move(d); else if (d.a === 'up') { if (num(d.dx)) move(d); lift(false); } else if (d.a === 'drop') lift(true); else if (d.a === 'wheel') wheel(d); else if (d.a === 'set') set(d); }
  return { point, ask, act, stop(){ hide(); if (arrow) { arrow.remove(); arrow = null; } closeAsk(); end(); }, forget(){ may = false; } };
})();

// ---- What the teacher sees. Sent as small changes to the page, never as a video.
const mirror = (() => {
  // Not sent: sign-in, account, plans and the teacher's own page, what's typed into a box, and this window itself.
  const PRIVATE = ['#account', '#plans', '#teacher', '#messages'], SKIP = new Set(['SCRIPT', 'NOSCRIPT', 'TEMPLATE', 'AUDIO', 'LINK', 'META']), SOLO = new Set(['IFRAME', 'VIDEO', 'CANVAS', 'OBJECT', 'EMBED']);
  const PIECE = 3000, BEAT = 120;
  let on = false, obs, beat = 0, ids, alive, kids, next, list, attrs, texts, fresh, scrolls, vals, taps, view, place, hid, whole, epoch = 0, no = 0, open = new Map, busy = false, last = 0;
  const reset = () => { ids = new WeakMap; alive = new Map; kids = new Map; next = 1; list = new Set; attrs = new Map; texts = new Set; fresh = new WeakSet; scrolls = new Set; vals = new Map; taps = []; };
  const room = () => [document.documentElement.clientWidth || innerWidth, innerHeight]; // without a scroll bar
  const isPrivate = () => document.documentElement.classList.contains('gated') || PRIVATE.includes(location.hash) || [...document.querySelectorAll('.opa-gate')].some(g => !g.hidden && g.getClientRects().length);
  const skip = n => n.nodeType === 3 ? false : n.nodeType !== 1 || SKIP.has(n.tagName) || n.id === 'opaLive' || n.id === 'opaLiveKeys' || n.id === 'opaIntro' || n.classList.contains('ol-say') || n.classList.contains('ol-own') || n.classList.contains('opa-gate');
  const shut = el => el.nodeType === 1 && el.hasAttribute('hidden');
  const keepAttr = (el, n, v) => !/^on/i.test(n) && !['srcdoc', 'action', 'formaction', 'ping', 'placeholder'].includes(n) && (n !== 'value' || el.tagName !== 'INPUT') && (!/^(xlink:)?href$/.test(n) || v[0] === '#') && (n !== 'src' && n !== 'poster' && n !== 'srcset' || el.tagName === 'IMG' && !/^(https?:)?\/\//.test(v) && !/^(blob|javascript):/i.test(v));
  const value = el => el.tagName === 'SELECT' ? el.selectedIndex : el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.type === 'range' ? el.value : undefined;
  function pack(n){ // one node and everything under it, with a number for each
    const i = next++; ids.set(n, i); alive.set(i, n);
    if (n.nodeType === 3) return [i, n.data];
    const o = { i, g: n.localName }, a = {}; if (n.namespaceURI !== 'http://www.w3.org/1999/xhtml') o.s = 1;
    for (const x of n.attributes) if (keepAttr(n, x.name, x.value)) a[x.name] = x.value;
    if (Object.keys(a).length) o.a = a;
    if (SOLO.has(n.tagName)) { o.g = 'div'; o.z = 1; kids.set(i, []); return o; }
    const v = value(n); if (v !== undefined) { o.v = v; vals.set(i, v); }
    if (n.scrollTop || n.scrollLeft) o.y = [n.scrollLeft, n.scrollTop];
    const c = shut(n) ? [] : [...n.childNodes].filter(k => !skip(k)).map(pack); if (c.length) o.c = c;
    kids.set(i, c.map(k => Array.isArray(k) ? k[0] : k.i)); return o;
  }
  const drop = i => { alive.delete(i); vals.delete(i); for (const k of kids.get(i) || []) drop(k); kids.delete(i); };
  const known = n => { const i = ids.get(n); return i && alive.has(i) ? i : 0; };
  function note(rs){ for (const r of rs) {
    if (r.type === 'childList') { list.add(r.target); r.addedNodes.forEach(n => fresh.add(n)); }
    else if (r.type === 'characterData') texts.add(r.target);
    else { if (!attrs.has(r.target)) attrs.set(r.target, new Set); attrs.get(r.target).add(r.attributeName); if (r.attributeName === 'hidden') list.add(r.target); }
  } }
  const rootAttrs = el => Object.fromEntries([...el.attributes].filter(x => keepAttr(el, x.name, x.value)).map(x => [x.name, x.value]));
  function all(){ obs.takeRecords(); reset(); hid = isPrivate(); view = innerWidth + 'x' + innerHeight; place = location.hash; const w = room();
    if (hid) return { p: 1, w }; const b = document.body; ids.set(b, 1); alive.set(1, b); next = 2; const c = [...b.childNodes].filter(k => !skip(k)).map(pack); kids.set(1, c.map(k => Array.isArray(k) ? k[0] : k.i));
    return { all: 1, w, s: [...document.head.querySelectorAll('style')].slice(2).filter(x => x.id !== 'olCss' && x.textContent.length < 40000).map(x => x.textContent),  h: rootAttrs(document.documentElement), b: rootAttrs(b), c, y: [scrollX, scrollY] }; }
  function diff(){
    note(obs.takeRecords()); if (isPrivate() !== hid) return all(); if (hid) return null;
    const o = {}, born = next, put = (k, v) => (o[k] = o[k] || []).push(v);
    for (const el of list) { const i = known(el); if (!i || i >= born || SOLO.has(el.tagName)) continue;
      const was = kids.get(i) || [], now = shut(el) ? [] : [...el.childNodes].filter(k => !skip(k)).map(k => { const j = known(k); return j && !fresh.has(k) && was.includes(j) ? j : pack(k); }), nums = now.map(k => typeof k === 'number' ? k : Array.isArray(k) ? k[0] : k.i);
      const gone = was.filter(j => !nums.includes(j)); if (!gone.length && was.length === nums.length && was.every((j, x) => j === nums[x])) continue; gone.forEach(drop); kids.set(i, nums); put('c', [i, now]); }
    for (const [el, names] of attrs) { const root = el === document.documentElement; const i = root ? 0 : known(el); if (!root && (!i || i >= born)) continue; for (const n of names) { const v = el.getAttribute(n); if (v === null || keepAttr(el, n, v)) put('a', [i, n, v]); } }
    for (const t of texts) { const i = known(t); if (i && i < born) put('t', [i, t.data]); }
    list.clear(); attrs.clear(); texts.clear(); fresh = new WeakSet;
    for (const el of document.querySelectorAll('select,input')) { const i = known(el), v = i ? value(el) : undefined; if (v !== undefined && vals.get(i) !== v) { vals.set(i, v); put('v', [i, v]); } }
    for (const el of scrolls) { if (el === document) put('y', [0, scrollX, scrollY]); else { const i = known(el); if (i) put('y', [i, el.scrollLeft, el.scrollTop]); } } scrolls.clear();
    if (view !== innerWidth + 'x' + innerHeight) { view = innerWidth + 'x' + innerHeight; o.w = room(); }
    if (place !== location.hash) { place = location.hash; o.n = 1; } // another page of the app: the teacher goes along
    if (taps.length) { o.p = taps; taps = []; }
    return Object.keys(o).length ? o : null;
  }
  async function squeeze(s){ const raw = new TextEncoder().encode(s); let z = 0, b = raw;
    if (raw.length > 700 && window.CompressionStream) { try { b = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); z = 1; } catch (e) { b = raw; } }
    let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return [btoa(t), z]; }
  async function tick(){
    if (!on || busy || document.visibilityState !== 'visible') return;
    // Two changes on the way at most. If no answer comes for 4 seconds, start over with the whole page.
    if (open.size && Date.now() - last > 4000) { open.clear(); whole = true; }
    if (open.size > 1) return;
    busy = true; try {
      const d = whole ? all() : diff(); if (!d) return;
      if (whole) { whole = false; epoch++; no = 0; } const e = epoch, f = no++; open.set(e + ':' + f, 1); last = Date.now();
      const [s, z] = await squeeze(JSON.stringify(d)), n = Math.ceil(s.length / PIECE);
      for (let i = 0; i < n; i++) { if (!on || e !== epoch) return; post('bit', { e, f, i, n, z, s: s.slice(i * PIECE, (i + 1) * PIECE) }); if (i % 4 === 3) await new Promise(r => setTimeout(r, 60)); }
    } catch (err) { console.error(err); whole = true; } finally { busy = false; }
  }
  const tap = e => { if (e.target.closest && e.target.closest('#opaLive,#opaLiveKeys,.ol-say,.ol-own')) return; if (e.opaHand) return; if (e.type === 'pointermove' && !(e.buttons & 1)) return; const p = [Math.round(e.clientX), Math.round(e.clientY), e.type === 'pointermove' ? 0 : 1]; if (!p[2] && taps.length && !taps[taps.length - 1][2]) taps.pop(); if (taps.length < 20) taps.push(p); };
  const slide = e => { scrolls.add(e.target); };
  return {
    start(){ if (!on) { on = true; reset(); obs = new MutationObserver(note); obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      addEventListener('pointerdown', tap, true); addEventListener('pointermove', tap, true); document.addEventListener('scroll', slide, true); beat = setInterval(tick, BEAT); } open.clear(); whole = true; tick(); },
    stop(){ if (!on) return; on = false; obs.disconnect(); clearInterval(beat); open.clear(); removeEventListener('pointerdown', tap, true); removeEventListener('pointermove', tap, true); document.removeEventListener('scroll', slide, true); reset(); hand.stop(); },
    // The part of the page the teacher means, by its number. Nothing while a private page is open.
    node(i){ if (!on || hid || isPrivate()) return null; const n = i === 0 ? document.documentElement : alive.get(i); return n && n.nodeType === 1 && n.isConnected ? n : null; },
    get hid(){ return isPrivate(); },
    ack(f){ open.delete(f); }, again(){ if (on) { open.clear(); whole = true; } },
    // The teacher scrolled ahead and brings the student along. Scrolling is all it can do here.
    move({ i, x, y }){ if (!on || hid || ![x, y].every(Number.isFinite)) return; const el = !i ? document.scrollingElement : alive.get(i); if (el && !el.closest('#opaLive')) el.scrollTo({ left: x, top: y, behavior: 'smooth' }); }
  };
})();
window.opaLive = { open, close, changed, get on(){ return !!box; } };
})();
