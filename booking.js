/* schedule.html, weekly.html and requests.html. The pages hold no records: open times and every answer come from the "booking" function, which checks Bryant's Google Calendar at that moment.
   On a preview, booking-demo.js answers instead, with made-up people. */
(function () {
  var DB = { url: 'https://uatwdodpvxfxutzzkkfz.supabase.co', key: 'sb_publishable_C4Tdvf2VBGBrRZ43LLHiIw_ZhtEJUzI' }; // the publishable key is meant to be public, as in index.html
  var PAGE = document.body.dataset.page, demo = window.BOOKING_DEMO, app = document.getElementById('app'), HOME = 'America/New_York';
  var sb = !demo && window.supabase ? window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var now = function () { return demo ? demo.now() : Date.now(); };
  // A student who came in with a QR code has no email sign-in: their weekly time is asked for with the code's own key, by the same rule as portal.js
  var qr = (function () { if (demo) return demo.qr; try { var c = JSON.parse(localStorage.getItem('opaCode')); return PAGE === 'weekly' && localStorage.getItem('portalWay') !== 'email' && c && typeof c.s === 'string' ? c.s : ''; } catch (e) { return ''; } })();
  function call(name, args) {
    if (demo) return demo.call(name, args);
    if (qr) args = Object.assign({ code: qr }, args);
    return (sb && !qr ? sb.auth.getSession().then(function (r) { return r.data && r.data.session ? r.data.session.access_token : ''; }) : Promise.resolve('')).then(function (t) {
      var h = { 'Content-Type': 'application/json', apikey: DB.key }; if (t) h['x-signed-in'] = t;
      return fetch(DB.url + '/functions/v1/booking', { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ do: name }, args)) });
    }).then(function (r) { return r.json(); }).then(function (r) { if (!r || r.error) throw new Error(r && r.error || 'failed'); return r.data; });
  }
  var SAY = { taken: 'Someone just took that time. Pick another one.', already: 'There is already an application or a Discovery Call for this email. The link in your email lets you change it.', full: 'So many applications came in today that they are paused. Please try again tomorrow.', email: 'Type your whole email address.', name: 'Type your name.', who: 'Choose who the lessons are for.', level: 'Choose where you are at the piano.', answers: 'Answer this question too, so your application is complete.', done: 'This application was already answered or just changed. Open it again to see it.', clash: 'Something else is on your calendar at that time. Free the time, or ask for a new one.', passed: 'That time has passed. Ask for a new one.', calendar: "The calendar can't be reached just now. Please try again in a few minutes.", gone: 'This was already changed or canceled.', asked: 'You already have a weekly time waiting for an answer.', no_access: "This sign-in can't do that.", sign_in: 'Sign in to your student portal first.', early: 'Your room opens 15 minutes before your call. The time is in your confirmation email.', soon: 'Your room opens 15 minutes before your call.', wait: 'That was a lot of tries. Wait 10 minutes, then try again.' };
  var why = function (e) { var m = String(e && e.message); return SAY[m] || "That didn't go through. Check your internet connection and try again."; };

  // ---------- time, always in the reader's own time zone (Bryant's side: Eastern) ----------
  var zone = PAGE === 'requests' ? HOME : (demo && demo.zone()) || Intl.DateTimeFormat().resolvedOptions().timeZone || HOME;
  var fmt = function (t, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: zone }, o)).format(new Date(t)); };
  var day = function (t) { return fmt(t, { weekday: 'long', month: 'long', day: 'numeric' }); }, time = function (t) { return fmt(t, { hour: 'numeric', minute: '2-digit' }); };
  var when = function (t) { return day(t) + ', ' + time(t); }, weekday = function (t) { return fmt(t, { weekday: 'long' }); };
  var dkey = function (t) { return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t)); };
  var hour = function (t) { return +new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }).format(new Date(t)); };
  var zoneName = function (z) { try { return new Intl.DateTimeFormat('en-US', { timeZone: z || zone, timeZoneName: 'longGeneric' }).formatToParts(new Date(now())).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (e) { return (z || zone).replace(/_/g, ' '); } };
  var zones = function () { var l; try { l = Intl.supportedValuesOf('timeZone'); } catch (e) { l = [HOME, 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Bogota', 'Europe/London', 'Europe/Paris', 'Africa/Lagos', 'Asia/Kolkata', 'Asia/Manila', 'Asia/Tokyo', 'Australia/Sydney']; } if (l.indexOf(zone) < 0) l = [zone].concat(l); return l; };
  var zoneRow = function () { return '<label class="zone">Times are in <select id="zone" aria-label="Your time zone">' + zones().map(function (z) { return '<option value="' + esc(z) + '"' + (z === zone ? ' selected' : '') + '>' + esc(z === zone ? zoneName() + ' (' + z.split('/').pop().replace(/_/g, ' ') + ')' : z.replace(/_/g, ' ')) + '</option>'; }).join('') + '</select></label>'; };
  var onZone = function (again) { var s = $('#zone'); if (s) s.addEventListener('change', function () { zone = s.value; again(); }); };
  var first = function (n) { return String(n || '').split(' ')[0]; };

  var bar = function () { return demo ? demo.bar(PAGE) : ''; };
  var top = function (small, h) { return '<header class="top"><img src="dma-logo-white-llc.png" width="520" height="392" alt="Durham Music Academy LLC">' + (small ? '<p>' + small + '</p>' : '') + '<h1 tabindex="-1">' + h + '</h1></header>'; };
  function put(html, slim) { app.className = slim ? 'slim' : ''; app.innerHTML = bar() + html; if (demo) demo.wire(); }
  function land() { scrollTo(0, 0); var h = $('h1,h2', app); if (h) h.focus({ preventScroll: true }); }
  function pickers(box, state, again) { all('[data-set]', box).forEach(function (b) { b.addEventListener('click', function () { state[b.dataset.set] = b.dataset.v; all('[data-set="' + b.dataset.set + '"]', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (again) again(); }); }); }
  var picks = function (key, list, on) { return '<div class="pick">' + list.map(function (v) { return '<button type="button" data-set="' + key + '" data-v="' + esc(v[0]) + '" aria-pressed="' + (String(on) === String(v[0])) + '">' + esc(v[1]) + '</button>'; }).join('') + '</div>'; };
  var PARTS = [['Morning', 0, 12], ['Afternoon', 12, 17], ['Evening', 17, 24]];
  var timesHtml = function (list) { return PARTS.map(function (p) { var l = list.filter(function (t) { var h = hour(t); return h >= p[1] && h < p[2]; }); return l.length ? '<p class="part">' + p[0] + '</p><div class="times">' + l.map(function (t) { return '<button type="button" data-t="' + esc(t) + '">' + esc(time(t)) + '</button>'; }).join('') + '</div>' : ''; }).join(''); };

  // ---------- a month to choose a day, then the times on that day ----------
  function calendar(box, list, pick) {
    var by = {}, keys; list.forEach(function (t) { (by[dkey(t)] = by[dkey(t)] || []).push(t); }); keys = Object.keys(by).sort();
    if (!keys.length) { box.innerHTML = '<div class="card"><h3>Every time is taken right now</h3><p class="dim" style="margin-top:8px">New times open each day. Look again tomorrow.</p></div>'; return; }
    var cur = keys[0], m = cur.slice(0, 7), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var name = function (k, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)).format(new Date(k + (k.length < 8 ? '-01' : '') + 'T12:00:00Z')); };
    var step = function (n) { var d = new Date(m + '-01T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 7); };
    var paint = function (focus) {
      var lead = new Date(m + '-01T12:00:00Z').getUTCDay(), len = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(), h = '', d, k;
      for (d = 0; d < lead; d++) h += '<b></b>';
      for (d = 1; d <= len; d++) { k = m + '-' + ('0' + d).slice(-2); h += by[k] ? '<button type="button" data-k="' + k + '" aria-pressed="' + (k === cur) + '" aria-label="' + esc(name(k, { weekday: 'long', month: 'long', day: 'numeric' })) + ', ' + by[k].length + ' open times">' + d + '</button>' : '<span>' + d + '</span>'; }
      box.innerHTML = '<div class="pickday"><div><div class="month"><button type="button" data-m="-1" aria-label="Earlier month"' + (m <= keys[0].slice(0, 7) ? ' disabled' : '') + '>&#8249;</button><h2 aria-live="polite">' + esc(name(m, { month: 'long', year: 'numeric' })) + '</h2><button type="button" data-m="1" aria-label="Later month"' + (m >= keys[keys.length - 1].slice(0, 7) ? ' disabled' : '') + '>&#8250;</button></div><div class="grid">' + WD.map(function (w) { return '<i>' + w + '</i>'; }).join('') + h + '</div>' + zoneRow() + '</div><div id="slots"><h3>' + esc(name(cur, { weekday: 'long', month: 'long', day: 'numeric' })) + '</h3>' + timesHtml(by[cur]) + '</div></div>';
      all('[data-m]', box).forEach(function (b) { b.addEventListener('click', function () { m = step(+b.dataset.m); var k = keys.filter(function (x) { return x.slice(0, 7) === m; })[0]; if (k) cur = k; paint('[data-m="' + b.dataset.m + '"]'); }); });
      all('[data-k]', box).forEach(function (b) { b.addEventListener('click', function () { cur = b.dataset.k; paint('[data-k="' + cur + '"]'); if (innerWidth < 760) $('#slots').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }); });
      all('[data-t]', box).forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.t); }); });
      onZone(function () { calendar(box, list, pick); }); if (focus && $(focus, box)) $(focus, box).focus({ preventScroll: true });
    }; paint();
  }

  // ---------- new students: an application, with a time for a Discovery Call. Bryant answers each one ----------
  var Q = window.bookingQuestions, F = { name: '', email: '', phone: '', where: '' }, LEAD = 'Choose a time for your Discovery Call and answer a few questions. If you\'re approved, Bryant will email you to confirm your call.';
  var TICK = '<svg class="tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="3"/><path d="M19 33.5l9 9 17-20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function callTimes(o) {
    o = o || {};
    put(top(o.change ? 'Discovery Call' : '', o.change ? 'Pick a new time' : 'Apply to join the program') + (o.change ? '<p class="lead">Now: ' + esc(when(o.change.starts)) + '</p>' : '<p class="lead">' + LEAD + '</p><ul class="facts"><li>30 minutes</li><li>Online, nothing to install</li></ul>') + '<p class="say" id="say" role="status" style="text-align:center">' + esc(o.say || '') + '</p><div id="cal"><p class="lead">Finding open times...</p></div>' + (o.change ? '<div class="row mid"><button class="plain" id="back">Keep my time</button></div>' : ''));
    if (o.change) $('#back').addEventListener('click', function () { manage(o.token); });
    call('times').then(function (l) { calendar($('#cal'), l, function (t) { if (o.change) moveTo(o, t); else details(t); }); }, function (e) { $('#cal').innerHTML = '<div class="row mid"><button class="soft" id="again">Try again</button></div>'; $('#say').textContent = why(e); $('#again').addEventListener('click', function () { callTimes(o); }); });
  }
  function details(t) {
    var typed = ['name', 'email', 'phone', 'where'].concat(Q.all.filter(function (q) { return q.k && !q.pick; }).map(function (q) { return q.k; })), pair = function (x) { return typeof x === 'string' ? [x, x] : x; };
    var keep = function () { typed.forEach(function (k) { F[k] = $('#' + k).value.trim(); }); }, small = function (q) { return q.opt ? ' <small>(optional)</small>' : ''; };
    var row = function (q) {
      if (q.head) return '<h2 class="part2">' + esc(q.head) + '</h2>' + (q === Q.all[0] ? '<label class="field">Your name<input id="name" autocomplete="name" maxlength="80" value="' + esc(F.name) + '"></label><label class="field">Your email<input id="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" value="' + esc(F.email) + '"></label><label class="field">Your phone <small>(optional)</small><input id="phone" type="tel" autocomplete="tel" maxlength="30" value="' + esc(F.phone) + '"></label>' : '');
      if (q.pick) return '<fieldset data-q="' + q.k + '"><legend><span class="ask"></span>' + small(q) + '</legend>' + picks(q.k, q.pick.map(pair), F[q.k]) + '</fieldset>' + (q.k === 'heard' ? '<label class="field" id="whr">Where was it?<input id="where" maxlength="80" value="' + esc(F.where) + '"></label>' : '');
      return '<label class="field" data-q="' + q.k + '"><span class="ask"></span>' + small(q) + '<textarea id="' + q.k + '" rows="2" maxlength="' + q.max + '">' + esc(F[q.k]) + '</textarea></label>';
    };
    put(top('', 'Your application') + '<div class="card chosen"><div><p class="dim">The time you\'re asking for</p><p class="when">' + esc(day(t)) + '</p><p>' + esc(time(t)) + ', ' + esc(zoneName()) + '</p></div><button type="button" class="soft" id="other">Change time</button></div>' +
      '<form id="f" novalidate>' + Q.all.map(row).join('') + '<label class="nosee" aria-hidden="true">Leave this empty<input id="site" tabindex="-1" autocomplete="off"></label>' +
      '<button class="go" id="send">Submit my application</button><p class="say" id="say" role="alert"></p><p class="dim">Bryant reads every application and will email you his answer. Under 18? Ask a parent or guardian to apply.</p></form>', true);
    var words = function () { Q.all.forEach(function (q) { if (!q.k) return; var b = $('[data-q="' + q.k + '"]'), w = Q.asks(q, F.who); b.hidden = !w; $('.ask', b).textContent = w || ''; }); $('#whr').hidden = F.heard !== 'Somewhere else'; }; words();
    pickers($('#f'), F, words); land();
    $('#other').addEventListener('click', function () { keep(); callTimes(); land(); });
    $('#f').addEventListener('submit', function (ev) {
      ev.preventDefault(); keep(); var b = $('#send'), say = function (k, at) { $('#say').textContent = SAY[k]; all('.miss').forEach(function (x) { x.classList.remove('miss'); }); if (at) { at.closest('label,fieldset').classList.add('miss'); at.focus(); } };
      if (b.disabled) return; if (!F.name) return say('name', $('#name')); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(F.email)) return say('email', $('#email'));
      var miss = Q.all.filter(function (q) { return q.k && !q.opt && Q.asks(q, F.who) && !F[q.k]; })[0]; if (miss) return say('answers', $('[data-q="' + miss.k + '"] ' + (miss.pick ? 'button' : 'textarea')));
      var a = {}; Q.all.forEach(function (q) { if (q.k && !Q.own[q.k] && Q.asks(q, F.who)) a[q.k] = F[q.k]; });
      b.disabled = true; b.textContent = 'One moment...'; $('#say').textContent = '';
      call('schedule', { starts: t, zone: zone, site: $('#site').value, name: F.name, email: F.email, phone: F.phone, who: F.who, level: F.level, wish: F.wish, answers: a, heard: F.heard === 'Somewhere else' && F.where ? F.heard + ': ' + F.where : F.heard }).then(function (r) { if (r.status === 'set') done(r, 'Your application is in', 'Your Discovery Call is set.'); else waiting(r, 'Your application is in'); }, function (e) {
        if (/^(taken)$/.test(e.message)) { callTimes({ say: why(e) }); return land(); } b.disabled = false; b.textContent = 'Submit my application'; $('#say').textContent = why(e);
      });
    });
  }
  function waiting(r, h) { // applied, not answered yet: no call is set, so no join link and no calendar buttons
    put('<div class="done">' + TICK + '<h2 tabindex="-1">' + h + '</h2><p class="lead" style="margin-bottom:12px">The time you asked for:</p><p class="when">' + esc(day(r.starts)) + '</p><p>' + esc(time(r.starts)) + ', ' + esc(zoneName()) + '</p><p class="lead">Bryant reads every application and will email his answer to ' + esc(r.email) + '.</p>' + (r.mailed === false ? '<p class="lead">The email that says so could not be sent, so save the link below.</p>' : '') + '<div class="row mid"><a class="soft" id="chg" href="#change=' + esc(r.token) + '">Change or take back</a></div></div>', true);
    history.replaceState(null, '', location.pathname + location.search); land();
  }
  function done(r, h, note) {
    var a = cal(r.starts), e = encodeURIComponent, g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + e('Discovery Call, Durham Music Academy') + '&dates=' + a + '/' + cal(+new Date(r.starts) + 18e5) + '&details=' + e('Join your Discovery Call: ' + r.join) + '&location=' + e(r.join), i = 'discovery-call.ics?t=' + a + '&k=' + e(String(r.join).split('#')[1] || '') + '&n=' + (r.moves || 0); // as in booking-emails.js
    put('<div class="done">' + TICK + '<h2 tabindex="-1">' + h + '</h2>' + (note ? '<p class="lead" style="margin-bottom:12px">' + note + '</p>' : '') + '<p class="when">' + esc(day(r.starts)) + '</p><p>' + esc(time(r.starts)) + ', ' + esc(zoneName()) + '</p><p class="lead">' + (r.mailed === false ? 'The confirmation email could not be sent, so keep this page open or save the link below.' : 'Your link to join is on its way to ' + esc(r.email) + '.') + '</p><p class="dim" style="margin:22px 0 10px">Add it to your calendar</p><div class="row mid" style="margin-top:0"><a class="soft yes" id="gcal" target="_blank" rel="noopener" href="' + esc(g) + '">Google Calendar</a><a class="soft yes" id="ics" href="' + esc(i) + '">Apple Calendar</a></div><div class="row mid"><a class="soft" href="' + esc(r.join) + '">See my join link</a><a class="soft" id="chg" href="#change=' + esc(r.token) + '">Change or cancel</a></div></div>', true);
    history.replaceState(null, '', location.pathname + location.search); land();
  }
  var cal = function (t) { return new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''); };
  function manage(token) {
    put('<p class="lead">One moment...</p>', true);
    call('look', { token: token }).then(function (c) {
      var wait = c.status === 'asked', over = !wait && (c.status !== 'set' || new Date(c.starts) < now());
      put(top(wait || c.status === 'no' ? 'Your application' : 'Discovery Call', 'Hi ' + esc(first(c.name))) + '<div class="card" style="text-align:center"><p class="when">' + esc(day(c.starts)) + '</p><p>' + esc(time(c.starts)) + ', ' + esc(zoneName()) + '</p>' + (over ? '<span class="tag no">' + (c.status === 'no' ? 'Not approved' : c.status !== 'set' ? 'Canceled' : 'This time has passed') + '</span>' + (c.status === 'no' ? '' : '<div class="row mid"><button class="soft yes" id="new">Apply again</button></div>') : (wait ? '<span class="tag">Waiting for an answer</span>' : '') + '<div class="row mid">' + (wait ? '' : '<a class="soft yes" href="' + esc(c.join) + '">Join your call</a>') + '<button class="soft" id="mv">Pick a new time</button><button class="soft" id="cx">' + (wait ? 'Take back my application' : 'Cancel my call') + '</button></div><p class="say" id="say" role="alert"></p>') + '</div>', true); land();
      if (c.status === 'no') return; if (over) return $('#new').addEventListener('click', function () { history.replaceState(null, '', location.pathname + location.search); callTimes(); land(); });
      $('#mv').addEventListener('click', function () { callTimes({ change: c, token: token }); land(); });
      $('#cx').addEventListener('click', function () { var b = $('#cx'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = wait ? 'Yes, take it back' : 'Yes, cancel it'; return; } b.disabled = true; call('cancel', { token: token }).then(function () { manage(token); }, function (e) { b.disabled = false; $('#say').textContent = why(e); }); });
    }, function (e) { put(top('', 'Your Discovery Call') + '<p class="lead">' + (e.message === 'gone' ? 'That link doesn\'t open a call any more.' : esc(why(e))) + '</p><div class="row mid"><button class="soft yes" id="new">See open times</button></div>', true); $('#new').addEventListener('click', function () { history.replaceState(null, '', location.pathname + location.search); callTimes(); }); });
  }
  function moveTo(o, t) {
    put(top('Discovery Call', o.change.status === 'asked' ? 'Ask for this time?' : 'Move your call?') + '<div class="card"><p class="dim">From</p><p class="when">' + esc(when(o.change.starts)) + '</p><p class="dim" style="margin-top:14px">To</p><p class="when">' + esc(when(t)) + '</p><button class="go" id="ok">' + (o.change.status === 'asked' ? 'Ask for this time' : 'Move my call') + '</button><p class="say" id="say" role="alert"></p><div class="row mid" style="margin-top:0"><button class="plain" id="no">Pick a different time</button></div></div>', true); land();
    $('#no').addEventListener('click', function () { callTimes(o); land(); });
    $('#ok').addEventListener('click', function () { var b = $('#ok'); b.disabled = true; call('move', { token: o.token, starts: t, zone: zone }).then(function (r) { if (r.status === 'asked') waiting(r, 'You asked for a new time'); else done(r, 'Your call has a new time'); }, function (e) { if (e.message === 'taken') { callTimes(Object.assign({}, o, { say: why(e) })); return land(); } b.disabled = false; $('#say').textContent = why(e); }); });
  }

  // ---------- the Discovery Call link: into Bryant's own lesson room, no account needed. He lets each person in ----------
  function join(say) {
    var key = (/^#([\w-]+\.[\w-]+)$/.exec(location.hash) || [])[1], T = 'Your Discovery Call';
    var enter = function (b, a) { b.disabled = true; b.textContent = 'One moment...'; call('room', Object.assign({ go: true }, a)).then(function (r) {
      if (r.ticket) { location.href = 'https://lessons.durhammusicacademy.com/#t=' + r.ticket; return; } b.disabled = false; b.textContent = 'Join my call'; $('#say').textContent = SAY.early;
    }, function (e) { b.disabled = false; b.textContent = 'Join my call'; $('#say').textContent = why(e); }); };
    if (!key) {
      put(top('', T) + '<p class="lead">Type the email you applied with.</p><form id="f" novalidate><label class="field">Your email<input id="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254"></label><button class="go" id="in">Join my call</button><p class="say" id="say" role="alert">' + esc(say || '') + '</p></form><div class="row mid"><a class="plain" href="schedule.html">Apply to join the program</a></div>', true);
      return $('#f').addEventListener('submit', function (ev) { ev.preventDefault(); var m = $('#email').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { $('#say').textContent = SAY.email; return $('#email').focus(); } enter($('#in'), { email: m }); });
    }
    put('<p class="lead">Finding your call...</p>', true);
    call('room', { key: key }).then(function (r) {
      var c = r.call, off = c.status !== 'set', over = !off && !r.open && +new Date(c.starts) < now();
      put(top(T, 'Hi ' + esc(first(c.name))) + '<div class="card" style="text-align:center"><p class="when">' + esc(day(c.starts)) + '</p><p>' + esc(time(c.starts)) + ', ' + esc(zoneName()) + '</p>' + (off || over ? '<span class="tag no">' + (off ? 'Canceled' : 'This time has passed') + '</span><div class="row mid"><a class="soft yes" href="schedule.html">Apply again</a></div>' : '<button class="go" id="in"' + (r.open ? '' : ' disabled') + '>Join my call</button><p class="say" id="say" role="alert"></p><p class="dim">' + (r.open ? 'Bryant lets you in. Your web browser will ask to use your camera and microphone.' : SAY.soon) + '</p>') + '</div>', true); land();
      if (off || over) return; $('#in').addEventListener('click', function () { enter($('#in'), { key: key }); });
      if (!r.open) { var left = +new Date(c.starts) - 9e5 - now(); if (left < 864e5) setTimeout(join, Math.max(left, 0) + 3e3); }
    }, function (e) { if (e.message === 'gone') { history.replaceState(null, '', location.pathname + location.search); return join('That link doesn\'t open a call. Type your email instead.'); } put(top('', T) + '<p class="lead">' + esc(why(e)) + '</p><div class="row mid"><button class="soft yes" id="again">Try again</button></div>', true); $('#again').addEventListener('click', function () { join(); }); });
  }

  // ---------- current students: ask for a weekly time ----------
  var W = { student: '', minutes: '', wd: '' }, told = qr ? 'The answer shows here, and your family gets an email.' : "You'll get an email with the answer.";
  var gate = function (what) { put(top('', what) + '<p class="lead">Sign in to your student portal to see this page.</p><a class="go" href="portal.html">Open the student portal</a>', true); };
  var WTAG = { waiting: '<span class="tag">Waiting for an answer</span>', approved: '<span class="tag good">Approved</span>', declined: '<span class="tag no">This time didn\'t work out. Pick another one</span>' };
  function weekly(say) {
    call('me').then(function (d) {
      if (!d.students.length) return put(top('', 'Your weekly lesson') + '<p class="lead">This email isn\'t linked to a student yet.</p><a class="go" href="portal.html">Open the student portal</a>', true);
      if (!d.students.some(function (s) { return s.id === W.student; })) { W.student = d.students[0].id; W.minutes = ''; }
      var s = d.students.filter(function (x) { return x.id === W.student; })[0], asked = d.asked.filter(function (r) { return r.student === s.id; }), wait = asked.some(function (r) { return r.status === 'waiting'; }), many = d.students.length > 1; W.minutes = +(W.minutes || (new URLSearchParams(location.search).get('minutes')) || s.minutes); if ([30, 45, 60].indexOf(W.minutes) < 0) W.minutes = s.minutes;
      put(top('For current students', 'Pick your weekly time') + '<p class="lead">The same time each week keeps your playing moving.</p><p class="say" id="say" role="status" style="text-align:center">' + esc(say || '') + '</p>' + (many ? '<fieldset><legend>Who is it for?</legend>' + picks('student', d.students.map(function (x) { return [x.id, first(x.name)]; }), W.student) + '</fieldset>' : '') +
        asked.map(function (r) { return '<article class="card"><p class="when">' + esc(weekday(r.first)) + 's at ' + esc(time(r.first)) + '</p><p>' + r.minutes + ' minutes, starting ' + esc(day(r.first)) + '</p>' + WTAG[r.status] + (r.status === 'waiting' ? '<div class="row"><button class="soft" data-take="' + esc(r.id) + '">Take back my request</button></div>' : '') + '</article>'; }).join('') +
        (wait ? '<p class="dim" style="margin-top:18px">' + told + '</p>' : '<fieldset><legend>How long?</legend>' + picks('minutes', [[30, '30 minutes'], [45, '45 minutes'], [60, '60 minutes']], W.minutes) + '</fieldset><div id="wk"><p class="lead">Finding open times...</p></div>'), true);
      pickers(app, W, function () { weekly(); });
      all('[data-take]').forEach(function (b) { b.addEventListener('click', function () { b.disabled = true; call('week_back', { id: b.dataset.take }).then(function () { weekly(); }, function (e) { b.disabled = false; $('#say').textContent = why(e); }); }); });
      if (!wait) call('week_times', { student: s.id, minutes: W.minutes }).then(function (l) { if ($('#wk')) weekTimes(l, s, many); }, function (e) { if ($('#wk')) { $('#wk').innerHTML = ''; $('#say').textContent = why(e); } });
    }, function (e) { if (/sign_in/.test(e.message)) return gate('Your weekly lesson'); put(top('', 'Your weekly lesson') + '<p class="lead">' + esc(why(e)) + '</p><div class="row mid"><button class="soft" id="again">Try again</button></div>', true); $('#again').addEventListener('click', function () { weekly(); }); });
  }
  function weekTimes(list, s, many) {
    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], by = {}; list.forEach(function (t) { (by[weekday(t)] = by[weekday(t)] || []).push(t); }); var on = DAYS.filter(function (d) { return by[d]; });
    if (!on.length) { $('#wk').innerHTML = '<div class="card"><h3>No weekly time of this length is open</h3><p class="dim" style="margin-top:8px">Try a shorter lesson, or look again next week.</p></div>'; return; }
    if (on.indexOf(W.wd) < 0) W.wd = on[0];
    var clock = function (t) { return +fmt(t, { hour: 'numeric', hourCycle: 'h23' }) * 60 + +fmt(t, { minute: 'numeric' }); };
    var paint = function () {
      $('#wk').innerHTML = '<fieldset><legend>Which day?</legend>' + picks('wd', on.map(function (d) { return [d, d]; }), W.wd) + '</fieldset><div class="card"><h3>' + W.wd + 's</h3>' + timesHtml(by[W.wd].slice().sort(function (a, b) { return clock(a) - clock(b); })) + '</div>' + zoneRow();
      pickers($('#wk'), W, paint); onZone(function () { weekTimes(list, s, many); });
      all('[data-t]', $('#wk')).forEach(function (b) { b.addEventListener('click', function () { ask(b.dataset.t, s, many); }); });
    }; paint();
  }
  function ask(t, s, many) {
    var far = zoneName() !== zoneName(HOME);
    put(top('For current students', weekday(t) + 's at ' + esc(time(t))) + '<div class="card">' + (many ? '<p class="dim">For</p><p class="when" style="margin-bottom:12px">' + esc(s.name) + '</p>' : '') + '<p class="dim">First lesson</p><p class="when">' + esc(day(t)) + '</p><p>' + W.minutes + ' minutes, ' + esc(zoneName()) + '</p>' + (far ? '<p class="dim" style="margin-top:10px">Lessons follow US Eastern Time, so yours can shift by an hour when clocks change.</p>' : '') + '<label class="field">Anything to add? <small>(optional)</small><textarea id="note" maxlength="300" placeholder="For example: this replaces my Tuesday lesson"></textarea></label><button class="go" id="send">Ask for this time</button><p class="say" id="say" role="alert"></p><p class="dim">Bryant approves each weekly time.</p><div class="row mid"><button class="plain" id="no">Pick a different time</button></div></div>', true); land();
    $('#no').addEventListener('click', function () { weekly(); land(); });
    $('#send').addEventListener('click', function () { var b = $('#send'); b.disabled = true; call('week_ask', { student: s.id, minutes: W.minutes, starts: t, note: $('#note').value.trim(), zone: zone }).then(function () { put('<div class="done">' + TICK + '<h2 tabindex="-1">Your request is in</h2><p class="when">' + esc(weekday(t)) + 's at ' + esc(time(t)) + '</p><p class="lead">Bryant approves each weekly time. ' + told + '</p><div class="row mid"><button class="soft yes" id="ok">Done</button></div></div>', true); land(); $('#ok').addEventListener('click', function () { weekly(); land(); }); }, function (e) { if (e.message === 'taken') { weekly(why(e)); return land(); } b.disabled = false; $('#say').textContent = why(e); }); });
  }

  // ---------- Bryant's side ----------
  var facts = function (c) { return '<dl class="kv">' + window.bookingQuestions.list(c).concat([['Email', c.email], ['Phone', c.phone], ['Their time', c.zone && c.zone !== HOME ? new Intl.DateTimeFormat('en-US', { timeZone: c.zone, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(c.starts)) + ', ' + c.zone.split('/').pop().replace(/_/g, ' ') : '']]).filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'; };
  var card = function (c) { var late = new Date(c.starts) < now(), n = esc(first(c.name)); return '<article class="card" data-a="' + esc(c.id) + '"><h3>' + esc(c.name) + '</h3><p class="when">' + esc(when(c.starts)) + '</p>' + (late ? '<span class="tag warn">This time has passed</span>' : '') + facts(c) + '<p class="say" role="alert"></p><div class="row">' + (late ? '' : '<button class="soft yes" data-as="yes">Approve</button>') + '<button class="soft" data-as="time" data-sure="Yes, email ' + n + ' for a new time">Ask for a new time</button><button class="soft" data-as="no" data-sure="Yes, turn down and email ' + n + '">Turn down</button></div></article>'; };
  function answers(who, then) { all('[data-as]').forEach(function (b) { b.addEventListener('click', function () { // turning down and asking for a new time email someone, so they take a second press
    var c = b.closest('article'), as = b.dataset.as, bs = all('[data-as]', c); if (b.dataset.sure) { b.textContent = b.dataset.sure; delete b.dataset.sure; return; }
    bs.forEach(function (x) { x.disabled = true; }); call('answer', Object.assign({ as: as }, who(c.dataset.a))).then(function (r) { then(as, r, c); }, function (e) { bs.forEach(function (x) { x.disabled = false; }); $('.say', c).textContent = why(e); });
  }); }); }
  var TOLD = function (as, r) { return (as === 'yes' ? 'Approved. The call is on your calendar' : as === 'no' ? 'Turned down' : 'You asked for a new time') + (r.mailed === false ? ', but the email could not be sent.' : as === 'yes' ? ', and the join link is on its way.' : '. The email is on its way.'); };
  // the button in his email opens just that application, with no sign-in: the link is only ever in his own inbox
  function oneAsk(key) {
    call('asked', { key: key }).then(function (c) {
      var link = '<div class="row mid"><a class="plain" href="' + location.pathname + location.search + '" id="rest">See all your requests</a></div>', ST = { set: ['good', 'Approved'], no: ['no', 'Turned down'], off: ['no', 'Canceled'] }[c.status];
      put(top('Your side', ST ? 'Application' : 'New application') + (ST ? '<article class="card"><h3>' + esc(c.name) + '</h3><p class="when">' + esc(when(c.starts)) + '</p><span class="tag ' + ST[0] + '">' + ST[1] + '</span>' + facts(c) + '</article>' : card(c)) + '<p class="dim" style="margin-top:16px">Times are Eastern Time.</p>' + link, true);
      answers(function () { return { key: key }; }, function (as, r) { put('<div class="done">' + TICK + '<h2 tabindex="-1">' + esc(c.name) + '</h2><p class="lead">' + TOLD(as, r) + '</p>' + link + '</div>', true); land(); rest(); }); rest();
    }, function (e) { put(top('Your side', 'Application') + '<p class="lead">' + (e.message === 'gone' ? 'That link doesn\'t open an application any more.' : esc(why(e))) + '</p><div class="row mid"><button class="soft" id="again">Try again</button></div>', true); $('#again').addEventListener('click', function () { oneAsk(key); }); });
    var rest = function () { $('#rest').addEventListener('click', function (ev) { ev.preventDefault(); history.replaceState(null, '', location.pathname + location.search); requests(); land(); }); };
  }
  function requests(say) {
    call('desk').then(function (d) {
      var wait = d.weekly.filter(function (r) { return r.status === 'waiting'; }), old = d.weekly.filter(function (r) { return r.status !== 'waiting'; }), ask = d.calls.filter(function (c) { return c.status === 'asked'; }), next = d.calls.filter(function (c) { return c.status === 'set' && +new Date(c.starts) + 18e5 > now(); });
      put('<a class="plain" style="text-decoration:none;margin:0 0 10px -4px;display:inline-block" href="portal.html#teacher">&lsaquo; Teacher account</a><header class="hello"><img src="dma-logo-white-llc.png" width="520" height="392" alt="Durham Music Academy LLC"><div><p>Your side</p><h1 tabindex="-1">Requests</h1></div></header><p class="say" id="say" role="alert">' + esc(say || '') + '</p>' +
        '<h2>' + (ask.length ? ask.length + (ask.length > 1 ? ' applications' : ' application') + ' to answer' : 'No applications waiting') + '</h2>' + ask.map(card).join('') +
        '<h2 class="head">' + (wait.length ? wait.length + ' weekly ' + (wait.length > 1 ? 'times' : 'time') + ' to approve' : 'No weekly times waiting') + '</h2>' + wait.map(function (r) {
          return '<article class="card" data-r="' + esc(r.id) + '"><h3>' + esc(r.name) + '</h3><p class="when">' + esc(weekday(r.first)) + 's at ' + esc(time(r.first)) + '</p><p>' + r.minutes + ' minutes, starting ' + esc(day(r.first)) + '</p>' + (r.note ? '<p class="dim" style="margin-top:8px">"' + esc(r.note) + '"</p>' : '') + '<p class="dim" style="margin-top:8px">Asked by ' + esc(r.asked_by) + '</p><div class="more"></div><div class="row"><button class="soft yes" data-yes="' + esc(r.id) + '">Approve</button><button class="soft" data-no="' + esc(r.id) + '">Turn down</button></div></article>'; }).join('') +
        '<h2 class="head">' + (next.length ? 'Discovery Calls coming up' : 'No Discovery Calls coming up') + '</h2>' + next.map(function (c) {
          return '<article class="card"><h3>' + esc(c.name) + '</h3><p class="when">' + esc(when(c.starts)) + '</p>' + facts(c) + '<div class="row"><button class="soft" data-off="' + esc(c.id) + '" data-name="' + esc(first(c.name)) + '">Cancel this call</button></div></article>'; }).join('') +
        (old.length ? '<h2 class="head">Answered</h2>' + old.slice(0, 10).map(function (r) { return '<article class="card"><h3>' + esc(r.name) + '</h3><p>' + esc(weekday(r.first)) + 's at ' + esc(time(r.first)) + ', ' + r.minutes + ' minutes</p>' + (r.status === 'approved' ? '<span class="tag good">Approved</span>' : '<span class="tag no">Turned down</span>') + '</article>'; }).join('') : '') + '<p class="dim" style="margin-top:24px">Times are Eastern Time.</p>', true);
      answers(function (id) { return { id: id }; }, function (as, r) { requests(TOLD(as, r)); });
      var fail = function (b) { return function (e) { b.disabled = false; $('#say').textContent = why(e); scrollTo(0, 0); }; };
      var decide = function (b, a) { b.disabled = true; call('decide', a).then(function (r) {
        if (r.clash && r.clash.length) { var c = b.closest('article'), n = r.clash.map(function (t) { return fmt(t, { month: 'long', day: 'numeric' }); }).join(', '); $('.more', c).innerHTML = '<span class="tag warn">Already taken on ' + esc(n) + '</span>'; b.disabled = false; b.textContent = 'Approve and skip ' + (r.clash.length > 1 ? 'those days' : 'that day'); b.dataset.skip = 1; return; } requests(); }, fail(b)); };
      all('[data-yes]').forEach(function (b) { b.addEventListener('click', function () { decide(b, { id: b.dataset.yes, yes: true, skip: !!b.dataset.skip }); }); });
      all('[data-no]').forEach(function (b) { b.addEventListener('click', function () { decide(b, { id: b.dataset.no, yes: false }); }); });
      all('[data-off]').forEach(function (b) { b.addEventListener('click', function () { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Yes, cancel and email ' + b.dataset.name; return; } b.disabled = true; call('call_off', { id: b.dataset.off }).then(function () { requests(); }, fail(b)); }); });
    }, function (e) { if (/sign_in|no_access/.test(e.message)) return gate('Requests'); put(top('', 'Requests') + '<p class="lead">' + esc(why(e)) + '</p><div class="row mid"><button class="soft" id="again">Try again</button></div>', true); $('#again').addEventListener('click', function () { requests(); }); });
  }

  var START = { schedule: function () { var m = /^#change=([\w.-]{8,80})$/.exec(location.hash); if (m) manage(m[1]); else callTimes(); }, weekly: function () { weekly(); }, requests: function () { var m = /^#([\w-]+\.[\w-]+)$/.exec(location.hash); if (m) oneAsk(m[1]); else requests(); }, join: function () { join(); } };
  addEventListener('hashchange', function () { if (PAGE === 'join' || (PAGE === 'requests' && location.hash) || (PAGE === 'schedule' && /^#change=/.test(location.hash))) START[PAGE](); });
  START[PAGE]();
})();
