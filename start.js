/* The welcome questions a new One Path Away member answers once (Bryant, Dec 25, 2026: "those questions should be in the app when people sign up for the app").
   The four questions, their answers, the order and which ones have to be answered come word for word from his Membership.io Hub (its first sign-in, "Please answer the
   following questions"). The small lines under them are not from the Hub. Change a question here and it changes in the app, on start.html and on his business page.
   k: the short name an answer is kept under; the server only takes the ones in opa_welcome__clean (change both). many: how many can be picked. skip: can be left empty.
   Where they come is one word in pay.js, ask: 'quiz' (the questions, a path made from the answers, then the prices) or 'after' (paid, signed in, then the questions). */
window.OPA_START = (function () {
  var Q = [
    { k: 'genre', q: 'What is your favorite genre of music?', hint: 'Pick as many as you like, or skip this one.', many: 6, skip: true, short: 'Favorite music',
      a: [['classical', 'Classical'], ['jazz', 'Jazz'], ['christian', 'Contemporary Christian'], ['pop', 'Pop'], ['gospel', 'Gospel'], ['rnb', 'R&B']] },
    { k: 'level', q: 'Which of the following best describes you?', hint: 'Pick one. Every level is welcome.', many: 1, wide: true, short: 'Where they are',
      a: [['new', "I'm a complete beginner.", " I've never played the piano or read sheet music before."],
        ['basics', 'I know a few basics,', " like some note names or simple hand positions, but I haven't really played songs or need a refresher on fundamentals."],
        ['ear', 'I can pick out simple tunes or chords by ear,', ' or I learned a little long ago. I lack consistent technique, sight-reading skills, or music theory knowledge.'],
        ['lessons', "I've had some lessons before.", ' I can read simple sheet music, play hands together, and know basic scales and chords.'],
        ['more', 'I want to improve my ability to play by ear,', ' refine my technique and expression, and learn more challenging pieces systematically.']] },
    { k: 'why', q: 'What fuels your passion for piano?', hint: 'Select all that apply.', many: 6, short: 'What fuels their passion',
      a: [['culture', 'Embrace cultural richness'], ['mind', 'Unlock cognitive potential'], ['people', 'Forge meaningful connections'], ['feel', 'Elevate emotional well-being'], ['joy', 'Lifelong enjoyment'], ['self', 'Self expression']] },
    { k: 'hard', q: 'What are your biggest challenges?', hint: 'Pick your top 3.', many: 3, wide: true, short: 'Biggest challenges',
      a: [['theory', "I'm confused by theory"], ['mistakes', "I'm afraid of making mistakes"], ['byear', 'I get frustrated trying to play by ear'], ['sight', 'Sight-reading is difficult and slow'], ['memory', "It's hard for me to memorize music"],
        ['hands', 'I struggle when I try to play different rhythms with both hands'], ['time', "It's hard to keep time with the metronome"], ['tired', 'My hands get tired'], ['bored', 'I get bored practicing'],
        ['sound', "I practice a lot, but still doesn't sound the way I want it to"]] }
  ];
  var KEY = 'opaStart', DAYS = 7;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // only answers that can be given, in the questions' own order. Null when one that is needed is missing
  function clean(a) {
    var out = {}, ok = !!a && typeof a === 'object';
    if (ok) Q.forEach(function (q) { var v = Array.isArray(a[q.k]) ? a[q.k] : []; v = q.a.map(function (x) { return x[0]; }).filter(function (x) { return v.indexOf(x) >= 0; }); if (v.length > q.many || !v.length && !q.skip) ok = false; out[q.k] = v; });
    return ok ? out : null;
  }
  // Answers wait on this device only until they are saved: given before paying, or when the save didn't go through. Someone who leaves without paying has sent
  // nothing anywhere: no email is kept with them, and after 7 days they are thrown away. email: whose they are, once they are signed in
  function hold(a, email) { try { localStorage.setItem(KEY, JSON.stringify({ a: a, e: email || '', t: Date.now() })); } catch (e) {} }
  function held(email) { try { var h = JSON.parse(localStorage.getItem(KEY)); if (h && !(Date.now() - h.t < DAYS * 864e5)) { drop(); h = null; } return h && (!h.e || !email || h.e === email) ? clean(h.a) : null; } catch (e) { return null; } }
  function drop() { try { localStorage.removeItem(KEY); } catch (e) {} }

  var CSS = '.ws{position:relative;width:100%;max-width:640px;margin:0 auto;padding:max(24px,4vh,env(safe-area-inset-top,0px)) 20px max(28px,env(safe-area-inset-bottom,0px));color:#ececf1;font:500 17px/1.45 Montserrat,-apple-system,system-ui,sans-serif;text-align:center;-webkit-font-smoothing:antialiased}' +
    '.ws-over{position:fixed;inset:0;z-index:10000;overflow:auto;overscroll-behavior:contain;background:radial-gradient(1.2px 1.2px at 12% 18%,rgba(255,255,255,.5),transparent),radial-gradient(1.4px 1.4px at 68% 12%,rgba(255,244,214,.55),transparent),radial-gradient(1px 1px at 86% 31%,rgba(255,255,255,.4),transparent),radial-gradient(90% 55% at 0% 100%,#26266a 0%,rgba(38,38,106,0) 70%),radial-gradient(80% 50% at 100% 0%,#33264f 0%,rgba(51,38,79,0) 70%),#0f1020}' +
    '.ws *{box-sizing:border-box}.ws img{display:block;width:112px;height:auto;margin:0 auto}' +
    '.ws-bar{display:flex;justify-content:center;gap:7px;margin:20px 0 0;padding:0;list-style:none}.ws-bar i{width:46px;height:7px;border-radius:4px;background:rgba(255,255,255,.17);transition:background .3s}.ws-bar i.on{background:var(--c)}' +
    '.ws .ws-n{margin:12px 0 0;font:600 14px/1.2 Montserrat,-apple-system,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#e5c88a}' +
    '.ws h1{margin:8px 0 0;font:600 clamp(33px,6.4vw,46px)/1.08 "Cormorant Garamond",Georgia,serif;color:#fff;letter-spacing:-.005em;text-wrap:balance}.ws h1:focus{outline:0}' +
    '.ws .ws-h{margin:8px 0 0;color:#d3d3e0}' +
    '.ws-a{display:grid;grid-template-columns:1fr 1fr;gap:11px;margin:22px 0 0;padding:0;border:0;min-width:0;text-align:left}.ws-a.wide{grid-template-columns:1fr}' +
    '.ws-a label{position:relative;display:flex;align-items:center;gap:13px;min-height:58px;padding:12px 16px;border-radius:20px;cursor:pointer;font-size:16.5px;font-weight:600;line-height:1.35;color:#f3f3f8;background:linear-gradient(120deg,rgba(255,255,255,.095),rgba(255,255,255,.05));box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.13);transition:background .15s,box-shadow .15s,opacity .15s}' +
    '.ws-a label span{min-width:0;overflow-wrap:anywhere}.ws-a label small{font-size:15px;font-weight:500;color:#cfcfdd}' +
    '.ws-a input{position:absolute;opacity:0;width:100%;height:100%;left:0;top:0;margin:0;cursor:pointer}' +
    '.ws-a i{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:8px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.42);color:transparent}.ws-a.one i{border-radius:50%}.ws-a i svg{width:16px;height:16px}' +
    '.ws-a label:has(input:checked){background:linear-gradient(120deg,rgba(245,197,66,.22),rgba(245,197,66,.12));box-shadow:inset 0 0 0 2px #f5c542}.ws-a input:checked+i{background:#f5c542;box-shadow:none;color:#1c1530}' +
    '.ws-a label:has(input:focus-visible){outline:3px solid #fff;outline-offset:3px}.ws-a.full label:not(:has(input:checked)){opacity:.5}' +
    '@media (hover:hover){.ws-a label:hover{box-shadow:inset 0 0 0 1.5px rgba(245,197,66,.6)}.ws-a label:hover:has(input:checked){box-shadow:inset 0 0 0 2px #f5c542}}' +
    '.ws .ws-f{min-height:25px;margin:14px 0 0;color:#ffe39a;font-weight:600;font-size:16px}' +
    '.ws-go{display:grid;place-items:center;width:100%;min-height:58px;margin-top:8px;padding:12px 18px;border:0;border-radius:29px;cursor:pointer;background:linear-gradient(#ffdc7c,#f0b645);color:#1c1530;font:700 18px/1.2 Montserrat,-apple-system,system-ui,sans-serif;box-shadow:0 0 0 1.5px #ffe9b0,0 0 44px -6px rgba(245,197,66,.55)}.ws-go:disabled{opacity:.6;cursor:default}' +
    '.ws-l{display:inline-block;min-height:44px;margin-top:8px;padding:9px 12px;border:0;background:none;cursor:pointer;color:#ffe39a;font:600 16px/1.4 Montserrat,-apple-system,system-ui,sans-serif}' +
    '.ws :is(.ws-go,.ws-l,a):focus-visible{outline:3px solid #fff;outline-offset:3px}.ws .ws-p{margin:12px 0 0;font-size:14.5px;color:#b7b7c8}.ws .ws-p a{color:#ffe39a}' +
    '@media (max-width:560px){.ws-a label{padding:11px 13px;gap:11px;font-size:16px}}@media (max-width:430px){.ws-a:not(.wide){gap:9px}.ws-a:not(.wide) label{font-size:15px;gap:9px;padding:10px 11px}.ws-a:not(.wide) i{width:22px;height:22px;border-radius:7px}}@media (max-width:340px){.ws-a{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.ws *{transition:none}}';
  var C = ['#7fd98c', '#f5c542', '#62b8f0', '#f27bb0'], TICK = '<i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8.500l3.300 3.300L13 5" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';

  function css() { if (!document.getElementById('wsCss')) { var s = document.createElement('style'); s.id = 'wsCss'; s.textContent = CSS; document.head.append(s); } }
  /* Shows the questions one at a time in box. o.done(answers) runs at the end and may give back a promise: false or a failure keeps the person here, with a way on.
     o.out: a way out under the first question, called o.outName. o.last: the last button's words. o.start: answers to begin with */
  function show(box, o) {
    css(); var at = 0, A = {}, tries = 0, el = document.createElement('div'), $ = function (x) { return el.querySelector(x); };
    Q.forEach(function (q) { A[q.k] = o.start && o.start[q.k] ? o.start[q.k].slice() : []; }); el.className = 'ws'; box.append(el);
    function draw(focus) {
      var q = Q[at], last = at === Q.length - 1, one = q.many === 1;
      el.innerHTML = '<img src="dma-logo-white.png" width="520" height="392" alt="Durham Music Academy LLC"><div class="ws-bar" aria-hidden="true">' + Q.map(function (x, i) { return '<i style="--c:' + C[i] + '"' + (i <= at ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
        '<p class="ws-n">Question ' + (at + 1) + ' of ' + Q.length + '</p><h1 tabindex="-1" id="wsQ">' + esc(q.q) + '</h1><p class="ws-h" id="wsH">' + esc(q.hint) + '</p>' +
        '<fieldset class="ws-a' + (q.wide ? ' wide' : '') + (one ? ' one' : '') + '" aria-labelledby="wsQ" aria-describedby="wsH">' + q.a.map(function (a) {
          return '<label><input type="' + (one ? 'radio' : 'checkbox') + '" name="ws" autocomplete="off" value="' + a[0] + '"' + (A[q.k].indexOf(a[0]) >= 0 ? ' checked' : '') + '>' + TICK + '<span>' + esc(a[1]) + (a[2] ? '<small>' + esc(a[2]) + '</small>' : '') + '</span></label>'; }).join('') + '</fieldset>' +
        '<p class="ws-f" role="status"></p><button type="button" class="ws-go"></button>' + (at ? '<button type="button" class="ws-l" data-b>Go back</button>' : o.out ? '<button type="button" class="ws-l" data-o>' + esc(o.outName || 'Sign out') + '</button>' : '') +
        '<p class="ws-p">Only Bryant at Durham Music Academy sees your answers. <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>';
      var go = $('.ws-go'), say = function (t) { $('.ws-f').textContent = t || ''; };
      var mark = function () { $('.ws-a').classList.toggle('full', !one && q.many < q.a.length && A[q.k].length >= q.many); go.textContent = last ? o.last || 'Finish' : q.skip && !A[q.k].length ? 'Skip' : 'Continue'; };
      el.querySelectorAll('.ws-a input').forEach(function (i) { i.addEventListener('change', function () {
        var v = A[q.k], n = v.indexOf(i.value); say();
        if (one) A[q.k] = [i.value];
        else if (!i.checked) { if (n >= 0) v.splice(n, 1); }
        else if (v.length >= q.many) { i.checked = false; say("That's your top " + q.many + '. Tap one to take it out first.'); }
        else if (n < 0) v.push(i.value);
        mark();
      }); });
      go.addEventListener('click', function () {
        if (!q.skip && !A[q.k].length) { say(one ? 'Pick the one that fits you best.' : 'Pick at least one to go on.'); return; }
        if (!last) { at++; draw(true); return; }
        go.disabled = true; say(o.saving || ''); var a = clean(A);
        Promise.resolve().then(function () { return o.done(a, tries); }).then(function (r) { if (r === false) throw 0; }).catch(function () { tries++; go.disabled = false; say("Your answers couldn't be saved just now. Tap Finish to try again."); });
      });
      if ($('[data-b]')) $('[data-b]').addEventListener('click', function () { at--; draw(true); });
      if ($('[data-o]')) $('[data-o]').addEventListener('click', o.out);
      mark(); if (focus) { (box.scrollTo ? box : window).scrollTo(0, 0); scrollTo(0, 0); $('h1').focus({ preventScroll: true }); }
    }
    draw(!!o.focus);
    return { close: function () { el.remove(); } };
  }

  /* In the app, right after sign-in. ask(name, args) calls the server. It never keeps anybody out: no answer from the server means no questions today,
     and a save that fails twice lets them in, with the answers waiting here for the next sign-in. */
  function app(o) {
    var save = function (a) { return Promise.race([o.ask('opa_welcome_save', { p: a }), new Promise(function (r) { setTimeout(function () { r(null); }, 9000); })]).then(function (r) { return r === true; }, function () { return false; }); };
    var h = held(o.email), first = h ? save(h) : Promise.resolve(false);
    return first.then(function (ok) {
      if (ok || h) { if (ok) drop(); return; } // given before paying, or left over from last time
      return new Promise(function (go) {
        var box = document.createElement('div'); box.className = 'ws-over'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'wsQ'); document.body.append(box); if (o.on) o.on();
        show(box, { focus: true, saving: 'Saving your answers...', out: o.out, done: function (a, tries) { return save(a).then(function (ok) { if (!ok && !tries) return false; if (!ok) hold(a, o.email); else drop(); box.remove(); go(); }); } });
      });
    });
  }
  /* The path at the end of the quiz (Bryant, Dec 25: "like a personalized quiz ... before they even get into picking a price"). It only names sections the app really has
     and what is really in them, so change a line here when a section changes. Every plan opens all of it, and the page says so. n, c, i: the section's name, colour and
     drawing on Home. START: where to begin, by level. HELP: by challenge. MUSIC: by favorite music. Two answers that lead to one section share its stop. */
  var S = {
    first: { n: 'Warm-Up Zone', c: '#7fd98c', i: '<path d="M9 25v-9.5M9 15.5V6.5a2 2 0 0 1 4 0v8M13 14.5V4.5a2 2 0 0 1 4 0v10M17 14.5V6.5a2 2 0 0 1 4 0v10.5c0 4.5-3 8-7.5 8H12c-2.5 0-4-1.2-5.2-3L4 17.5a2 2 0 0 1 3.2-2.4L9 17"/>' },
    ear: { n: 'Ear Training', c: '#7c8cff', i: '<path d="M8 19c-2-2-3-4.5-3-7.5C5 6.5 9 3 14 3s9 3.5 9 8.5c0 4-2.5 5.5-4.5 7S16 22 16 23.5 14.5 26 13 26M10 12c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5c0 2-1.5 2.5-2.5 3.5"/>' },
    rhythm: { n: 'Rhythm', c: '#5fd0d8', i: '<path d="M10 3h8l5 21H5zM8.5 17h11M14 17 21 6"/><circle cx="20" cy="7.5" r="2" fill="currentColor"/>' },
    notes: { n: 'Note Reading', c: '#c58cf0', i: '<path d="M11 21V5l11-2v15"/><ellipse cx="7.5" cy="21" rx="3.2" ry="2.4" fill="currentColor"/><ellipse cx="18.5" cy="18" rx="3.2" ry="2.4" fill="currentColor"/>' },
    path: { n: 'Understanding the Path', c: '#f0a860', i: '<path d="M6 24c0-6 16-4 16-10S8 10 8 5"/><circle cx="8" cy="4.5" r="2" fill="currentColor"/><circle cx="6" cy="24" r="2" fill="currentColor"/>' },
    scales: { n: 'The Path of Scales', c: '#6fe0b0', i: '<path d="M3 23h5v-5h5v-5h5V8h5V4"/>' },
    chords: { n: 'The Path of Chords', c: '#e8a0f0', i: '<path d="M4 23c4 0 4-6 8-6s4 6 8 6M4 13c4 0 4-6 8-6s4 6 8 6"/><circle cx="24" cy="5" r="1.8" fill="currentColor"/>' },
    songs: { n: 'The Path of Songs', c: '#b4dd74', i: '<path d="M14 9.5c-2.5-2-6-2.6-11-2.5v15.5c5-.1 8.5.5 11 2.5 2.5-2 6-2.6 11-2.5V7c-1.5 0-2.8 0-4 .2M14 9.5V25"/>' },
    prog: { n: 'Progressions', c: '#f5c542', i: '<path d="M5.500 23v-6M14 23V12M22.500 23V6" stroke-width="4.500"/>' }
  };
  var START = { new: ['first', 'Your fingers find the keys, one note at a time.'], basics: ['first', 'Build strong, even fingers, a little at a time.'], ear: ['scales', 'Learn a scale in small pieces, one hand, then both.'],
    lessons: ['chords', 'Put a chord under every note of the scale.'], more: ['ear', 'Hear a short pattern, then play it back in every key.'] };
  var HELP = { theory: ['path', 'Learn the small steps, and chords and scales start to make sense.'], mistakes: ['songs', 'Practice waits for the right notes, with no clock.'], byear: ['ear', 'Hear a short pattern, then play it back in every key.'],
    sight: ['notes', 'One note at a time, with no timer until you want one.'], memory: ['scales', 'Learn a scale in small pieces, one hand, then both.'], hands: ['rhythm', 'Tap the rhythm before your fingers play it.'],
    time: ['rhythm', 'Tap a measure in time and feel the beat.'], tired: ['first', 'Build strong, even fingers, a little at a time.'], bored: ['first', 'Hands-on games that keep you playing.'], sound: ['scales', 'Play along on your keyboard and see your score right away.'] };
  var MUSIC = { classical: ['songs', 'Start with Ode to Joy and grow into Canon in D.'], jazz: ['prog', 'Play the 2-5-1 in all 12 keys.'], christian: ['prog', 'Play the chords of How Great Is Our God.'], pop: ['prog', 'Play the four chords behind so much pop.'],
    gospel: ['songs', 'Play Amazing Grace and Blessed Assurance.'], rnb: ['prog', 'Get seventh chords under your fingers.'] };
  var WHY = { culture: 'cultural richness', mind: 'your mind', people: 'connection', feel: 'your well-being', joy: 'lifelong enjoyment', self: 'self expression' };
  // answers -> the stops, in order: { k: the section, why: [what they said], say: [what they do there] }
  function path(a) {
    var out = [], put = function (x, why) { var s = out.filter(function (o) { return o.k === x[0]; })[0]; if (!s) out.push(s = { k: x[0], why: [], say: [] }); s.why.push(why); if (s.say.indexOf(x[1]) < 0) s.say.push(x[1]); };
    var word = function (q, v) { return Q[q].a.filter(function (x) { return x[0] === v; })[0][1]; };
    a = clean(a); if (!a) return out;
    put(START[a.level[0]], 'Start here'); a.hard.forEach(function (h) { put(HELP[h], '“' + word(3, h) + '”'); });
    a.genre.forEach(function (g) { put(MUSIC[g], 'You like ' + word(0, g)); }); if (!a.genre.length) put(['songs', 'Play songs you know, one hand at a time.'], 'Turn it into music');
    return out.map(function (o) { o.n = S[o.k].n; o.c = S[o.k].c; return o; });
  }
  function and(l) { return l.length < 3 ? l.join(' and ') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
  var PCSS = '.wp{margin:24px 0 0;padding:0;list-style:none;text-align:left}.wp li{position:relative;display:grid;grid-template-columns:62px 1fr;gap:16px;padding:0 0 20px}.wp li:not(:last-child)::before{content:"";position:absolute;left:28px;top:66px;bottom:3px;width:6px;border-radius:3px;background:repeating-linear-gradient(#efeef8 0 9px,#0f1020 9px 11px);opacity:.75}' +
    '.wp i{display:grid;place-items:center;width:62px;height:62px;border-radius:50%;color:var(--c);background:radial-gradient(circle at 34% 26%,color-mix(in srgb,var(--c) 34%,#2a2b44),#15162a 72%);box-shadow:0 0 0 2.5px var(--c),0 0 22px 2px color-mix(in srgb,var(--c) 34%,transparent)}.wp li:first-child i{color:#14152a;background:radial-gradient(circle at 34% 26%,color-mix(in srgb,var(--c) 55%,#fff),var(--c) 62%)}.wp svg{width:32px;height:32px}' +
    '.wp div{align-self:center;min-width:0}.wp small{display:block;font:600 14px/1.35 Montserrat,-apple-system,system-ui,sans-serif;color:var(--c)}.wp b{display:block;font-size:19px;line-height:1.25;color:#fff}.wp span{display:block;margin-top:3px;font-size:16px;line-height:1.4;color:#d9d9e6}' +
    '.ws .wp-all{margin:2px 0 0;color:#d3d3e0;font-size:16px;text-wrap:balance}.ws .wp-all+.ws-go{margin-top:20px;text-decoration:none}';
  // the end of the quiz: their path. o.go: on to the prices. o.again: change the answers
  function result(box, a, o) {
    css(); if (!document.getElementById('wpCss')) { var s = document.createElement('style'); s.id = 'wpCss'; s.textContent = PCSS; document.head.append(s); }
    var p = path(a), w = a.why.map(function (x) { return WHY[x]; }), el = document.createElement('div'); el.className = 'ws';
    el.innerHTML = '<img src="dma-logo-white.png" width="520" height="392" alt="Durham Music Academy LLC"><p class="ws-n" style="margin-top:20px">Your path</p><h1 tabindex="-1">Your path starts with ' + esc(p[0].n) + '</h1>' +
      '<p class="ws-h">' + esc(w.length > 3 ? 'You have so many reasons to play.' : 'You play for ' + and(w) + '.') + " Here's where to start and what comes next.</p>" +
      '<ol class="wp">' + p.map(function (x) { return '<li style="--c:' + x.c + '"><i aria-hidden="true"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + S[x.k].i + '</svg></i><div><small>' + esc(x.why.join(' · ')) + '</small><b>' + esc(x.n) + '</b>' + x.say.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div></li>'; }).join('') + '</ol>' +
      '<p class="wp-all">Every plan opens all of One Path Away, so you can go anywhere you like, any time.</p><button type="button" class="ws-go">See the plans</button><button type="button" class="ws-l">Change my answers</button>';
    box.append(el); el.querySelector('.ws-go').addEventListener('click', o.go); el.querySelector('.ws-l').addEventListener('click', function () { el.remove(); o.again(); });
    if (o.focus) { scrollTo(0, 0); el.querySelector('h1').focus({ preventScroll: true }); }
  }
  // for Bryant's page: [short words, answers] in the questions' order
  function list(a) { return Q.map(function (q) { var v = a && Array.isArray(a[q.k]) ? a[q.k] : []; return [q.short, q.a.filter(function (x) { return v.indexOf(x[0]) >= 0; }).map(function (x) { return x[2] ? x[1] + x[2] : x[1]; })]; }).filter(function (x) { return x[1].length; }); }
  return { Q: Q, clean: clean, hold: hold, held: held, show: show, app: app, list: list, path: path, result: result };
})();
