// The guided tour (Bryant, Dec 30, by voice): "like when people first log in ... give them the overview of everything.
// Just all the features, everything step by step."
// It opens once by itself for a student who is new here (the one Home marks "Start here"), after the intro and anything
// else that opens with the app. Anyone can take it again from About, or from the end of the path on Home. ?tour in the
// address opens it too, for trying it out. It only points at what is on this person's screen: Join live session, the
// practice list, messages and the portal have a step only for those who have them.
(() => {
const $ = s => document.querySelector(s), html = document.documentElement;
const has = v => typeof v !== 'undefined' && !!v;
const who = () => typeof opaProfile !== 'undefined' && opaProfile ? opaProfile.id : 'me';
const seenKey = () => 'opaTour:' + who();
const inApp = () => html.classList.contains('opa-app');
const here = () => location.hash.slice(1) || 'home';
const on = e => !!e && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
// the portal's button is on the page twice, one for a phone and one for wider screens: point at the one that shows
const find = q => [...document.querySelectorAll(q)].find(on) || $(q);
const stop = h => '#hmPath .hm-stop[href="#' + h + '"]';

// at: the page the step is on. el: what it points at (none: a card in the middle). opt: only for those who have it.
const STEPS = [
  { at: 'home', head: 'Welcome to One Path Away', say: 'Here is everything you can do, one step at a time. It takes about two minutes.' },
  { at: 'home', el: '#hmPath', head: 'Follow your path', say: 'Warm Up, Listen, Read, Play. Tap a step to open it, and slide to see what comes next.' },

  { at: 'step-warm', part: 'Warm Up', el: stop('first'), head: 'Wake up your fingers', say: 'Warm-Up Zone has quick games and first exercises for your fingers, the keys and the beat.' },
  { at: 'step-warm', part: 'Warm Up', el: stop('discovery'), head: 'Press any key', say: 'Discovery Mode names what you play: one note, an interval or a whole chord.' },

  { at: 'step-create', part: 'Listen', el: stop('ear'), head: 'Train your ear', say: 'Name what you hear, sing it, and play it back.' },
  { at: 'step-create', part: 'Listen', el: stop('progressions'), head: 'Chords become songs', say: 'Play the chord moves behind real music, in every key, with bass and drums.' },
  { at: 'step-create', part: 'Listen', el: stop('improv'), head: 'Make your own music', say: 'Learn a short lick, then make it yours with blues, gospel and jazz.' },

  { at: 'step-read', part: 'Read', el: stop('notes'), head: 'Read the notes', say: 'Go from single notes to intervals and full chords on the staff.' },
  { at: 'step-read', part: 'Read', el: stop('rhythm'), head: 'Feel the beat', say: 'Tap rhythms, count them, add up the beats and pick out what you hear.' },
  { at: 'step-read', part: 'Read', el: stop('path'), head: 'See how music fits', say: 'Understanding the Path shows how small steps build chords and scales.' },

  { at: 'step-play', part: 'Play', el: stop('library'), head: 'Every scale, every key', say: 'Fingering and sheet music guide you, and drums keep you company.' },
  { at: 'step-play', part: 'Play', el: stop('paths'), head: 'Grow scales into chords', say: 'Put chords under a melody and take it through all 12 keys.' },
  { at: 'step-play', part: 'Play', el: stop('arps'), head: 'Play chords note by note', say: 'Arpeggios stretch your hands up and down the keyboard.' },
  { at: 'step-play', part: 'Play', el: stop('songs'), head: 'Play real songs', say: 'Folk, gospel, classical and Christmas music, one milestone at a time.' },

  { at: 'notes', part: 'How it works', el: '#libNotes .ng-pp', head: 'Learn, Practice, Play', say: 'You\'ll see these as you go. Learn shows you how. Practice lets you take your time. Play puts you to the test.' },
  { at: 'notes', part: 'How it works', el: '#ngHome .rh-walk', head: 'Earn your stars', say: 'Every circle is a level. Start at 1, light up stars and keep climbing.' },

  { at: 'home', part: 'Your tools', el: '#hmMidi', head: 'Connect your piano', say: () => typeof OPA_IOS !== 'undefined' && OPA_IOS && !inApp()
      ? 'Tap here to see how to play along on an iPhone or iPad.' : 'Plug in a digital piano and tap here, so the app can hear what you play.' },
  { at: 'home', part: 'Your tools', el: '#hmChal', opt: true, head: '30-Day Challenge', say: 'Pick your track and follow the path, 15 minutes a day or less.' },
  { at: 'home', part: 'Your tools', el: '#hmRoom', opt: true, head: 'Join your lesson', say: 'When it\'s lesson time, one tap takes you to your live session.' },
  { at: 'home', part: 'Your tools', el: '#hmList', opt: true, head: 'Your practice list', say: 'See what to get ready before your next lesson, and check it off.' },
  { at: 'home', part: 'Your tools', el: '#hmTalk', opt: true, head: 'Message your teacher', say: 'Stuck between lessons? Send a note.' },
  { at: 'home', part: 'Your tools', el: '#hmMarvel', opt: true, head: 'Piano Marvel', say: 'Your shortcut to Piano Marvel, if you use it.' },
  { at: 'home', part: 'Your tools', el: '.hm-port:not([hidden])', opt: true, head: 'Your student portal', say: 'Your video lessons and your account are one tap away.' },
  { at: 'home', part: 'Your tools', el: '#opaWhoBadge', opt: true, head: 'This is you', say: () => typeof opaProfiles !== 'undefined' && opaProfiles && opaProfiles.length > 1
      ? 'Your stars save under your name. Tap it to switch students.' : 'Your stars and scores save under your name.' },
  { at: 'home', part: 'Your tools', el: '#hmAcct', head: 'See your progress', say: 'At the end of the path, open this to see the rounds you\'ve finished.' },

  { at: 'home', head: 'You\'re one path away', say: 'Start with Warm Up. You can take this tour again from About.', last: true }
];

let T = null; // the tour that is open: { list, i, box, hole, card, raf, was }

const css = document.createElement('style');
css.textContent = `
#opaTour{position:fixed;inset:0;z-index:2147483000;touch-action:none;font-family:Montserrat,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
#opaTour .ot-dim{position:absolute;inset:0;background:rgba(7,8,16,.82)}
#opaTour .ot-hole{position:absolute;border-radius:24px;box-shadow:0 0 0 2px #ffd978,0 0 26px 4px rgba(255,217,120,.45),0 0 0 200vmax rgba(7,8,16,.8);pointer-events:none;transition:left .25s,top .25s,width .25s,height .25s}
#opaTour .ot-card{position:absolute;box-sizing:border-box;width:min(390px,calc(100vw - 24px));max-height:calc(100% - 24px);overflow:auto;padding:18px 18px 14px;border-radius:24px;background:#1d1c33;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(217,180,106,.7),0 22px 50px -18px #000;outline:none}
#opaTour .ot-top{display:flex;justify-content:space-between;gap:10px;margin:0 0 6px;font:700 12px/1.2 Montserrat,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#ffd978}
#opaTour h2{margin:0 0 6px;font:600 29px/1.1 'Cormorant Garamond',Georgia,serif;color:#fff;text-wrap:balance}
#opaTour p{margin:0;font:500 15.5px/1.45 Montserrat,system-ui,sans-serif;color:#dedce9}
#opaTour .ot-line{height:4px;margin:14px 0 12px;border-radius:4px;background:rgba(255,255,255,.12)}
#opaTour .ot-line i{display:block;height:100%;border-radius:4px;background:#ffd978;transition:width .25s}
#opaTour .ot-acts{display:flex;align-items:center;gap:8px}
#opaTour button{min-height:46px;border:0;border-radius:999px;padding:10px 18px;font:700 15px Montserrat,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
#opaTour button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#opaTour .ot-skip{margin-right:auto;padding-left:4px;padding-right:8px;background:none;color:#b9b6cc}
#opaTour .ot-back{background:rgba(255,255,255,.1);color:#fff}
#opaTour .ot-next{background:#ffd978;color:#1b1f4b;min-width:104px}
#opaTour .ot-skip{white-space:nowrap}
@media (max-height:620px),(max-width:360px){#opaTour .ot-card{padding:10px 12px 9px;border-radius:18px}#opaTour .ot-top{margin-bottom:2px;font-size:10.5px}#opaTour h2{margin-bottom:2px;font-size:21px}#opaTour p{font-size:13px;line-height:1.35}#opaTour .ot-line{margin:7px 0 6px}#opaTour button{min-height:36px;padding:6px 14px;font-size:13.5px}#opaTour .ot-next{min-width:88px}}
@media (prefers-reduced-motion:reduce){#opaTour .ot-hole,#opaTour .ot-line i{transition:none}}
.he-more #hmTour{cursor:pointer}
`;
document.head.appendChild(css);

// nothing else is on the screen: signed in, the right student picked, the intro over and no card or pop-up open
function clear(){
  if (html.classList.contains('gated') || html.classList.contains('intro-on') || html.classList.contains('opa-focus')) return false;
  if (!has(typeof opaUser !== 'undefined' && opaUser) && !has(typeof opaSubActive !== 'undefined' && opaSubActive)) return false;
  if (typeof opaUser !== 'undefined' && opaUser && !opaProfiles) return false;
  if (typeof INTRO !== 'undefined' && (INTRO.on || introDue())) return false;
  if (typeof OPA_VIEW !== 'undefined' && OPA_VIEW) return false; // the teacher, looking at a student's app
  if (typeof opaLive !== 'undefined' && opaLive && opaLive.on) return false; // in a lesson
  return !$('.mi-shade') && !$('.qrs') && !$('#opaScan:not([hidden])');
}
// New here: no section opened yet and nothing earned on this device
function fresh(){
  if (hrBeen().been.length) return false;
  const mine = new RegExp('^(lpp|lppc|tp|fs1|nk1|gm1|ab1|pg1):' + who() + '(:|$)'), alone = typeof opaProfiles === 'undefined' || !opaProfiles || opaProfiles.length < 2;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine.test(k) || (alone && /^(ngBest|earBest|rhBest|ctBest|tpBest):/.test(k))) return false; }
  return true;
}

function place(){
  if (!T) return;
  const s = T.list[T.i], vw = html.clientWidth, vh = innerHeight, card = T.card, ch = card.offsetHeight, cw = card.offsetWidth;
  const el = s.el && here() === s.at ? find(s.el) : null;
  let r = null;
  if (on(el)) {
    const b = el.getBoundingClientRect(), pad = el.id === 'hmPath' ? 0 : 8;
    const x = Math.max(4, b.left - pad), y = Math.max(4, b.top - pad), w = Math.min(vw - 4, b.right + pad) - x, h = Math.min(vh - 4, b.bottom + pad) - y;
    if (w > 8 && h > 8) r = { x, y, w, h };
  }
  T.dim.hidden = !!r; T.hole.hidden = !r;
  let x = (vw - cw) / 2, y = (vh - ch) / 2;
  if (r) {
    Object.assign(T.hole.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    x = Math.max(12, Math.min(vw - cw - 12, r.x + r.w / 2 - cw / 2));
    const below = vh - (r.y + r.h), above = r.y;
    if (below >= ch + 20) y = r.y + r.h + 12;
    else if (above >= ch + 20) y = r.y - ch - 12;
    else if (vw - (r.x + r.w) >= cw + 20) { x = r.x + r.w + 12; y = Math.max(12, Math.min(vh - ch - 12, r.y)); }
    else if (r.x >= cw + 20) { x = r.x - cw - 12; y = Math.max(12, Math.min(vh - ch - 12, r.y)); }
    else y = below > above ? vh - ch - 12 : 12; // it has to lie over part of what it shows
  }
  card.style.left = Math.round(Math.max(12, x)) + 'px'; card.style.top = Math.round(Math.max(12, y)) + 'px';
}
function follow(){ if (!T) return; if (html.classList.contains('gated') || (typeof opaLive !== 'undefined' && opaLive && opaLive.on)) { end(true); return; } place(); T.raf = requestAnimationFrame(follow); }

// bring what the step points at onto the screen: the path slides sideways, a page scrolls
function reveal(){
  if (!T) return;
  const s = T.list[T.i], el = s.el && find(s.el), path = $('#hmPath');
  if (!s.el && s.at === 'home') { path.scrollLeft = 0; return; }
  if (!on(el)) return;
  if (el !== path && path.contains(el)) { const a = el.getBoundingClientRect(), b = path.getBoundingClientRect(); path.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2); return; }
  if (el === path) { path.scrollLeft = 0; return; }
  // a part of a page: near the top when the card wouldn't fit beside it where it is
  const a = el.getBoundingClientRect(), room = T.card.offsetHeight + 32;
  if (a.top < 80 || a.bottom > innerHeight - 8 || (a.top < room && innerHeight - a.bottom < room)) window.scrollBy(0, a.top - (el.closest('#ngHome') ? 150 : 84)); // Note Reading keeps its three tabs stuck to the top
}
function show(i){
  if (!T) return;
  T.i = Math.max(0, Math.min(T.list.length - 1, i));
  const s = T.list[T.i], n = T.list.length, first = T.i === 0, last = !!s.last;
  if (here() !== s.at) go(s.at);
  T.card.querySelector('.ot-part').textContent = s.part || 'Quick tour';
  T.card.querySelector('.ot-n').textContent = first || last ? '' : T.i + ' of ' + (n - 2);
  T.card.querySelector('h2').textContent = s.head;
  T.card.querySelector('p').textContent = typeof s.say === 'function' ? s.say() : s.say;
  T.card.querySelector('.ot-line i').style.width = (T.i / (n - 1) * 100) + '%';
  T.card.querySelector('.ot-back').hidden = first;
  T.card.querySelector('.ot-skip').textContent = last ? 'Done' : first ? 'Not now' : 'Skip tour';
  T.card.querySelector('.ot-next').textContent = last ? 'Start Warm Up' : first ? 'Show me' : 'Next';
  clearTimeout(T.t1); clearTimeout(T.t2); T.t1 = setTimeout(reveal, 60); T.t2 = setTimeout(reveal, 450); // again once a page has settled
  T.card.querySelector('.ot-next').focus({ preventScroll: true });
}
function end(quiet, to){
  if (!T) return;
  cancelAnimationFrame(T.raf); clearTimeout(T.t1); clearTimeout(T.t2); T.box.remove(); T = null;
  if (!quiet) { go(to || 'home'); if (!to) { window.scrollTo(0, 0); $('#hmPath').scrollLeft = 0; } }
}
function open(){
  if (T || !clear() || here() !== 'home') return;
  const list = STEPS.filter(s => !s.opt || on(find(s.el)));
  const box = document.createElement('div'); box.id = 'opaTour';
  box.innerHTML = '<div class="ot-dim"></div><div class="ot-hole" hidden></div><div class="ot-card" role="dialog" aria-modal="true" aria-labelledby="otHead" aria-describedby="otSay">' +
    '<div class="ot-top"><span class="ot-part"></span><span class="ot-n"></span></div><h2 id="otHead"></h2><p id="otSay" aria-live="polite"></p><div class="ot-line"><i></i></div>' +
    '<div class="ot-acts"><button type="button" class="ot-skip"></button><button type="button" class="ot-back">Back</button><button type="button" class="ot-next"></button></div></div>';
  document.body.appendChild(box);
  T = { list, i: 0, box, dim: box.querySelector('.ot-dim'), hole: box.querySelector('.ot-hole'), card: box.querySelector('.ot-card') };
  box.addEventListener('click', e => {
    e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('ot-back')) show(T.i - 1);
    else if (b.classList.contains('ot-skip')) end();
    else if (T.list[T.i].last) end(false, 'step-warm');
    else show(T.i + 1);
  });
  try { localStorage.setItem(seenKey(), '1'); } catch (e) {} // once: leaving in the middle doesn't bring it back
  try { stopAllSound(); } catch (e) {}
  show(0); follow();
}
// while it's open, the keys belong to the tour
window.addEventListener('keydown', e => {
  if (!T) return;
  e.stopPropagation();
  if (e.key === 'Escape') { e.preventDefault(); end(); }
  else if (e.key === 'ArrowRight' && !T.list[T.i].last) { e.preventDefault(); show(T.i + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); show(T.i - 1); }
  else if (e.key === 'Tab') { e.preventDefault(); const f = [...T.card.querySelectorAll('button')].filter(b => !b.hidden), at = f.indexOf(document.activeElement); f[(at + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); }
}, true);

// Take it again: About, beside Watch the intro, and the end of the path on Home
function again(){ go('home'); window.scrollTo(0, 0); setTimeout(open, 350); }
const intro = $('#hmIntro');
if (intro) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ab-intro'; b.id = 'abTour'; b.textContent = 'Take the tour'; b.style.marginLeft = '8px'; b.addEventListener('click', again); intro.after(b); }
const more = $('#heMore');
if (more) { const a = document.createElement('a'); a.id = 'hmTour'; a.href = '#home'; a.textContent = 'Tour'; a.addEventListener('click', e => { e.preventDefault(); again(); }); more.appendChild(a); }

// By itself: once Home has been clear for a moment
let forced = /[?&]tour\b/.test(location.search), ready = 0;
setInterval(() => {
  if (T || document.hidden) return;
  let due = false;
  try {
    due = here() === 'home' && clear() && (forced || (!(typeof opaTeacher !== 'undefined' && opaTeacher) && !localStorage.getItem(seenKey()) && fresh()));
  } catch (e) {}
  ready = due ? ready + 1 : 0;
  if (ready >= 3) { ready = 0; forced = false; open(); }
}, 400);
window.opaTour = { open: again };
})();
