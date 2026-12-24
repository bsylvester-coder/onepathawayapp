/* The help page: find an answer, or ask. The answers are in support-answers.js. Addresses: #plan opens a topic, #ask the form, #q=... one of your own questions. */
(function () {
  var demo = window.HELP_DEMO, api = demo || window.HELP_LIVE, app = document.getElementById('app'), T = window.HELP, D = { email: '', questions: [] }, find = '', draft = {};
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ico = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var DOWN = ico('<path d="M6 9l6 6 6-6" stroke-width="2.400"/>'), LEFT = ico('<path d="M15 5l-7 7 7 7" stroke-width="2.400"/>'), LOOK = ico('<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500l5 5"/>');
  var when = function (t) { return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); };
  var topic = function (id) { return T.filter(function (t) { return t.id === id; })[0]; };
  var WHY = { card: 'That looks like a card number. Take it out and send again. I never need it.', email: 'Type your whole email address, so I can write back.', empty: 'Fill in each box first.', too_many: "You have five questions waiting. I'll answer those first.", no_access: 'Sign in to see this question.', sign_in: 'Your sign-in ran out. Sign in again.', long: 'That\'s a little long. Shorten it and send again.', busy: 'A lot of questions came in just now. Try again in an hour, or email support@durhammusicacademy.com.' };
  var why = function (e) { return WHY[e && e.message] || "That didn't go through. Check your internet connection and try again."; };

  var WHO = [['', 'A visitor'], ['dana@example.com', 'Dana, a parent'], ['sam@example.com', 'Sam, a student'], ['alex@example.com', 'Alex, with a plan']];
  var bar = function () {
    return demo ? '<div class="demo"><p><b>Preview.</b> Everyone here is made up, and nothing is sent.</p><div><a href="support.html" aria-current="page">Getting help</a><a href="business.html">Your business</a></div><div role="group" aria-label="Try it as">' + WHO.map(function (w) { return '<button type="button" data-as="' + w[0] + '" aria-pressed="' + (D.email === w[0]) + '">' + w[1] + '</button>'; }).join('') + '</div></div>' : '';
  };
  var answer = function (x, t, open) {
    return '<details class="ans"' + (open ? ' open' : '') + '><summary><span>' + esc(x.q) + '</span>' + DOWN + '</summary><div>' + (x.steps ? '<ol>' + x.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '') + (x.p || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      (x.go ? '<a class="soft" href="' + esc(x.go[1]) + '"' + (/^https/.test(x.go[1]) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(x.go[0]) + '</a>' : '') + (x.ask ? '<button type="button" class="soft yes" data-ask="' + esc(x.ask) + '" data-t="' + t.id + '">Ask me</button>' : '') + '</div></details>';
  };
  var STATE = { open: ['', 'Waiting for my answer'], answered: ['good', 'Answered'], done: ['good', 'Answered'] };
  var still = function (t) { return '<section class="still"><h2>Still stuck?</h2><p>Ask me. I\'ll write back to your email.</p><a class="go" href="#ask' + (t ? '=' + t : '') + '">Ask a question</a></section>'; };
  var foot = '<p class="foot">Durham Music Academy LLC · <a href="mailto:support@durhammusicacademy.com">support@durhammusicacademy.com</a> · <a href="privacy.html">Privacy</a></p>';

  // every word typed has to be in the question, the answer or its other names
  function hits() {
    var w = find.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(function (x) { return x.length > 1 && !/^(my|the|to|how|do|is|it|can|in|on|of|for|and|no|not|get|have|me|with|from|won|don|doesn|didn|what|where)$/.test(x); }), out = [];
    if (w.length) T.forEach(function (t) { t.items.forEach(function (x) { var s = (x.q + ' ' + x.words + ' ' + t.name).toLowerCase(), body = ((x.steps || []).join(' ') + ' ' + (x.p || []).join(' ')).toLowerCase(), n = 0; if (w.every(function (k) { if (s.indexOf(k) >= 0) return n += 2; return body.indexOf(k) >= 0; })) out.push([n, x, t]); }); });
    return w.length ? out.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6) : null;
  }
  function results() {
    var h = hits(), box = $('#res'); $('#rest').hidden = !!h;
    box.innerHTML = !h ? '' : (h.length ? '<h2 class="head" style="margin-top:26px">' + (h.length === 1 ? 'Try this' : 'Try these') + '</h2>' + h.map(function (r, i) { return answer(r[1], r[2], !i); }).join('') : '<p class="lead" style="margin-top:28px">Nothing matches that yet.</p>') + still();
    $('#count').textContent = h ? h.length + (h.length === 1 ? ' answer' : ' answers') : ''; wire(box);
  }
  function home() {
    var Q = D.questions;
    app.innerHTML = bar() + '<section class="hero"><header class="top"><img src="dma-logo-white.png" width="520" height="392" alt="Durham Music Academy LLC"><p>Help</p><h1 tabindex="-1">Get back to playing</h1></header><label class="find"><span class="vh">What do you need help with?</span>' + LOOK + '<input id="find" type="search" placeholder="What do you need?" autocomplete="off" enterkeyhint="search"></label></section><p class="vh" id="count" role="status"></p><div id="res"></div><div id="rest">' +
      (Q.length ? '<h2 class="head">Your questions</h2><div class="mine">' + Q.map(function (q) { var s = q.fresh ? ['warn', 'New answer'] : STATE[q.state]; return '<button type="button" class="' + (q.fresh ? 'new' : '') + '" data-q="' + esc(q.id) + '"><span class="t"><b>' + esc(q.msgs[0].text) + '</b><small>' + esc(when(q.at)) + '</small></span><span class="tag ' + s[0] + '">' + s[1] + '</span></button>'; }).join('') + '</div>' : '') +
      '<nav class="tiles" aria-label="Topics">' + T.map(function (t) { return '<a href="#' + t.id + '" style="--c:' + t.c + '">' + ico(t.icon) + '<span style="margin:0;color:inherit"><b>' + t.name + '</b><span>' + t.sub + '</span></span></a>'; }).join('') + '</nav>' + still() + (demo ? '' : '<p class="foot">' + (D.email ? 'Signed in as ' + esc(D.email) + '<br><button type="button" class="plain" data-out>Sign out</button>' : '<a href="#signin-me">Sign in to see your questions</a>') + '</p>') + '</div>' + foot;
    var f = $('#find'); f.value = find; f.addEventListener('input', function () { find = f.value; results(); }); if (find) results();
  }
  var back = '<a class="back" href="#">' + LEFT + 'All help</a>';
  function one(t) { app.innerHTML = bar() + back + '<header class="title" style="--c:' + t.c + '">' + ico(t.icon) + '<h1 tabindex="-1">' + t.name + '</h1></header><div style="margin-top:20px">' + t.items.map(function (x) { return answer(x, t); }).join('') + '</div>' + still(t.id) + foot; }
  function ask(id) {
    var v = draft; if (topic(id)) v.topic = id;
    app.innerHTML = bar() + back + '<h1 class="vh" tabindex="-1">Ask a question</h1><h2 style="font-size:40px">Ask me</h2><p class="dim gap">' + (D.email ? 'My answer shows here and goes to ' + esc(D.email) + '.' : 'My answer goes to your email.') + '</p><form class="card" id="form" novalidate>' +
      '<label class="field" style="margin-top:0">What\'s it about?<select id="fT">' + T.map(function (t) { return '<option value="' + t.id + '"' + (t.id === v.topic ? ' selected' : '') + '>' + t.name + '</option>'; }).join('') + '<option value="other"' + (v.topic === 'other' ? ' selected' : '') + '>Something else</option></select></label>' +
      (D.email ? '' : '<div aria-hidden="true" style="position:absolute;left:-9999px"><label>Leave this empty<input id="fS" tabindex="-1" autocomplete="off"></label></div><label class="field">Your name<input id="fN" autocomplete="name" maxlength="80" value="' + esc(v.name) + '"></label><label class="field">Your email<input id="fE" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="200" value="' + esc(v.email) + '"></label>') +
      '<label class="field">Your question<textarea id="fQ" maxlength="1500">' + esc(v.text) + '</textarea></label><p class="dim gap">Please leave out passwords and card numbers.</p><button class="go" id="send">Send</button><p class="say" id="say" role="status"></p></form>' + foot;
    var read = function () { v.topic = $('#fT').value; v.text = $('#fQ').value; if (!D.email) { v.name = $('#fN').value; v.email = $('#fE').value; v.site = $('#fS').value; } };
    $('#form').addEventListener('input', read);
    $('#form').addEventListener('submit', function (e) {
      e.preventDefault(); read(); var b = $('#send'); b.disabled = true;
      call('help_ask', Object.assign({ signed: !!D.email }, v)).then(function (r) { draft = {}; return load().then(function () { sent(r.email); }); }, function (x) { b.disabled = false; $('#say').textContent = why(x); });
    });
  }
  function sent(mail) {
    app.innerHTML = bar() + '<section class="still" style="margin-top:10px"><h2 tabindex="-1">I have your question</h2><p>My answer goes to <b style="overflow-wrap:anywhere">' + esc(mail) + '</b>.</p><a class="go" href="#">Done</a></section>' + (demo ? '<p class="dim" style="margin-top:18px;text-align:center">Preview: no email is sent. Open <a href="business.html" style="color:#a9d9fa;font-weight:700">Your business</a> to answer it.</p>' : '') + foot; $('h2').focus(); scrollTo(0, 0); wire(app);
  }
  function thread(id) {
    var q = D.questions.filter(function (x) { return x.id === id; })[0]; if (!q) { if (D.email || demo) location.hash = ''; else enter(); return; }
    var s = STATE[q.state], t = topic(q.topic);
    app.innerHTML = bar() + back + '<h1 class="vh" tabindex="-1">Your question</h1><h2 style="font-size:36px">' + (t ? t.name : 'Your question') + '</h2><p class="gap"><span class="tag ' + s[0] + '">' + s[1] + '</span></p><ul class="talk" style="margin-top:18px">' + q.msgs.map(function (m) { return '<li class="' + (m.me ? '' : 'me') + '"><span class="vh">' + (m.me ? 'Bryant: ' : 'You: ') + '</span>' + esc(m.text) + '<small>' + (m.me ? 'Bryant, ' : '') + esc(when(m.t)) + '</small></li>'; }).join('') + '</ul>' +
      '<form class="card" id="form"><label class="field" style="margin-top:0">Add something<textarea id="fQ" maxlength="1500" style="min-height:84px"></textarea></label><div class="row"><button class="soft yes" id="send">Send</button></div><p class="say" id="say" role="status"></p></form>' + foot;
    if (q.fresh) call('help_seen', { id: id }).then(function () { q.fresh = false; }, function () {});
    $('#form').addEventListener('submit', function (e) { e.preventDefault(); $('#send').disabled = true; call('help_more', { id: id, text: $('#fQ').value }).then(load).then(show, function (x) { $('#send').disabled = false; $('#say').textContent = why(x); }); });
  }
  function enter() {
    app.innerHTML = bar() + back + '<h1 class="vh" tabindex="-1">Sign in</h1><h2 style="font-size:40px">Sign in</h2><p class="dim gap">Use your One Path Away or student portal email.</p><div id="in"></div>' + foot;
    window.HELP_SIGNIN($('#in'), function () { return load().then(function () { if (/^#q=/.test(location.hash)) show(true); else location.hash = ''; }); });
  }
  function wire(r) {
    all('[data-out]', r).forEach(function (b) { b.addEventListener('click', function () { api.leave().then(load).then(function () { show(); }); }); });
    all('[data-ask]', r).forEach(function (b) { b.addEventListener('click', function () { draft.text = b.dataset.ask; location.hash = 'ask=' + b.dataset.t; }); });
    all('[data-q]', r).forEach(function (b) { b.addEventListener('click', function () { location.hash = 'q=' + b.dataset.q; }); });
    all('[data-as]', r).forEach(function (b) { b.addEventListener('click', function () { demo.setMe(b.dataset.as); draft = {}; load().then(function () { if (/^#q=/.test(location.hash)) location.hash = ''; else show(); }); }); });
  }
  function show(moved) {
    var h = location.hash.slice(1), m = /^(ask|q)(?:=([\w-]+))?$/.exec(h), t = topic(h);
    if (m && m[1] === 'ask') ask(m[2]); else if (m) thread(m[2]); else if (h === 'signin-me' && !demo && !D.email) enter(); else if (t) one(t); else home();
    wire(app); if (moved === true) { scrollTo(0, 0); var x = $('h1', app); if (x) x.focus({ preventScroll: true }); if (demo && !/^$/.test(h)) scrollTo(0, Math.max(0, ($('.back') || app).getBoundingClientRect().top + scrollY - 14)); }
  }
  var call = function (n, a) { return api.call(n, a); };
  // the answers show even when the server can't be reached or a sign-in has run out; only your own questions need it
  function load() { return (demo ? Promise.resolve() : api.start()).then(function () { return call('help_me'); }).then(function (d) { D = d; }, function () { D = { email: '', questions: [] }; }); }
  if (demo && demo.me() === demo.BOSS) demo.setMe('');
  addEventListener('hashchange', function () { if (location.hash.length < 2) find = ''; show(true); });
  if (!demo) show(); // the answers don't wait for the server
  load().then(function () { if (demo || D.email || /^#q=/.test(location.hash)) show(); });
})();
