/* The student portal (portal.html). Each person sees only what the server gives for the email they signed in with, or for the one student whose QR code they scanned; this page holds no records of its own. */
(function () {
  // the booking pages in Carly. The three weekly ones are for current students only, and Bryant approves each booking. Empty until they are set up.
  var LINKS = { portal: 'https://app.durhammusicacademy.com/portal.html', app: 'index.html', hub: 'https://hub.durhammusicacademy.com', share: 'https://www.videoask.com/frzose7wq', discovery: 'https://app.durhammusicacademy.com/schedule.html', requests: 'requests.html', room: 'https://dma-lesson-room.netlify.app/teacher.html', business: 'business.html', calendar: 'https://calendar.google.com', trial: 'https://carlyassistant.com/book/bsylvester/trial-lesson-with-bryant-sylvester', weekly: { 30: 'weekly.html?minutes=30', 45: 'weekly.html?minutes=45', 60: 'weekly.html?minutes=60' } };
  var DB = { url: 'https://uatwdodpvxfxutzzkkfz.supabase.co', key: 'sb_publishable_C4Tdvf2VBGBrRZ43LLHiIw_ZhtEJUzI' }; // the publishable key is meant to be public, as in index.html
  var demo = window.PORTAL_DEMO, sb = demo || !window.supabase ? null : window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  if (sb && window.OPA_ROOM_IN) window.OPA_ROOM_IN.sb = sb;
  var app = document.getElementById('app'), sheet = document.getElementById('sheet'), D = null, desk = null, week = null, biz = null, mailer = null, wk = '', sets = [], tab = 'lessons', room = false, toRoom = false, openSet = -1, book = { student: '', minutes: 0 };
  var now = function () { return demo ? demo.now() : Date.now(); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // A scanned QR code signs in one student and nothing else. The server trades the code for a key (the same one, kept in the same place, as in One Path Away),
  // and the key opens only the portal_code_ functions, which never read payments or invoices. Those calls carry no email sign-in, even when a parent is signed in here too.
  var pub = !sb ? null : window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'portal-code' } });
  var code = null, way = '', keep = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} } };
  var kept = function () { try { var c = JSON.parse(keep.get('opaCode')); return c && typeof c.s === 'string' ? c : null; } catch (e) { return null; } };
  var answer = function (r) { if (r.error) throw new Error(r.error.message || 'failed'); return r.data; };
  // Bryant's own sign-in can look at any student's account (Dec 25). It stays his sign-in the whole time: the portal_view_ functions only read, and only answer the teacher.
  var view = null, roster = null, VIEW = { portal_me: 'portal_view_me', portal_open_times: 'portal_view_times', portal_watch: 'portal_watch', portal_codes: 'portal_codes' };
  var call = function (name, args) {
    if (view && !/^portal_view_/.test(name)) { if (!VIEW[name]) return Promise.reject(new Error('viewing')); if (name === 'portal_me') args = { p_student: view.id }; name = VIEW[name]; }
    if (demo) return demo.call(name, args);
    if (!code) return sb.rpc(name, args || {}).then(answer);
    var a = Object.assign({ p_session: code.s }, args); delete a.p_student; // the server knows whose code it is
    return pub.rpc(name.replace('portal_', 'portal_code_'), a).then(answer);
  };
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  // times show in the reader's own time zone, wherever they are; the teacher's page is always Eastern
  var HOME = 'America/New_York', here = Intl.DateTimeFormat().resolvedOptions().timeZone || HOME;
  var zone = function () { return D && D.teacher ? HOME : here; };
  var fmt = function (t, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: zone() }, o)).format(new Date(t)); };
  var day = function (t) { return fmt(t, { weekday: 'long', month: 'long', day: 'numeric' }); }, time = function (t) { return fmt(t, { hour: 'numeric', minute: '2-digit' }); };
  var when = function (t) { return day(t) + ', ' + time(t); };
  var zoneName = function () { try { return new Intl.DateTimeFormat('en-US', { timeZone: zone(), timeZoneName: 'longGeneric' }).formatToParts(new Date()).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (e) { return zone().replace(/_/g, ' '); } };
  var date = function (d) { var p = String(d).split('-'); return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(Date.UTC(+p[0], p[1] - 1, +p[2]))); };
  var money = function (n) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n); };
  var first = function (n) { return String(n || '').split(' ')[0]; };
  var student = function (id) { return D.students.filter(function (s) { return s.id === id; })[0] || { name: '' }; };
  var hrs = function () { return D && D.notice_hours || 48; };
  var CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 7v5.3l3.4 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var QR = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M5 5h14v14H5zM29 5h14v14H29zM5 29h14v14H5z"/><path d="M10.5 12h3M34.5 12h3M10.5 36h3M29 30.5h5v5h-5zM38.5 29v4.5M43 38v5h-5M29 41.5h4" stroke-linecap="round"/></svg>';
  var notice = function () { return '<div class="notice">' + CLOCK + '<p>If you need to cancel a lesson, please give at least <b>' + hrs() + ' hours\' notice</b>. Want to keep it? Find a new time instead.</p></div>'; };
  var demoBar = function () { return demo ? '<p class="demo"><b>Preview.</b> Every student, lesson time and payment here is made up, and today is Sunday, January 3.</p>' : ''; };
  var SAY = { taken: 'Someone just took that time. Pick another one.', already_asked: 'You already asked to change this lesson.', too_many: 'Five requests are already waiting. Once those are answered, you can ask for more.', lesson: 'That lesson has changed. Close this and look again.', no_access: "This sign-in can't do that.", viewing: "You're only looking at this student's account, so nothing is sent or changed." };
  var why = function (e) { for (var k in SAY) if (String(e && e.message).indexOf(k) >= 0) return SAY[k]; return "That didn't go through. Check your internet connection and try again."; };

  // ---------- signing in ----------
  // three ways in, each with its own address for the website's sign-in page: #scan, #email and #teacher
  // Bryant, Dec 24: the headline ("... all in one place") is out, on both; the gold name of the page and the rest stay as they were.
  function gate(msg) {
    D = desk = week = biz = mailer = view = roster = null; wk = ''; tab = 'lessons'; code = null;
    var T = way === 'teacher', S = way === 'scan', top = T ? ['Teacher', 'Answer requests, copy your booking links, and see what each family can open.'] : ['Student portal', S ? 'See what\'s next, find a new time when life changes, and play along with your video lessons.' : 'See what\'s next, find a new time when life changes, and look back at your payments.'];
    app.innerHTML = demoBar() + '<header class="top"><img src="dma-logo-white-llc.png" width="520" height="392" alt="Durham Music Academy LLC"><h1>' + top[0] + '</h1></header>' +
      '<p class="lead">' + top[1] + '</p>' +
      (S ? '<div class="card qr">' + QR + '<h3>Sign in with your QR code</h3><p class="dim">Hold the card from your teacher up to your camera.</p><button class="go" type="button" id="scan">Open the camera</button><p class="say" id="say" role="status">' + esc(msg || '') + '</p></div><p class="or"><button class="plain" type="button" data-way="email">Use my email instead</button></p>' : '') +
      (demo ? '<div class="who"><h3>Who do you want to try it as?</h3>' + demo.people.filter(function (p) { var c = /^code:/.test(p[0]), t = p[0] === 'bryant@example.com'; return S ? c : T ? t : !c && !t; }).map(function (p) { return '<button type="button" data-as="' + p[0] + '"><b>' + p[1] + '</b><span>' + p[2] + '</span></button>'; }).join('') + '</div>' : '') +
      (S ? '' : '<form class="card" id="inForm" novalidate><label class="field" style="margin-top:0">Your email<input id="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required></label>' +
      '<button class="go" id="send">Email me a code</button><div id="codeBox" hidden><label class="field">The code from the email<input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label><button class="go" type="button" id="enter">Open my portal</button></div>' +
      '<p class="say" id="say" role="status">' + esc(msg || '') + '</p></form><p class="or">' + (T ? '<button class="plain" type="button" data-way="email">I\'m a student or a parent</button>' : '<button class="soft" type="button" data-way="scan">Scan my student QR code</button><br><button class="plain" type="button" data-way="teacher">I\'m the teacher</button>') + '</p>');
    all('[data-way]').forEach(function (b) { b.addEventListener('click', function () { way = b.dataset.way; gate(); scrollTo(0, 0); }); });
    if (demo) all('[data-as^="code:"]').forEach(function (b) { b.addEventListener('click', function () { demo.setMe(b.dataset.as); open().then(function () { scrollTo(0, 0); }); }); });
    if (S) return $('#scan').addEventListener('click', scan);
    var say = function (t, ok) { $('#say').textContent = t; $('#say').className = 'say' + (ok ? ' ok' : ''); };
    var send = function () {
      var e = $('#email').value.trim().toLowerCase(), b = $('#send'); if (b.disabled) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return say('Type your whole email address.');
      if (!demo && !sb) return say('Sign-in could not load. Check your internet connection and try again.');
      b.disabled = true; say('Sending...', true);
      (demo ? Promise.resolve({ data: { ok: true } }) : sb.functions.invoke('portal-code', { body: { email: e } })).catch(function () { return {}; }).then(function (r) {
        if (!r.data || !r.data.ok) { b.disabled = false; return say('The code could not be sent just now. Try again in a minute.'); }
        $('#codeBox').hidden = false; $('#code').focus();
        say(demo ? 'Preview: no email is sent. The code is 123456.' : 'If ' + e + ' is on your student account, a code is on its way. Type it above.', true);
        var left = 60, t = setInterval(function () { if (!document.contains(b)) return clearInterval(t); left--; b.textContent = left > 0 ? 'Send again in ' + left : 'Email me a new code'; if (left <= 0) { clearInterval(t); b.disabled = false; } }, 1000);
      });
    };
    var go = function () { return open().then(function () { scrollTo(0, 0); }); };
    var enter = function () {
      var e = $('#email').value.trim().toLowerCase(), c = $('#code').value.replace(/\D/g, ''); if (!c) return say('Type the code from the email.');
      if (demo) { if (c !== '123456') return say('In this preview the code is 123456.'); demo.setMe(e); return go(); }
      say('Checking the code...', true);
      sb.auth.verifyOtp({ email: e, token: c, type: 'email' }).then(function (r) { if (r.error) return say('That code did not work. Only the code in the newest email works.'); code = null; keep.set('portalWay', 'email'); go(); });
    };
    $('#inForm').addEventListener('submit', function (ev) { ev.preventDefault(); send(); });
    $('#code').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); enter(); } });
    $('#enter').addEventListener('click', enter);
    all('[data-as]').forEach(function (b) { b.addEventListener('click', function () { $('#email').value = b.dataset.as; send(); setTimeout(function () { if ($('#code')) { $('#code').value = '123456'; $('#enter').scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 60); }); });
  }
  function leave() {
    var out = function () { gate(); }; way = byCode() ? 'scan' : D && D.teacher ? 'teacher' : '';
    if (demo) { demo.setMe(null); return out(); }
    var app1 = kept(); if (!code && app1 && keep.get('portalApp')) { keep.set('opaCode', null); keep.set('portalApp', null); pub.rpc('opa_code_close', { p_session: app1.s }).then(function () {}, function () {}); } // the child's app opened from here signs out too
    try { sessionStorage.removeItem('opaKeepCode'); } catch (e) {}
    if (code) { var s = code.s; keep.set('opaCode', null); keep.set('portalWay', null); return pub.rpc('opa_code_close', { p_session: s }).then(out, out); } // signs this device out of One Path Away too, as in the app
    sb.auth.signOut({ scope: 'local' }).then(out, out);
  }
  function byCode() { return demo ? /^code:/.test(demo.me() || '') : !!code; }
  function useEmail() { // from a student's own view to the family's email. The code stays signed in for One Path Away
    way = 'email'; if (demo) { demo.setMe(null); return gate(); }
    code = null; keep.set('portalWay', 'email'); start();
  }

  // ---------- the QR code ----------
  // Nothing the camera sees leaves this device; it only looks for a One Path Away student code (its address ends in #s= and 22 characters).
  var cam = null, turn = 0;
  function camOff() { turn++; if (cam) cam.getTracks().forEach(function (t) { t.stop(); }); cam = null; }
  function scan() {
    camOff(); var run = turn;
    show('<h2 id="sheetT">Scan your student code</h2><p class="dim" style="margin-top:8px">Hold the QR code from your teacher in front of the camera.</p><div class="cam"><video playsinline muted></video></div><p class="say ok" id="camSay" role="status">Starting the camera...</p><div id="camAgain"></div>');
    var v = $('video', sheet), say = function (t, no) { var e = $('#camSay'); if (e) { e.textContent = t; e.className = 'say' + (no ? '' : ' ok'); } };
    var stuck = function (t, again) { if (!sheet.open) return; camOff(); $('.cam', sheet).hidden = true; say(t, true); $('#camAgain').innerHTML = '<div class="row">' + (again ? '<button class="soft" id="rescan">Scan again</button>' : '') + '<button class="soft" id="byMail">Use my email</button></div>'; if (again) $('#rescan').addEventListener('click', scan); $('#byMail').addEventListener('click', function () { close(); way = 'email'; gate(); }); };
    var lib = window.jsQR ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'vendor/jsqr-1.4.0.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    lib.then(function () { return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); }).then(function (c) {
      if (run !== turn) return c.getTracks().forEach(function (t) { t.stop(); });
      cam = c; v.srcObject = c; return v.play().then(function () {
        if (run !== turn) return; say('Looking for your code...');
        var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        (function look() {
          if (run !== turn) return;
          if (v.videoWidth) {
            var k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k); cx.drawImage(v, 0, 0, cv.width, cv.height);
            var hit = window.jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height), m = hit && /#s=([A-Za-z0-9_-]{22})$/.exec(hit.data);
            if (m) { camOff(); $('.cam', sheet).hidden = true; say('Signing you in...'); return trade(m[1], stuck); }
            if (hit && hit.data) say("This isn't a One Path Away student code.", true);
          }
          setTimeout(look, 160);
        })();
      });
    }).catch(function (e) { if (run === turn) stuck(e && e.name === 'NotAllowedError' ? 'The camera is blocked. Allow it for this site in your browser, then scan again.' : "The camera couldn't start here. You can use your email instead.", true); });
  }
  function trade(c, stuck) {
    var go = function () { close(); return open().then(function () { scrollTo(0, 0); }); };
    if (demo) { demo.setMe('code:maya'); return go(); } // the preview sends the code nowhere: any student code opens made-up Maya
    pub.rpc('opa_code_open', { p_code: c }).then(function (r) {
      var d = r.data; if (r.error || !d) return stuck("The portal couldn't be reached. Check your internet connection, then scan again.", true);
      if (!d.ok) return stuck(d.reason === 'wait' ? 'Too many codes were tried from here. Wait 15 minutes, then scan again.' : "This code doesn't work. It may have been replaced or turned off. Ask your teacher for a new one.", d.reason !== 'wait');
      var old = kept(); if (old) pub.rpc('opa_code_close', { p_session: old.s }).then(function () {}, function () {});
      code = { s: d.session, id: d.id, u: d.username }; keep.set('opaCode', JSON.stringify(code)); keep.set('portalWay', 'code'); go();
    }, function () { stuck("The portal couldn't be reached. Check your internet connection, then scan again.", true); });
  }

  function open() {
    // the video lessons come from the server only after sign-in, so their addresses are not in this page
    var watch = function () { return call('portal_watch').then(function (v) { sets = v || []; }, function () { sets = []; }); };
    // Join live session, the app's own button (Bryant, Dec 27: on the first pages after a QR sign-in), for a student it is on for in the app
    var joins = function () { room = !!(demo && D.code && !view); return demo || !code || view ? 0 : pub.rpc('opa_room_on', { p_session: code.s }).then(function (r) { room = r.data === true; }, function () {}); };
    // which of these students has a QR code. The code itself is only asked for when someone opens it; if this fails, the rest of the portal still opens
    var codes = function (d) {
      if (code || D.code && !view) { d.codes = d.students.map(function (s) { return { id: s.id, name: s.name, has: true }; }); return 0; }
      return call('portal_codes').then(function (L) { d.codes = view ? L.filter(function (c) { return c.id === view.id; }) : L; }, function () { d.codes = null; });
    };
    var from = view;
    return call('portal_me').then(function (d) { if (from !== view) throw new Error('moved'); if (toRoom) { toRoom = false; if (d.teacher && !demo) { window.OPA_ROOM_IN.open(); return new Promise(function () {}); } } D = d; return Promise.all([watch(), joins(), D.teacher || code || view || D.code ? 0 : call('portal_app').then(function (a) { d.app = a; }, function () {}), codes(d)]); }).then(function () { return D.teacher ? Promise.all([call('portal_desk'), call('portal_view_list').catch(function () { return null; }), homeData()]).then(function (k) { desk = k[0]; roster = k[1]; if (!/home|requests|learn|links|people|emails|codes/.test(tab)) tab = 'home'; }) : null; }).then(function () { if (from === view) draw(); }, function (e) {
      if (from !== view) return; // another account was opened meanwhile
      if (view) { var bad = view.name; view = null; if (!/sign_in|JWT|permission/i.test(e.message)) return open().then(function () { if (D) alertBar(bad + "'s account couldn't be opened just now. Check your internet connection and try again."); }); }
      if (code && /sign_in/.test(e.message)) { keep.set('opaCode', null); way = 'scan'; return gate("You're signed out. Scan your student code again. If it doesn't work, ask your teacher for a new one."); }
      if (!code && /sign_in|JWT|permission/i.test(e.message)) return gate();
      D = null;
      if (/not_linked/.test(e.message)) { app.innerHTML = '<div class="card" style="margin-top:12vh"><h3>Your code isn\'t on the portal yet</h3><p class="dim" style="margin-top:8px">Your practice still opens in One Path Away. To see your lessons here, sign in with your email.</p><div class="row"><a class="soft" href="' + LINKS.app + '">Open the app</a><button class="soft" id="mail">Use my email</button></div></div>'; return $('#mail').addEventListener('click', useEmail); }
      app.innerHTML = '<p class="lead">Your portal could not open just now.</p><div class="row" style="justify-content:center"><button class="soft" id="again">Try again</button><button class="soft" id="out">Sign out</button></div>';
      $('#again').addEventListener('click', open); $('#out').addEventListener('click', leave);
    });
  }

  // ---------- the page ----------
  function draw() {
    var T = D.teacher ? [['home'], ['requests'], ['learn'], ['links'], ['people'], ['emails'], ['codes']] : [['lessons', 'Lessons'], ['learn', 'Learn'], ['book', 'Book']].concat(D.payers.length ? [['money', 'Payments']] : []);
    if (!T.some(function (t) { return t[0] === tab; })) tab = T[0][0];
    var names = D.students.map(function (s) { return first(s.name); }), who = D.teacher ? 'Bryant' : D.payers.length ? first(D.payers[0].name) : names[0] || '';
    var none = !D.teacher && !D.students.length && !D.payers.length;
    app.innerHTML = demoBar() + mine() + '<header class="hello"><img src="dma-logo-white-llc.png" width="520" height="392" alt="Durham Music Academy LLC"><div><p>' + (D.teacher ? 'Teacher account' : 'Student portal') + '</p><h1>Hi' + (who ? ' ' + esc(who) : '') + '</h1></div></header>' +
      (none ? '<div class="card"><h3>This email isn\'t linked to a student yet</h3><p class="dim" style="margin-top:8px">You signed in with ' + esc(D.email) + '. If you use another email for your lessons, sign out and try that one.</p></div>'
        : D.teacher ? '<section id="panel">' + (tab === 'home' ? '' : '<button type="button" class="plain back" data-tab="home">&lsaquo; Teacher account</button>') + PAGE[tab]() + '</section>'
        : (room ? '<a class="join" href="' + LINKS.app + '#lesson">' + ico('room') + 'Join live session</a>' : '') + (D.code && !view ? '<a class="join play" href="' + LINKS.app + '">' + ico('keys') + 'Open One Path Away</a>' : '') + '<div class="tabs" role="tablist">' + T.map(function (t) { return '<button role="tab" id="t-' + t[0] + '" aria-controls="panel" aria-selected="' + (t[0] === tab) + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><section id="panel" role="tabpanel" aria-labelledby="t-' + tab + '">' + PAGE[tab]() + '</section>') +
      (view ? '<div class="as" role="status"><span><b>Viewing as ' + esc(view.name) + '</b> Only looking<span class="wide">. Nothing is sent or changed</span></span><button type="button" id="mineBack">Back to my account</button></div>' : '<p class="foot"><span class="dim">' + (D.code ? 'Signed in with a QR code. Payments and invoices open with your family\'s email.</span><br><button class="plain" id="mail">Sign in with email</button> ' : esc(D.email) + '</span><br>') + (D.teacher ? '' : '<button class="plain" id="out">Sign out</button>') + '</p>');
    document.body.classList.toggle('viewing', !!view); document.body.classList.toggle('desk', !!D.teacher && tab === 'home'); if (view) $('#mineBack').addEventListener('click', function () { look(null); }); else if ($('#out')) $('#out').addEventListener('click', leave);
    // straight to the Live session page, without the app's intro first
    if (room) $('.join:not(.play)').addEventListener('click', function () { try { sessionStorage.setItem('opaNoIntro', '1'); } catch (e) {} });
    mineReady(); if (D.code) $('#mail').addEventListener('click', useEmail);
    all('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.tab; draw(); scrollTo(0, 0); var f = $('#t-' + tab) || $('#panel .back'); if (f) f.focus({ preventScroll: true }); }); });
    all('[data-do]').forEach(function (b) { b.addEventListener('click', function () { DO[b.dataset.do](b.dataset.id, b); }); });
    if (tab === 'emails') { mailLetter(); all('[data-greet]').forEach(function (i) { i.addEventListener('change', function () { var e = i.dataset.greet, n = i.value.trim(); call('portal_remind_person', { p_email: e, p_name: n }).then(function () { mailer.who.forEach(function (w) { if (w.email === e) w.greet = n || null; }); i.classList.add('ok'); }, function (x) { alertBar(why(x)); }); }); }); }
    if ($('#qrFind')) $('#qrFind').addEventListener('input', function () { var q = this.value.trim().toLowerCase(), n = 0; all('.codes li').forEach(function (l) { var hit = $('b', l).textContent.toLowerCase().indexOf(q) >= 0; l.hidden = !hit; if (hit) n++; }); $('#qrNone').hidden = n > 0; });
    var on = $('#panel'); if (on) all('[data-set]', on).forEach(function (b) { b.addEventListener('click', function () { book[b.dataset.set] = b.dataset.set === 'minutes' ? +b.dataset.v : b.dataset.v; draw(); }); });
  }
  // ---------- Bryant's own top row: his name with a menu on the right (Dec 25, after a picture he sent). The app's link is on the left only while he looks at a student's account; his own app is a box below ----------
  // Each line opens a page that already does the job. "Log in as student" opens the list of students in the same box.
  var DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var appUrl = function () { return LINKS.app + (view ? '#openas=' + view.app : ''); };
  function mine() {
    if (!D.teacher && !view) return '';
    var link = !view ? '' : view.app ? '<a class="opa" data-app href="' + appUrl() + '"><img src="icon-192.png" width="192" height="192" alt=""><span>' + esc(first(view.name)) + "'s app</span></a>" : '<span class="opa none">No app sign-in yet</span>';
    var row = function (id, app, name, sub) { return '<li><button type="button" data-view="' + esc(id || '') + '" data-to="' + esc(app || '') + '" data-name="' + esc(name) + '"' + (view && id && view.id === id ? ' aria-current="true"' : '') + '><b>' + esc(name) + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + '</button></li>'; };
    var lines = view ? '<li><button type="button" data-menu="own"><b>Back to my account</b></button></li><li><button type="button" data-menu="list"><b>Open another student</b></button></li>'
      : '<li><a href="business.html"><b>My account</b></a></li><li><a data-app href="' + LINKS.app + '#teacher"><b>Students</b></a></li>' + (roster ? '<li><button type="button" data-menu="list"><b>Log in as student</b></button></li>' : '') + '<li><a href="business.html#questions"><b>Support</b></a></li><li class="last"><button type="button" data-menu="out"><b>Log out</b></button></li>';
    return '<div class="mine">' + link + '<div class="who-am"><button type="button" id="meBtn" aria-expanded="false" aria-controls="meBox"><span>' + (view ? esc(view.name) : 'Bryant<span class="wide"> Sylvester</span>') + '</span>' + DOWN + '</button><div id="meBox" hidden>' +
      '<div id="meMenu"><p class="kind">' + (view ? 'Viewing as ' + esc(first(view.name)) : 'Teacher account') + '</p><ul>' + lines + '</ul></div>' +
      (roster ? '<div id="mePick" hidden><button type="button" class="plain" data-menu="back">&lsaquo; Menu</button><label class="field">Log in as<input id="meFind" type="search" placeholder="Find a student" autocomplete="off" autocapitalize="none" spellcheck="false"></label>' +
        '<ul id="meAll">' + roster.students.map(function (s) { return row(s.id, s.app, s.name, s.app ? '' : 'Portal only'); }).join('') + roster.app_only.map(function (s) { return row('', s.app, s.name, 'App only'); }).join('') + '</ul><p class="dim" id="meNone" hidden>No student by that name.</p></div>' : '') + '</div></div></div>';
  }
  function mineReady() {
    all('[data-app]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toApp(a.getAttribute('href')); }); });
    var b = $('#meBtn'), box = $('#meBox'), menu = $('#meMenu'), pick = $('#mePick'); if (!b) return;
    var pane = function (list) { if (!pick) return; menu.hidden = list; pick.hidden = !list; box.scrollTop = 0; if (list && matchMedia('(hover:hover)').matches) $('#meFind').focus({ preventScroll: true }); else if (box.contains(document.activeElement) || list) $(list ? '[data-menu="back"]' : '[data-menu="list"]', box).focus({ preventScroll: true }); };
    var set = function (on) { box.hidden = !on; b.setAttribute('aria-expanded', on); };
    b.addEventListener('click', function () { if (pick) { menu.hidden = false; pick.hidden = true; } set(box.hidden); });
    box.parentNode.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); set(false); b.focus(); } });
    all('[data-menu]', box).forEach(function (o) { o.addEventListener('click', function (e) { var m = o.dataset.menu; e.stopPropagation(); if (m === 'list' || m === 'back') return pane(m === 'list'); set(false); if (m === 'out') leave(); else look(null); }); });
    if (!pick) return;
    $('#meFind').addEventListener('input', function () {
      var q = this.value.trim().toLowerCase(), n = 0; all('#meAll li').forEach(function (l) { var hit = $('button', l).dataset.name.toLowerCase().indexOf(q) >= 0; l.hidden = !hit; if (hit) n++; }); $('#meNone').hidden = n > 0;
    });
    all('[data-view]', box).forEach(function (o) { o.addEventListener('click', function () { set(false); var d = o.dataset; if (d.view) look({ id: d.view, app: d.to, name: d.name }); else toApp(LINKS.app + '#openas=' + d.to); }); });
  }
  document.addEventListener('click', function (e) { var box = $('#meBox'); if (box && !box.hidden && !box.parentNode.contains(e.target)) { box.hidden = true; $('#meBtn').setAttribute('aria-expanded', 'false'); } });
  function look(who) { if (who === view || who && view && who.id === view.id) return; view = who; tab = who ? 'lessons' : 'home'; openSet = -1; book = { student: '', minutes: 0 }; close(); app.innerHTML = '<p class="lead" role="status">Opening ' + (who ? esc(who.name) + "'s" : 'your') + ' account...</p>'; open().then(function () { scrollTo(0, 0); }); }
  // One Path Away opens the QR code first when one is signed in here, so Bryant's own app, or a student he picks, would not open
  function toApp(url) {
    var k = demo ? null : kept(), leaveTo = function () { if (demo && demo.go) return demo.go(url); window.top.location.href = new URL(url, location.origin + '/').href; }; if (!k) { leaveTo(); return; }
    show('<h2 id="sheetT">A student\'s code is signed in here</h2><p style="margin-top:12px">One Path Away on this device opens as ' + esc(k.u || 'that student') + ', from a QR code scanned earlier. Sign that out here to open it as yourself. The code itself keeps working.</p><button class="go" id="drop">Sign it out and open</button>');
    $('#drop').addEventListener('click', function () { this.disabled = true; var go = function () { keep.set('opaCode', null); keep.set('portalWay', 'email'); leaveTo(); }; pub.rpc('opa_code_close', { p_session: k.s }).then(go, go); });
  }

  var asked = function (id) { return D.requests.filter(function (r) { return r.lesson === id; })[0]; };
  var tagFor = function (r) {
    if (!r) return '';
    if (r.status === 'waiting') return '<span class="tag">' + (r.kind === 'cancel' ? 'You asked to cancel. Waiting for an answer' : 'You asked for ' + esc(when(r.starts)) + '. Waiting for an answer') + '</span>';
    if (r.status === 'approved') return '<span class="tag good">' + (r.kind === 'cancel' ? 'Canceled' : 'Moved to ' + esc(when(r.starts))) + '</span>';
    return '<span class="tag no">' + (r.kind === 'cancel' ? 'Not canceled' : "That time didn't work out") + '. This lesson stays as it is</span>';
  };
  var acts = function (l) {
    var r = asked(l.id);
    if (r && r.status === 'waiting') return '<div class="row"><button class="soft" data-do="take" data-id="' + esc(r.id) + '">Take back my request</button></div>';
    if (r && r.status === 'approved') return '';
    return '<div class="row"><button class="soft" data-do="move" data-id="' + esc(l.id) + '">Find a new time</button><button class="soft" data-do="cancel" data-id="' + esc(l.id) + '">Cancel lesson</button></div>';
  };
  var clock = function (n) { n = Math.round(n); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); };
  var mins = function (l) { return Math.round((new Date(l.ends) - new Date(l.starts)) / 6e4); };
  // ---------- what the teacher account's front page needs: his week, and the business side from the same place business.html asks ----------
  var I = { go: '<path d="M9 5l7 7-7 7"/>', room: '<rect x="2.500" y="6" width="13" height="12" rx="3"/><path d="M15.500 10.500l6-3v9l-6-3"/>', keys: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M9 20v-7M15 20v-7"/><path d="M7.500 4v9h3V4M13.500 4v9h3V4"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    people: '<circle cx="9" cy="8.500" r="3.600"/><path d="M2.500 19.500c.6-3.800 3.200-5.700 6.500-5.700s5.900 1.900 6.500 5.700M15.500 5.200a3.600 3.600 0 010 6.600M18 14.500c2 .8 3.200 2.500 3.500 5"/>', talk: '<path d="M4 5h16v11H11l-4.500 3.500V16H4z"/>', ask: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.400a2.800 2.800 0 115 1.700c-.9.900-2.300 1.300-2.300 2.700M12 17v.1"/>', money: '<rect x="2.500" y="5.500" width="19" height="13" rx="2.500"/><circle cx="12" cy="12" r="2.800"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.300l2.700 2.700L16 9.500"/>',
    bell: '<path d="M6 16.500V11a6 6 0 0112 0v5.500l1.500 2h-15zM10 21h4"/>', play: '<rect x="2.500" y="5" width="19" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>', link: '<path d="M10 14a4 4 0 005.700 0l3-3A4 4 0 0013 5.300l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>', out: '<path d="M14 4H5v16h9M10 12h11M17.500 8.500L21 12l-3.500 3.500"/>' };
  var ico = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (k === 'go' ? ' class="chev"' : '') + ' fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">' + I[k] + '</svg>'; };
  function homeData() {
    var soon = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, late = false;
    var ask = demo ? (window.HELP_DEMO ? (window.HELP_DEMO.setMe(window.HELP_DEMO.BOSS), window.HELP_DEMO.call('biz')) : Promise.reject()) : sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session; return fetch(DB.url + '/functions/v1/help', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: DB.key, 'x-signed-in': s ? s.access_token : '' }, body: JSON.stringify({ do: 'biz' }) });
    }).then(function (r) { return r.json(); }).then(function (r) { if (r.error || !r.data) throw new Error('failed'); return r.data; });
    var both = Promise.all([call('portal_view_week').then(function (w) { week = w; }, function () {}), call('portal_remind_view').then(function (m) { mailer = m; }, function () { mailer = null; }), ask.then(function (b) { biz = b; }, function () {})]);
    both.then(function () { if (late && D && D.teacher && !view && tab === 'home' && !sheet.open && $('#meBox') && $('#meBox').hidden) { var y = scrollY; draw(); scrollTo(0, y); } });
    return Promise.race([both, soon(2500).then(function () { late = true; })]); // a slow answer fills in by itself a moment later
  }
  // his week, Sunday to Saturday, Eastern Time: one day at a time on a phone, all seven side by side on a computer
  var dkey = function (t) { return new Intl.DateTimeFormat('en-CA', { timeZone: HOME }).format(new Date(t)); };
  var plus = function (k, n) { var p = k.split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + n)).toISOString().slice(0, 10); };
  var dfmt = function (k, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'UTC' }, o)).format(new Date(k + 'T12:00:00Z')); };
  function calendar() {
    var more = '<div class="row"><a class="soft" href="' + LINKS.calendar + '" target="_blank" rel="noopener">Google Calendar</a></div>';
    if (!week) return '<div class="card"><p class="dim">Your lessons couldn\'t load here just now.</p>' + more + '</div>';
    var today = dkey(now()), L = week.lessons, coming = L.filter(function (l) { return new Date(l.ends) > now(); }), next = coming[0];
    var sun = function (k) { return plus(k, -new Date(k + 'T12:00:00Z').getUTCDay()); };
    var k = wk || (next ? dkey(next.starts) : today), from = sun(k), days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return plus(from, i); }), end = days[6];
    var first1 = sun(today), last = L.length ? sun(dkey(L[L.length - 1].starts)) : first1, by = function (d) { return L.filter(function (l) { return dkey(l.starts) === d; }); };
    var name = dfmt(from, { month: 'long', day: 'numeric' }) + ' to ' + dfmt(end, from.slice(5, 7) === end.slice(5, 7) ? { day: 'numeric' } : { month: 'long', day: 'numeric' }), total = days.reduce(function (n, d) { return n + by(d).length; }, 0);
    return '<div class="card cal"><div class="calhead"><button type="button" class="soft arr" data-do="day" data-id="' + plus(k, -7) + '" aria-label="Week before"' + (from <= first1 ? ' disabled' : '') + '>&lsaquo;</button><p><b>' + name + '</b><span>' + (total ? total + (total === 1 ? ' lesson' : ' lessons') : 'No lessons') + '</span></p><button type="button" class="soft arr" data-do="day" data-id="' + plus(k, 7) + '" aria-label="Week after"' + (from >= last ? ' disabled' : '') + '>&rsaquo;</button></div>' +
      '<div class="wk">' + days.map(function (d, i) {
        var X = by(d), c = X.length;
        return '<button type="button" class="d' + (d === today ? ' now' : '') + '" style="--i:' + (i + 1) + '" data-do="day" data-id="' + d + '" aria-pressed="' + (d === k) + '" aria-label="' + dfmt(d, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + c + (c === 1 ? ' lesson' : ' lessons') + '"><small>' + dfmt(d, { weekday: 'short' }) + '</small><b>' + dfmt(d, { day: 'numeric' }) + '</b><i>' + (c || '') + '</i></button>' +
          '<ul class="' + (d === k ? 'on' : '') + '" style="--i:' + (i + 1) + '">' + (X.map(function (l) {
            var can = roster && roster.students.some(function (s) { return s.id === l.student; }), inn = '<time>' + esc(time(l.starts)) + '</time><span><b>' + esc(l.name) + '</b><small>' + mins(l) + ' minutes</small></span>';
            return '<li class="' + (new Date(l.ends) <= now() ? 'past' : l === next ? 'next' : '') + '">' + (can ? '<button type="button" data-do="seeStudent" data-id="' + esc(l.student) + '" title="Open ' + esc(l.name) + '\'s account">' + inn + '</button>' : '<div>' + inn + '</div>') + '</li>';
          }).join('') || '<li class="none">' + (d === k ? 'No lessons on ' + dfmt(d, { weekday: 'long' }) + '.' : '') + '</li>') + '</ul>';
      }).join('') + '</div><p class="dim">Your students\' own lessons' + (week.copied_at ? ', as of ' + esc(when(week.copied_at)) : '') + '. Group class and calls are in Google Calendar.</p>' + more + '</div>';
  }

  // One sign-in (Bryant, Dec 25: "it should be one sign in and then let you in to, you should see everything"). Many families' emails aren't the one their child's
  // username is under, and the app would ask them for a plan. The server says which of their own students that is, and opens the app as that student.
  function opens() {
    var a = D.app, link = '<a class="go"' + (D.teacher || view ? ' data-app' : ' target="_blank" rel="noopener"') + ' href="' + appUrl() + '">Open the app</a>'; if (!a) return link;
    return (a.own ? link : '') + a.kids.map(function (k) { return '<button type="button" class="go" data-do="childApp" data-id="' + esc(k.id) + '">Open ' + (a.own || D.students.length > 1 ? esc(first(k.name)) + "'s" : 'the') + ' app</button>'; }).join('') || '<p class="dim">Your app isn\'t set up yet. Ask your teacher for a username.</p>';
  }

  // ---------- each student's QR code (Bryant, Dec 28: "All students QR code should be in the" portal) ----------
  // Shown, never made here: the server works out the code the student already has, and answers a family for its own students only.
  var qrLine = function (c, t, sub) { return '<li><button type="button" class="ln" data-do="showCode" data-id="' + esc(c.id) + '">' + QR + '<span class="t"><b>' + t + '</b><small>' + sub + '</small></span>' + ico('go') + '</button></li>'; };
  function myCodes() {
    var L = (D.codes || []).filter(function (c) { return c.has; }); if (!L.length) return '';
    return '<ul class="lines codes">' + L.map(function (c) { return qrLine(c, D.students.length > 1 || view ? esc(first(c.name)) + "'s QR code" : 'Your QR code', 'Scan it to sign in on another phone or tablet'); }).join('') + '</ul>';
  }
  function lib(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('failed')); }; document.head.appendChild(s); }); }
  function qrLib() { return Promise.all([window.qrcode || lib('vendor/qrcode-2.0.4.js'), window.opaQrCard || lib('qrcard.js')]).then(function () { window.opaQrCard.ready(); }); }
  function showCode(id) {
    var c = D.codes.filter(function (x) { return x.id === id; })[0], n = esc(first(c.name)), title = '<h2 id="sheetT">' + (D.teacher ? esc(c.name) : n + "'s QR code") + '</h2>';
    show(title + '<p class="dim" style="margin-top:14px" role="status">One moment...</p>'); var mark = $('.sheet', sheet);
    Promise.all([call('portal_codes', { p_student: id }), qrLib()]).then(function (r) {
      if (!mark.isConnected) return; // closed, or something else was opened meanwhile
      if (!r[0].code) return show(title + '<p style="margin-top:14px">There\'s no QR code for ' + n + ' yet.' + (D.teacher ? '' : ' Ask your teacher for one.') + '</p>');
      var url = 'https://app.durhammusicacademy.com/#s=' + r[0].code, q = window.qrcode(0, 'M'), touch = navigator.share && matchMedia('(hover:none) and (pointer:coarse)').matches; q.addData(url); q.make();
      var svg = q.createSvgTag({ cellSize: 8, margin: 32, scalable: true });
      show(title + '<div class="qrpic" role="img" aria-label="QR code for ' + esc(c.name) + '">' + svg + '</div><p>Scan it with a phone or tablet camera. It opens ' + n + '\'s student portal, already signed in, with One Path Away one tap away.</p>' + (demo ? '<p class="dim" style="margin-top:10px">This one is made up, so scanning it opens nothing.</p>' : '') +
        '<div class="two"><button type="button" class="go" id="qrSave">Save picture</button><button type="button" class="go" id="qrPrint">Print</button></div><div class="row" style="justify-content:center"><button type="button" class="soft" id="qrSend">' + (touch ? 'Send link' : 'Copy link') + '</button></div><p class="say ok" id="qrSay" role="status"></p>' +
        '<p class="dim">Anyone with this code can practice as ' + n + ' and see ' + n + '\'s lessons, so keep it in the family. It never opens payments.' + (D.teacher ? ' If a code gets lost, you can replace it in One Path Away, under Students.' : ' If it gets lost, tell your teacher.') + '</p>');
      $('#qrSave').addEventListener('click', function () {
        window.opaQrCard.save(q, r[0].card || c.name); // the full name, so two students with the same first name stay apart
      });
      $('#qrPrint').addEventListener('click', function () {
        var p = $('#qrPaper') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'qrPaper' })); p.innerHTML = '<h1>' + esc(c.name) + '</h1>' + svg + '<p>Scan to open One Path Away</p><p>Durham Music Academy</p>';
        document.documentElement.classList.add('paper'); addEventListener('afterprint', function () { document.documentElement.classList.remove('paper'); p.remove(); }, { once: true }); window.print();
      });
      $('#qrSend').addEventListener('click', function () {
        var words = "Here's " + first(c.name) + "'s One Path Away link. Tap it to sign in, no password needed.\n" + url, tell = function (t) { if ($('#qrSay')) $('#qrSay').textContent = t; };
        var copy = function () { (navigator.clipboard ? navigator.clipboard.writeText(words) : Promise.reject()).then(function () { tell('Copied. Paste it to someone in the family only.'); }, function () { tell("The link couldn't be copied here. Save the picture instead."); }); };
        if (touch) navigator.share({ text: words }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); }); else copy();
      });
    }).catch(function (e) { if (mark.isConnected) show(title + '<p style="margin-top:14px">' + esc(why(e)) + '</p>'); });
  }

  var PAGE = {
    codes: function () {
      if (!D.codes) return '<div class="card"><h3>These couldn\'t load just now</h3><p class="dim" style="margin-top:8px">Go back and open the page again.</p></div>';
      var has = D.codes.filter(function (c) { return c.has; }), none = D.codes.filter(function (c) { return !c.has; });
      return '<h2 class="head" style="margin-top:18px">QR codes</h2><p class="dim" style="margin-top:8px">Tap a student to show, print or save their code. Each family sees only their own in their portal.</p>' +
        (none.length ? '<div class="card"><h3>No code yet</h3><p style="margin-top:6px">' + none.map(function (c) { return esc(c.name); }).join(', ') + '</p></div>' : '') +
        '<label class="field">Find a student<input id="qrFind" type="search" autocomplete="off" autocapitalize="none" spellcheck="false"></label><ul class="lines codes">' + has.map(function (c) { return qrLine(c, esc(c.name), 'Show the QR code'); }).join('') + '</ul><p class="dim" id="qrNone" style="margin-top:14px" hidden>No student by that name.</p>';
    },
    lessons: function () {
      var many = D.students.length > 1, L = D.lessons, extra = D.requests.filter(function (r) { return r.kind === 'new'; });
      return notice() + myCodes() + (L.length ? '<h2 class="head">Coming up</h2>' + L.slice(0, 12).map(function (l) {
        return '<article class="card">' + (many ? '<h3>' + esc(student(l.student).name) + '</h3>' : '') + '<p class="when">' + esc(day(l.starts)) + '</p><p>' + esc(time(l.starts)) + ', ' + mins(l) + ' minutes</p>' + tagFor(asked(l.id)) + acts(l) + '</article>';
      }).join('') : '<div class="card"><h3>No lessons on the calendar yet</h3><p class="dim" style="margin-top:8px">Open Book to pick a time.</p></div>') +
        (extra.length ? '<h2 class="head">Lessons you asked for</h2>' + extra.map(function (r) { return '<article class="card">' + (many ? '<h3>' + esc(student(r.student).name) + '</h3>' : '') + '<p class="when">' + esc(day(r.starts)) + '</p><p>' + esc(time(r.starts)) + ', ' + r.minutes + ' minutes</p>' + (r.status === 'waiting' ? '<span class="tag">Waiting for an answer</span><div class="row"><button class="soft" data-do="take" data-id="' + esc(r.id) + '">Take back my request</button></div>' : r.status === 'approved' ? '<span class="tag good">Booked</span>' : '<span class="tag no">That time didn\'t work out</span>') + '</article>'; }).join('') : '') +
        '<p class="dim" style="margin-top:20px">Times are in your time zone, ' + esc(zoneName()) + '.</p>';
    },
    learn: function () {
      return '<div class="card app"><img src="icon-192.png" width="192" height="192" alt=""><h2>One Path Away</h2><p>Scales, note reading, ear training and music games. Every round moves your playing up the path.</p>' + (view && !view.app ? '<p class="dim">' + esc(first(view.name)) + ' has no One Path Away sign-in yet.</p>' : opens()) + '</div>' +
        (sets.length ? '<h2 class="head">Video lessons</h2><p class="dim" style="margin-top:8px">Short lessons you can play along with. Pause, go back, and watch one as often as you like.</p>' + sets.map(function (s, i) {
          var on = i === openSet, total = s.videos.reduce(function (n, v) { return n + v.seconds; }, 0);
          return (s.part && (!i || sets[i - 1].part !== s.part) ? '<h3 class="part">' + esc(s.part) + '</h3>' : '') + '<div class="set"><h4><button type="button" data-do="set" data-id="' + i + '" id="set-' + i + '" aria-expanded="' + on + '"' + (on ? ' aria-controls="setL"' : '') + '><span><b>' + esc(s.title) + '</b><i>' + s.videos.length + (s.videos.length === 1 ? ' lesson, ' : ' lessons, ') + Math.max(1, Math.round(total / 60)) + ' minutes</i></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></h4>' +
            (on ? '<div id="setL">' + (s.note ? '<p class="dim">' + esc(s.note) + '</p>' : '') + '<ol>' + s.videos.map(function (v, k) { return '<li><button type="button" data-do="watch" data-id="' + i + '.' + k + '"><span class="num">' + (k + 1) + '</span><span class="nm">' + esc(v.title) + '</span><span class="len">' + clock(v.seconds) + '</span></button></li>'; }).join('') + '</ol></div>' : '') + '</div>';
        }).join('') : '') +
        (view ? '' : '<div class="card"><h3>Share your playing</h3><p class="dim" style="margin-top:8px">Record yourself at the piano and send it to Bryant.</p><div class="row"><a class="soft" href="' + LINKS.share + '" target="_blank" rel="noopener">Record and send</a></div></div>');
    },
    book: function () {
      if (!D.students.length) return '<div class="card"><h3>No student is linked to this email</h3></div>';
      if (!D.students.some(function (s) { return s.id === book.student; })) { book.student = D.students[0].id; book.minutes = 0; }
      if (!book.minutes) book.minutes = student(book.student).minutes;
      var pick = function (key, list) { return '<div class="pick" role="group">' + list.map(function (v) { return '<button type="button" data-set="' + key + '" data-v="' + esc(v[0]) + '" aria-pressed="' + (String(book[key]) === String(v[0])) + '">' + esc(v[1]) + '</button>'; }).join('') + '</div>'; };
      return '<h2 class="head" style="margin-top:18px">One more lesson</h2><div class="card">' + (D.students.length > 1 ? '<h3>For</h3>' + pick('student', D.students.map(function (s) { return [s.id, first(s.name)]; })) + '<h3 style="margin-top:18px">How long</h3>' : '<h3>How long</h3>') + pick('minutes', [[30, '30 minutes'], [45, '45 minutes'], [60, '60 minutes']]) + '<button class="go" data-do="more">See open times</button></div>' +
        '<h2 class="head">A weekly time of your own</h2><p class="dim" style="margin-top:8px">The same day and time each week, so your playing keeps moving.</p><ul class="list">' + [30, 45, 60].map(function (m) { var u = LINKS.weekly[m]; return '<li><div class="a"><b>' + m + ' minutes a week</b></div>' + (u && view ? '<button class="soft" data-do="only">Pick a time</button>' : u ? '<a class="soft" href="' + u + (demo ? '&who=' + D.students.map(function (s) { return s.id; }) + (D.code ? '&qr' : '') : '') + '" target="_blank" rel="noopener">Pick a time</a>' : '<span class="dim">Opening soon</span>') + '</li>'; }).join('') + '</ul>' + notice();
    },
    money: function () {
      var owe = D.invoices.reduce(function (n, i) { return n + Math.round(i.left * 100); }, 0) / 100, open = D.invoices.filter(function (i) { return +i.left > 0; }), many = D.payers.length > 1, name = function (id) { return many ? esc(D.payers.filter(function (p) { return p.id === id; })[0].name) + ', ' : ''; };
      var today = new Intl.DateTimeFormat('en-CA', { timeZone: HOME }).format(new Date(now()));
      return '<div class="card" style="margin-top:12px"><div class="total"><h3>' + (owe ? 'Left to pay' : 'All paid up') + '</h3><strong>' + money(owe) + '</strong></div>' + (open.length === 1 && open[0].due ? '<p class="dim">Invoice ' + esc(open[0].number) + (open[0].due < today ? ' was due ' : ' is due ') + date(open[0].due) + '</p>' : '') + '</div>' +
        '<h2 class="head">Your invoices</h2>' + (D.invoices.length ? '<ul class="list">' + D.invoices.map(function (i) { var l = +i.left; return '<li><div class="a"><b>' + (i.number ? 'Invoice ' + esc(i.number) : 'Invoice') + '</b><span>' + name(i.payer) + date(i.issued) + '</span></div><div class="b">' + money(i.total) + '<span' + (l > 0 ? ' class="due"' : '') + '>' + (l <= 0 ? 'Paid' : l < +i.total ? money(l) + ' left' : i.due ? (i.due < today ? 'Was due ' : 'Due ') + date(i.due).replace(/, \d+$/, '') : 'To pay') + '</span></div></li>'; }).join('') + '</ul>' : '<p class="dim" style="margin-top:10px">No invoices yet.</p>') +
        '<h2 class="head">Payments you\'ve made</h2>' + (D.payments.length ? '<ul class="list">' + D.payments.map(function (p) { return '<li><div class="a"><b>' + date(p.paid_on) + '</b>' + (many ? '<span>' + name(p.payer).slice(0, -2) + '</span>' : '') + '</div><div class="b">' + (p.refund ? '-' : '') + money(p.total) + '<span>' + (p.refund ? 'Refunded' : 'Received') + '</span></div></li>'; }).join('') + '</ul>' : '<p class="dim" style="margin-top:10px">No payments yet.</p>') +
        (D.copied_at ? '<p class="dim" style="margin-top:20px">Up to date as of ' + esc(when(D.copied_at)) + '. A payment you just made can take a day to show.</p>' : '');
    },
    // ---------- Bryant's teacher account, everything on one page (Dec 25: "all that should be in one spot", "business, like support tickets, all that stuff should be under teacher account") ----------
    // Only his own sign-in ever draws this: a student, a parent, a QR code and Log in as student all have D.teacher false, and the server refuses them the data.
    home: function () {
      var R = desk.requests.filter(function (r) { return r.status === 'waiting'; }), B = biz || { questions: [], asks: [], people: [], months: [] };
      var J = B.asks.filter(function (a) { return a.kind === 'join'; }), Q = B.questions.filter(function (q) { return q.state === 'open'; }), n = R.length + J.length + Q.length;
      var tile = function (k, ic, t, sub, how) { return how.replace('>', ' class="tile ' + k + '">') + ico(ic) + '<b>' + t + '</b><span>' + sub + '</span>' + (/^<a/.test(how) ? '</a>' : '</button>'); };
      var line = function (ic, t, sub, how, num) { return '<li>' + how.replace('>', ' class="ln">') + ico(ic) + '<span class="t"><b>' + t + '</b><small>' + sub + '</small></span>' + (num ? '<em>' + num + '</em>' : '') + ico('go') + (/^<a/.test(how) ? '</a>' : '</button>') + '</li>'; };
      var wait = function (what, name, about, how) { return '<li>' + how.replace('>', ' class="ln">') + '<span class="t"><i>' + what + '</i><b>' + esc(name) + '</b><small>' + esc(about) + '</small></span>' + ico('go') + (/^<a/.test(how) ? '</a>' : '</button>') + '</li>'; };
      var app = function (h) { return '<a data-app href="' + LINKS.app + h + '">'; }, out = function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">'; }, tabTo = function (t) { return '<button type="button" data-tab="' + t + '">'; }, desk2 = function (h) { return '<a href="' + LINKS.business + h + '">'; };
      var owed = 0, count = 0; B.people.forEach(function (p) { p.invoices.forEach(function (i) { if (+i.left > 0) { owed += Math.round(i.left * 100); count++; } }); });
      var M = B.months[B.months.length - 1], plans = B.people.filter(function (p) { return p.plan && p.plan.state !== 'ended'; }).length, mon = M ? new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long' }).format(new Date(M.month + '-15T12:00:00Z')) : '';
      var whole = function (x) { return money(x).replace(/\.00$/, ''); };
      return '<div class="tiles">' + tile('gold', 'room', 'Session Room', 'Start your lesson here', '<a href="' + LINKS.room + '" target="_top">') + tile('', 'keys', 'One Path Away', 'Open your app', app('')) +
        tile('', 'star', 'Be a student', 'Practice and earn stars', app('#asstudent')) + (roster ? tile('', 'eye', 'See a student\'s account', 'Look at what they see', '<button type="button" data-do="pickStudent">') : '') +
        tile('', 'play', 'The Hub', 'Open your video lessons', out(LINKS.hub)) + tile('', 'bell', 'Send a reminder', 'Email or text a student', '<button type="button" data-do="remind">') + '</div>' +
        '<section class="wide-row"><h2 class="head">Your week</h2>' + calendar() + '</section><div class="cols"><div>' +
        '<h2 class="head">Waiting for you' + (n ? ' <em class="n">' + n + '</em>' : '') + '</h2>' + (n ? '<ul class="lines">' + R.slice(0, 4).map(function (r) { return wait(r.kind === 'cancel' ? 'Wants to cancel' : r.kind === 'move' ? 'Wants to move a lesson' : 'Wants one more lesson', r.student, when(r.kind === 'cancel' ? r.was : r.starts), tabTo('requests')); }).join('') +
          J.slice(0, 4).map(function (a) { return wait('Wants to join One Path Away', a.who, a.by, desk2('')); }).join('') + Q.slice(0, 6).map(function (q) { return wait('Support question', q.name, q.msgs[q.msgs.length - 1].text, desk2('#questions=' + encodeURIComponent(q.id))); }).join('') + '</ul>'
          : biz ? '<div class="card"><h3>All clear</h3><p class="dim" style="margin-top:6px">Lesson requests and support questions show here.</p></div>' : '') + (biz ? '' : '<p class="dim" style="margin-top:12px">Support questions couldn\'t load here just now. <a class="in" href="' + LINKS.business + '#questions">Open them</a></p>') +
        '<h2 class="head">Business</h2>' + (biz ? '<div class="nums">' + [[M ? whole(+M.total) : whole(0), 'received in ' + (mon || 'this month')], [whole(owed / 100), 'left to pay, ' + count + (count === 1 ? ' invoice' : ' invoices')], [plans, 'app plans']].map(function (x) { return '<a href="' + LINKS.business + '#money"><strong>' + x[0] + '</strong><span>' + x[1] + '</span></a>'; }).join('') + '</div>' : '') +
        '<ul class="lines">' + line('ask', 'Support questions', 'Read and answer what people ask', desk2('#questions'), Q.length) + line('money', 'Money', 'Payments, invoices and app plans', desk2('#money')) + line('people', 'Families', 'Students, invoices and practice for each', desk2('#people')) + '</ul></div><div>' +
        '<h2 class="head">Teacher tools</h2><ul class="lines">' + line('people', 'Students', 'Scores, stars and practice lists', app('#teacher')) + (D.codes ? '<li>' + tabTo('codes').replace('>', ' class="ln">') + QR + '<span class="t"><b>QR codes</b><small>Every student\'s code, to show, print or save</small></span>' + ico('go') + '</button></li>' : '') + line('talk', 'Messages', 'Write to a student', app('#messages')) + (mailer ? line('bell', 'Automatic lesson emails', mailer.on ? 'On. Before each lesson, by themselves' : 'Off. Nothing goes out', tabTo('emails')) : '') + line('cal', 'Lesson requests', 'Move, cancel or add a lesson', tabTo('requests'), R.length) +
          line('check', 'Applications and weekly times', 'Discovery Calls and bookings to approve', '<a href="' + LINKS.requests + '">') + line('play', 'Video lessons', 'Every lesson your students can watch', tabTo('learn')) + line('link', 'Links to send', 'The portal, booking pages and trial lesson', tabTo('links')) + '</ul>' +
        '<h2 class="head">Settings</h2><ul class="lines">' + line('room', 'Live sessions', 'Choose who can join the Session Room', app('#lesson')) + line('eye', 'Who sees what', 'The emails that open each family\'s page', tabTo('people')) + line('out', 'Log out', 'On this device', '<button type="button" data-do="logOut">') + '</ul></div></div>';
    },
    requests: function () {
      var R = desk.requests, W = R.filter(function (r) { return r.status === 'waiting'; }), O = R.filter(function (r) { return r.status !== 'waiting'; });
      var what = function (r) { return r.kind === 'cancel' ? 'Cancel ' + when(r.was) : r.kind === 'move' ? 'Move to ' + when(r.starts) : 'One more lesson, ' + when(r.starts); };
      return '<h2 class="head" style="margin-top:18px">' + (W.length ? W.length + ' waiting for you' : 'Nothing waiting for you') + '</h2>' + (W.length ? '' : '<p class="dim" style="margin-top:8px">When a student asks to move, cancel or add a lesson, it shows here.</p>') + W.map(function (r) {
        return '<article class="card"><h3>' + esc(r.student) + '</h3><p class="when">' + esc(what(r)) + '</p><p>' + (r.kind === 'move' ? 'From ' + esc(when(r.was)) + ', ' : '') + r.minutes + ' minutes</p>' + (r.note ? '<p class="dim" style="margin-top:8px">"' + esc(r.note) + '"</p>' : '') + (r.short_notice ? '<span class="tag warn">Less than ' + hrs() + ' hours\' notice</span>' : '') + '<p class="dim" style="margin-top:10px">' + (r.asked_by === 'QR code' ? "Asked with the student's QR code" : 'Asked by ' + esc(r.asked_by)) + '</p><div class="row"><button class="soft" data-do="yes" data-id="' + esc(r.id) + '" style="color:#1c1530;background:linear-gradient(#ffdc7c,#f0b645)">Approve</button><button class="soft" data-do="no" data-id="' + esc(r.id) + '">Decline</button></div></article>';
      }).join('') + (O.length ? '<h2 class="head">Answered</h2><ul class="list">' + O.slice(0, 20).map(function (r) { return '<li><div class="a"><b>' + esc(r.student) + '</b><span>' + esc(what(r)) + '</span></div><div class="b"><span' + (r.status === 'declined' ? ' class="due"' : '') + '>' + (r.status === 'approved' ? 'Approved' : 'Declined') + '</span></div></li>'; }).join('') + '</ul><p class="dim" style="margin-top:12px">Your Google Calendar doesn\'t change by itself yet. Move or remove the lesson there after you approve.</p>' : '') + '<p class="dim" style="margin-top:20px">Times are Eastern Time.</p>';
    },
    links: function () {
      var row = function (n, s, u) { return '<li><div class="a"><b>' + n + '</b><span>' + s + '</span></div>' + (u ? '<button class="soft" data-do="copy" data-id="' + esc(u) + '">Copy</button>' : '<span class="dim">From January 1</span>') + '</li>'; };
      return '<h2 class="head" style="margin-top:18px">For current students</h2><ul class="list">' + row('Student portal', 'The one link to send them', LINKS.portal) + [30, 45, 60].map(function (m) { return row(m + ' minutes, weekly', 'You approve each booking', 'https://app.durhammusicacademy.com/' + LINKS.weekly[m]); }).join('') + '</ul><h2 class="head">For new students</h2><ul class="list">' + row('Discovery Call', 'They apply, and you approve each one', LINKS.discovery) + row('Trial lesson', '30 minutes, one time', LINKS.trial) + '</ul>' + '<h2 class="head">Waiting on you</h2><div class="row"><a class="soft" href="' + LINKS.requests + '">Applications and weekly times</a></div>' + (demo ? '<p class="dim" style="margin-top:14px">The two new student links are your real booking pages. The student portal link works once the portal is live.</p>' : '');
    },
    people: function () {
      return '<h2 class="head" style="margin-top:18px">Who sees what</h2><p class="dim" style="margin-top:8px">Each email opens only what is listed under it. A student\'s QR code opens that one student\'s lessons and videos, never payments or invoices.</p><ul class="list">' + desk.people.map(function (p) { return '<li><div class="a"><b>' + esc(p.email) + '</b><span>Lessons: ' + (p.students.map(esc).join(', ') || 'none') + '</span><span>Invoices and payments: ' + (p.payers.map(esc).join(', ') || 'hidden') + '</span></div></li>'; }).join('') + '</ul>';
    },
    // the automatic lesson emails (Bryant, Dec 25: "24 hours before their lesson ... 8 hours ... an hour ... and then 15 minutes before"). The line to this page shows only once the server has them.
    emails: function () {
      if (!mailer) return '<div class="card"><h3>These couldn\'t load just now</h3><p class="dim" style="margin-top:8px">Go back and open the page again.</p></div>';
      var M = mailer, chip = function (k, v, t, on) { return '<button type="button" data-do="' + k + '" data-id="' + v + '" aria-pressed="' + !!on + '">' + t + '</button>'; }, set = function (h, c) { return '<div class="chips" role="group" aria-label="' + h + '">' + c + '</div>'; };
      var by = {}; M.who.forEach(function (w) { (by[w.email] = by[w.email] || { email: w.email, greet: w.greet, kids: [] }).kids.push(w); }); var all1 = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.kids[0].name < b.kids[0].name ? -1 : 1; });
      return '<h2 class="head" style="margin-top:18px">Automatic lesson emails</h2><div class="card sw' + (M.on ? ' on' : '') + '"><h3>' + (M.on ? 'They\'re on' : 'They\'re off') + '</h3><p class="dim" style="margin-top:6px">' + (M.on ? 'Families get an email before each one-to-one lesson.' : 'Nothing goes to any family until you turn them on.') + '</p><button type="button" class="' + (M.on ? 'soft' : 'go') + '" data-do="mailOn" style="margin-top:16px">' + (M.on ? 'Turn them off' : 'Turn them on') + '</button></div>' +
        '<h2 class="head">When they go out</h2><p class="dim" style="margin-top:8px">Tap one to leave it out.</p>' + set('When they go out', KINDS.map(function (k) { return chip('mailKind', k[0], k[1] + ' before', M.kinds.indexOf(k[0]) >= 0); }).join('')) + '<p class="dim" style="margin-top:12px">Nothing goes out from 10 PM to 7 AM, so a morning lesson\'s 8 hour email comes at 7. Nothing goes out on Saturday. A Sunday lesson\'s 24 hour email goes out on Friday at 10 AM.</p>' +
        '<h2 class="head">What the join button opens</h2>' + set('What the join button opens', chip('mailMeet', 'zoom', 'Your Zoom room', M.meet === 'zoom') + chip('mailMeet', 'room', 'Your own Session Room', M.meet === 'room')) + (M.meet === 'zoom' && !M.zoom ? '<p class="dim" style="margin-top:12px">Your Zoom link isn\'t saved here yet, so the emails would have no join button.</p>' : '') +
        '<h2 class="head">What they say</h2>' + set('Which email to read', [KINDS[0], ['sunday', '24 hours, Sunday lesson']].concat(KINDS.slice(1)).map(function (k) { return chip('mailShow', k[0], k[1], k[0] === mailShow); }).join('')) + '<div class="letter"><p id="mailSubj"></p><div id="mailBody"></div></div>' +
        '<h2 class="head">Who gets them</h2><p class="dim" style="margin-top:8px">Type the first name each email should greet. Tap a student to stop or start their emails.</p><ul class="list to">' + all1.map(function (p, i) { return '<li><div class="a"><b>' + esc(p.email) + '</b><label class="field">Hi<input data-greet="' + esc(p.email) + '" aria-label="First name for ' + esc(p.email) + '" maxlength="40" autocomplete="off" value="' + esc(p.greet || '') + '" placeholder="' + esc(p.kids.map(function (k) { return first(k.name); }).join(' and ')) + '\'s family"></label>' +
          '<div class="chips small" role="group" aria-label="Whose lessons">' + p.kids.map(function (k) { return '<button type="button" data-do="mailWho" data-id="' + esc(p.email) + '" data-s="' + esc(k.student) + '" aria-pressed="' + k.on + '">' + esc(k.name) + (k.on ? '' : ', off') + '</button>'; }).join('') + '</div></div></li>'; }).join('') + '</ul>' +
        '<h2 class="head">Sent lately</h2>' + (M.sent.length ? '<ul class="list">' + M.sent.map(function (x) { return '<li><div class="a"><b>' + esc(x.student) + ', ' + esc(fmt(x.starts, { weekday: 'short', month: 'short', day: 'numeric' })) + ' at ' + esc(time(x.starts)) + '</b><span>' + esc(x.email) + '</span></div><div class="b">' + KINDS.filter(function (k) { return k[0] === x.kind; })[0][1] + '</div></li>'; }).join('') + '</ul>' : '<p class="dim" style="margin-top:10px">None yet.</p>') +
        '<p class="dim" style="margin-top:20px">Your Google Calendar is checked right before each email. A lesson you moved or took off gets none. A lesson you add today gets its emails from tomorrow, once your calendar is copied here in the morning.</p>';
    }
  };
  var KINDS = [['day', '24 hours'], ['eight', '8 hours'], ['hour', '1 hour'], ['soon', '15 minutes']], mailShow = 'day';
  function mailLetter() { // the very words the server sends, with a made-up student
    var box = $('#mailBody'); if (!box) return;
    if (!window.lessonEmail) { if (!$('#mailWords')) { var s = document.createElement('script'); s.id = 'mailWords'; s.src = 'lesson-emails.js'; s.onload = mailLetter; s.onerror = function () { s.remove(); $('#mailBody').textContent = "The words couldn't load just now."; }; document.head.appendChild(s); } return; }
    var sun = mailShow === 'sunday', d = plus(dkey(now()), 1); var wd = function () { return new Date(d + 'T12:00:00Z').getUTCDay(); }; while (sun ? wd() : wd() % 6 === 0) d = plus(d, 1); // a weekday, or the Sunday words
    var at = new Date(d + 'T21:00:00Z').getTime(), m = window.lessonEmail(sun ? 'day' : mailShow, { greet: 'Dana', lessons: [{ name: 'Maya Rivers', starts: at, ends: at + 18e5 }], join: '#' });
    $('#mailSubj').innerHTML = '<b>Subject</b> ' + esc(m.subject); (box.shadowRoot || box.attachShadow({ mode: 'open' })).innerHTML = '<style>a{pointer-events:none}</style>' + m.html;
  }
  function mailSay(name, args, change) { // saves one choice, then shows it; a choice that wasn't saved goes back
    return call(name, args).then(function () { change(); if (tab === 'emails') { var y = scrollY, f = document.activeElement, k = f && f.dataset && f.dataset.do ? '[data-do="' + f.dataset.do + '"]' + (f.dataset.id ? '[data-id="' + f.dataset.id + '"]' : '') + (f.dataset.s ? '[data-s="' + f.dataset.s + '"]' : '') : ''; draw(); scrollTo(0, y); if (k && $(k)) $(k).focus({ preventScroll: true }); } }, function (e) { alertBar(why(e)); });
  }

  // ---------- asking ----------
  var close = function () { if (sheet.open) sheet.close(); };
  sheet.addEventListener('close', function () { camOff(); if ($('iframe, video', sheet)) sheet.innerHTML = ''; }); // a closed video stops playing, and the camera goes off
  sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
  function show(html) { sheet.innerHTML = '<div class="sheet"><button class="x" aria-label="Close">&times;</button>' + html + '</div>'; $('.x', sheet).addEventListener('click', close); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
  function times(title, minutes, next) {
    show('<h2 id="sheetT">' + title + '</h2><p class="dim" style="margin-top:14px">Looking for open times...</p>');
    call('portal_open_times', { p_minutes: minutes }).then(function (list) {
      if (!sheet.open) return;
      if (!list.length) return show('<h2 id="sheetT">' + title + '</h2><p style="margin-top:14px">Every time in the next four weeks is taken. Look again in a few days.</p>');
      var by = [], last = ''; list.forEach(function (t) { var k = day(t); if (k !== last) by.push([k, []]); last = k; by[by.length - 1][1].push(t); });
      var cur = 0;
      show('<h2 id="sheetT">' + title + '</h2><p class="dim" style="margin-top:8px">' + minutes + ' minutes. Times are in your time zone, ' + esc(zoneName()) + '.</p><div class="days" role="group" aria-label="Day">' + by.map(function (d, i) { var t = d[1][0]; return '<button type="button" data-d="' + i + '" aria-label="' + esc(d[0]) + '">' + fmt(t, { weekday: 'short' }) + '<b>' + fmt(t, { day: 'numeric' }) + '</b>' + fmt(t, { month: 'short' }) + '</button>'; }).join('') + '</div><h3 id="dayT" style="margin-top:12px"></h3><div class="times"></div>');
      var paint = function () { all('.days button', sheet).forEach(function (b, i) { b.setAttribute('aria-pressed', i === cur); }); $('#dayT').textContent = by[cur][0]; $('.times', sheet).innerHTML = by[cur][1].map(function (t) { return '<button type="button" data-t="' + esc(t) + '">' + esc(time(t)) + '</button>'; }).join(''); all('[data-t]', sheet).forEach(function (b) { b.addEventListener('click', function () { next(b.dataset.t); }); }); };
      all('.days button', sheet).forEach(function (b) { b.addEventListener('click', function () { cur = +b.dataset.d; paint(); }); }); paint();
    }, function (e) { show('<h2 id="sheetT">' + title + '</h2><p style="margin-top:14px">' + esc(why(e)) + '</p>'); });
  }
  function confirm(o) {
    show('<h2 id="sheetT">' + o.title + '</h2><div class="swap">' + o.rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' + (o.late ? '<div class="notice">' + CLOCK + '<p>This lesson starts in less than ' + hrs() + ' hours. Cancellations are asked for at least ' + hrs() + ' hours ahead, so please ask sooner next time if you can. You can still send this one.</p></div>' : '') +
      (view ? '<div class="notice"><p>This is as far as you can go here. Only ' + esc(first(view.name)) + ' can send it, so nothing was asked.</p></div>' : '<label class="field">Anything to add? (you can leave this empty)<textarea id="note" maxlength="300"></textarea></label><button class="go" id="ask">' + o.send + '</button><p class="say" id="askSay" role="status"></p><p class="dim">' + o.after + '</p>') + (o.back ? '<div class="row"><button class="plain" id="back">' + o.back[0] + '</button></div>' : ''));
    if (o.back) $('#back').addEventListener('click', o.back[1]);
    if (view) return;
    $('#ask').addEventListener('click', function () {
      var b = $('#ask'); b.disabled = true;
      call('portal_ask', Object.assign({ p_note: $('#note').value.trim() || null }, o.args)).then(function () { return open(); }).then(function () {
        show('<h2 id="sheetT">Your request is in</h2><p style="margin-top:12px">' + o.after + ' The answer shows here in your portal.</p><button class="go" id="ok">Done</button>'); $('#ok').addEventListener('click', close);
      }, function (e) { b.disabled = false; $('#askSay').textContent = why(e); });
    });
  }
  var lesson = function (id) { return D.lessons.filter(function (l) { return l.id === id; })[0]; };
  var late = function (l) { return new Date(l.starts) - now() < hrs() * 36e5; };
  var whose = function (id) { return D.students.length > 1 ? esc(first(student(id).name)) + "'s lesson" : 'your lesson'; };
  function decide(id, b, yes) { b.disabled = true; call('portal_decide', { p_id: id, p_yes: yes }).then(open, function (e) { b.disabled = false; alertBar(why(e)); }); }
  function alertBar(t) { show('<h2 id="sheetT">One moment</h2><p style="margin-top:12px">' + esc(t) + '</p>'); }
  // ---------- a quick reminder (Bryant, Dec 25: "one button to send like a quick email to a student to remind them of what they're going to practice, or their lesson ... or even a text message, and I can just send it out from my device") ----------
  // It only writes the message. His own mail or messages app opens with it, and he presses send there. Nothing is sent from here.
  var KEEP = 'dmaRemind', kept2 = function () { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (e) { return {}; } }; // the name he greets and the email he picked, on this device only
  var low = function (x) { return String(x || '').toLowerCase().replace(/[^a-z]/g, ''); };
  // who an email belongs to, only when the email itself says so: the one who pays is not always the one who reads
  function owner(email, payers, name) {
    if (payers.indexOf(name) >= 0) return first(name);
    var at = low(email.split('@')[0]), hit = payers.map(function (p) { return p.replace(/^(dr|mr|mrs|ms)\.? /i, '').split(' '); }).filter(function (w) { var f = low(w[0]), l = low(w[w.length - 1]), rest = at.replace(l, ''); return f.length > 2 && at.indexOf(f) >= 0 || l.length > 2 && at.indexOf(l) >= 0 && rest.length < 4 && rest[0] === f[0]; })[0];
    return hit ? hit[0] : low(first(name)).length > 2 && at.indexOf(low(first(name))) >= 0 ? first(name) : '';
  }
  function mails(name) {
    var seen = {}; return desk.people.filter(function (p) { return p.students.indexOf(name) >= 0; }).map(function (p) { return { mail: p.email, who: owner(p.email, p.payers, name), pays: p.payers.length }; })
      .sort(function (a, b) { return !a.pays - !b.pays || !a.who - !b.who; }).filter(function (m) { var k = m.mail.toLowerCase(); if (/@gmail\.com$/.test(k)) k = k.split('@')[0].replace(/\./g, '') + '@gmail.com'; return seen[k] ? false : seen[k] = true; }); // Gmail ignores the dots
  }
  var nextFor = function (id) { return ((week || {}).lessons || []).filter(function (l) { return l.student === id && new Date(l.starts) > now(); })[0]; };
  var soonText = function (l) { return dkey(l.starts) === dkey(now()) ? 'Today at ' + time(l.starts) : fmt(l.starts, { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + time(l.starts); };
  function remindWho() {
    if (!roster) return alertBar("Your students couldn't load just now. Close this and open the page again.");
    var L = roster.students.map(function (s) { return { s: s, l: nextFor(s.id) }; }).sort(function (a, b) { return (a.l ? new Date(a.l.starts) : 9e15) - (b.l ? new Date(b.l.starts) : 9e15); });
    show('<h2 id="sheetT">Send a reminder</h2><label class="field">Who is it about?<input id="rmFind" type="search" placeholder="Find a student" autocomplete="off" autocapitalize="none" spellcheck="false"></label><ul class="picks">' + L.map(function (x) { return '<li><button type="button" data-s="' + esc(x.s.id) + '" data-name="' + esc(x.s.name) + '"><b>' + esc(x.s.name) + '</b><small>' + (x.l ? esc(soonText(x.l)) : 'No lesson coming up') + '</small></button></li>'; }).join('') + '</ul><p class="dim" id="rmNone" hidden>No student by that name.</p>');
    $('#rmFind').addEventListener('input', function () { var q = this.value.trim().toLowerCase(), n = 0; all('.picks li', sheet).forEach(function (l) { var hit = $('button', l).dataset.name.toLowerCase().indexOf(q) >= 0; l.hidden = !hit; if (hit) n++; }); $('#rmNone').hidden = n > 0; });
    all('[data-s]', sheet).forEach(function (b) { b.addEventListener('click', function () { remind(roster.students.filter(function (s) { return s.id === b.dataset.s; })[0]); }); });
  }
  function remind(s) {
    var M = mails(s.name), was = kept2()[s.id] || {}, l = nextFor(s.id), gap = l ? (new Date(l.starts) - now()) / 6e4 : 1e9, near = gap <= 100, list = null;
    var kind = 'lesson', say = near ? gap > 45 ? '1 hour' : gap > 20 ? '30 minutes' : '10 minutes' : '', to = M.filter(function (m) { return (was.to || []).indexOf(m.mail) >= 0; }).map(function (m) { return m.mail; }); if (!to.length && M.length) to = [M[0].mail];
    var phone = matchMedia('(hover:none) and (pointer:coarse)').matches;
    var chip = function (k, v, t) { return '<button type="button" data-' + k + '="' + esc(v) + '">' + t + '</button>'; };
    show('<button type="button" class="plain back" id="rmBack">&lsaquo; Students</button><h2 id="sheetT">Remind ' + esc(first(s.name)) + '</h2><p class="dim" style="margin-top:6px">' + (l ? 'Next lesson: ' + esc(soonText(l)) : 'No lesson coming up on your calendar') + '</p>' +
      '<div class="chips" role="group" aria-label="What about">' + chip('kind', 'lesson', 'Their lesson') + chip('kind', 'practice', 'Their practice') + '</div>' +
      '<div class="chips small" id="rmWhen" role="group" aria-label="When is it">' + ['1 hour', '30 minutes', '10 minutes'].map(function (t) { return chip('say', t, 'In ' + t); }).join('') + (l ? chip('say', '', 'Day and time') : '') + '</div>' +
      '<div class="chips small" id="rmAdd" role="group" aria-label="Add to the list" hidden>' + ['Warm-up', 'Scales', 'Chords', 'Songs'].map(function (t) { return chip('add', t, '+ ' + t); }).join('') + '</div>' +
      '<label class="field">Who are you writing to?<input id="rmName" maxlength="40" autocomplete="off" placeholder="Their first name"></label><label class="field">Your message<textarea id="rmText" rows="7" maxlength="1500"></textarea></label><p class="say" id="rmSay" role="status"></p>' +
      (M.length > 1 ? '<div class="chips small" role="group" aria-label="Email it to">' + M.map(function (m) { return chip('to', m.mail, esc(m.mail)); }).join('') + '</div>' : M.length ? '<p class="dim">Email goes to ' + esc(M[0].mail) + '</p>' : '<p class="dim">There\'s no email for ' + esc(first(s.name)) + ' here, so you pick who gets it.</p>') +
      '<div class="two"><button type="button" class="go" id="rmMail">Email</button><button type="button" class="go" id="rmSms">Text</button></div><p class="dim">' + (phone ? 'Your own mail or messages app opens' : 'Gmail or Messages opens') + ' with this written. Nothing goes out until you press send there. For a text, pick the person there.</p>');
    var N = $('#rmName'), T = $('#rmText'), hi = function () { return 'Hi ' + (N.value.trim() || '...') + ','; };
    var own = function () { return low(N.value) === low(first(s.name)); }, her = function () { return own() ? 'Your' : first(s.name) + "'s"; };
    var guess = function () { var m = M.filter(function (x) { return x.mail === to[0]; })[0]; return m ? m.who : ''; };
    var write = function () {
      var clockT = l && near ? ', at ' + time(l.starts) + ' Eastern Time' : '', items = list && list.items && list.items.length ? list.items.map(function (i) { return '\u2022 ' + i.text; }).join('\n') : '';
      T.value = hi() + '\n\n' + (kind === 'lesson' ? her() + ' lesson is ' + (say ? 'in ' + say + clockT : l ? 'on ' + day(l.starts) + ' at ' + time(l.starts) + ' Eastern Time' : 'coming up') + '.\n\nHave the piano and music ready. See you there!'
        : "Here's what " + (own() ? 'to practice' : first(s.name) + ' is practicing') + ' before the next lesson:\n\n' + (items || '') + (items ? '\n\n' + (list.note ? list.note + '\n\n' : '') + 'A little every day adds up fast. Have fun with it!' : ''));
    };
    var paint = function () {
      [['kind', kind], ['say', say]].forEach(function (x) { all('[data-' + x[0] + ']', sheet).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset[x[0]] === x[1]); }); }); all('[data-to]', sheet).forEach(function (b) { b.setAttribute('aria-pressed', to.indexOf(b.dataset.to) >= 0); });
      $('#rmWhen').hidden = kind !== 'lesson'; $('#rmAdd').hidden = kind !== 'practice';
      $('#rmSay').textContent = kind === 'lesson' && say && !near ? 'Your calendar has no lesson for ' + first(s.name) + ' that soon.' : '';
    };
    var END = '\n\nA little every day adds up fast. Have fun with it!';
    N.value = was.name || guess(); if (!l) say = '1 hour'; write(); paint();
    $('#rmBack').addEventListener('click', remindWho);
    N.addEventListener('input', function () { N.removeAttribute('aria-invalid'); T.value = T.value.replace(/^Hi [^\n]*/, hi()); });
    all('[data-kind]', sheet).forEach(function (b) { b.addEventListener('click', function () {
      kind = b.dataset.kind; write(); paint();
      if (kind === 'practice' && s.app && !list) call('opa_teach_one', { p_profile: s.app }).then(function (d) { list = d && d.list || {}; if (kind === 'practice' && T.isConnected && list.items && list.items.length && !/\u2022/.test(T.value)) write(); }, function () {});
    }); });
    all('[data-say]', sheet).forEach(function (b) { b.addEventListener('click', function () { say = b.dataset.say; write(); paint(); }); });
    all('[data-add]', sheet).forEach(function (b) { b.addEventListener('click', function () { var t = T.value.replace(END, '').replace(/\s+$/, ''); T.value = t + (/\u2022[^\n]*$/.test(t) ? '\n' : '\n\n') + '\u2022 ' + b.dataset.add + END; }); });
    all('[data-to]', sheet).forEach(function (b) { b.addEventListener('click', function () { var i = to.indexOf(b.dataset.to), g = guess(); if (i < 0) to.push(b.dataset.to); else if (to.length > 1) to.splice(i, 1); else return; if (N.value === g && guess() !== g) { N.value = guess(); T.value = T.value.replace(/^Hi [^\n]*/, hi()); } paint(); }); });
    var ready = function () { if (!N.value.trim()) { N.setAttribute('aria-invalid', 'true'); $('#rmSay').textContent = 'Add their first name, so it greets them.'; N.focus(); return false; } var k = kept2(); k[s.id] = { name: N.value.trim(), to: to }; try { localStorage.setItem(KEEP, JSON.stringify(k)); } catch (e) {} return true; };
    var openIt = function (u, tab2) { if (demo && demo.opened) demo.opened(u); if (tab2) window.open(u, '_blank', 'noopener'); else { var a = document.createElement('a'); a.href = u; a.target = '_top'; document.body.appendChild(a); a.click(); a.remove(); } };
    $('#rmMail').addEventListener('click', function () {
      if (!ready()) return; var E = encodeURIComponent, sub = kind === 'lesson' ? her() + ' lesson ' + (say ? 'is in ' + say : l ? 'on ' + day(l.starts) : 'is coming up') : her() + ' practice', body = T.value.trim();
      if (phone) openIt('mailto:' + to.map(E).join(',') + '?subject=' + E(sub) + '&body=' + E((body + '\n\nSincerely,\n\nBryant Sylvester\nDurham Music Academy').replace(/\n/g, '\r\n')));
      else openIt('https://mail.google.com/mail/?authuser=' + E(D.email) + '&view=cm&fs=1&to=' + E(to.join(',')) + '&su=' + E(sub) + '&body=' + E(body), true); // his designed signature is Gmail's own, so none is typed here
    });
    $('#rmSms').addEventListener('click', function () { if (ready()) openIt('sms:?&body=' + encodeURIComponent(T.value.trim())); });
  }
  var DO = {
    childApp: function (id, b) { b.disabled = true; call('portal_app_open', { p_student: id }).then(function (r) { if (!demo) { var old = kept(); if (old) pub.rpc('opa_code_close', { p_session: old.s }).then(function () {}, function () {}); keep.set('opaCode', JSON.stringify({ s: r.session, id: r.id, u: r.username })); keep.set('portalApp', '1'); keep.set('portalWay', 'email'); } location.href = LINKS.app; }, function (e) { b.disabled = false; alertBar(why(e)); }); },
    pickStudent: function () { scrollTo(0, 0); setTimeout(function () { var b = $('#meBtn'); if ($('#meBox').hidden) b.click(); $('[data-menu="list"]').click(); }, 0); }, logOut: function () { leave(); },
    day: function (k) { wk = k; draw(); var b = $('.wk [aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); },
    seeStudent: function (id) { var s = roster && roster.students.filter(function (x) { return x.id === id; })[0]; if (s) look({ id: s.id, app: s.app, name: s.name }); },
    remind: function () { remindWho(); },
    mailOn: function (id, b) {
      var go = function (on) { return mailSay('portal_remind_set', { p_on: on }, function () { mailer.on = on; }); }; if (mailer.on) { b.disabled = true; return go(false); }
      var n = mailer.who.filter(function (w) { return w.on; }).map(function (w) { return w.email; }).filter(function (e, i, a) { return a.indexOf(e) === i; }).length;
      show('<h2 id="sheetT">Turn the emails on?</h2><p style="margin-top:12px">' + n + (n === 1 ? ' email address' : ' email addresses') + ' will start to get them before each lesson: ' + (KINDS.filter(function (k) { return mailer.kinds.indexOf(k[0]) >= 0; }).map(function (k) { return k[1]; }).join(', ') || 'no times picked yet') + '.</p><p class="dim" style="margin-top:10px">You can turn them off here any time.</p><div class="two" style="margin-top:18px"><button type="button" class="go" id="mailYes">Turn them on</button><button type="button" class="soft" id="mailNo">Not yet</button></div>');
      $('#mailNo').addEventListener('click', close); $('#mailYes').addEventListener('click', function () { this.disabled = true; close(); go(true); });
    },
    mailKind: function (k) { var L = KINDS.map(function (x) { return x[0]; }).filter(function (x) { return (mailer.kinds.indexOf(x) >= 0) !== (x === k); }); mailSay('portal_remind_set', { p_kinds: L }, function () { mailer.kinds = L; }); },
    mailMeet: function (m) { mailSay('portal_remind_set', { p_meet: m }, function () { mailer.meet = m; }); },
    mailShow: function (k) { mailShow = k; all('[data-do="mailShow"]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === k); }); mailLetter(); },
    mailWho: function (e, b) { var w = mailer.who.filter(function (x) { return x.email === e && x.student === b.dataset.s; })[0]; mailSay('portal_remind_person', { p_email: e, p_student: w.student, p_on: !w.on }, function () { w.on = !w.on; }); },
    only: function () { alertBar(SAY.viewing); }, showCode: function (id) { showCode(id); },
    set: function (i) { openSet = +i === openSet ? -1 : +i; draw(); var b = $('#set-' + i); b.focus({ preventScroll: true }); if (openSet >= 0) { var y = b.getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollBy(0, y - 80); } },
    watch: function (id) {
      var p = id.split('.'), s = sets[+p[0]], k = +p[1], v = s.videos[k], ok = /^\w{6,20}$/.test(v.file || '');
      show('<h2 id="sheetT" class="vt">' + esc(v.title) + '</h2><p class="dim" style="margin-top:6px">' + esc(s.title) + ', lesson ' + (k + 1) + ' of ' + s.videos.length + '</p>' +
        (ok ? '<div class="video"><iframe src="https://app.membership.io/file/' + v.file + '/embed" title="' + esc(v.title) + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe></div>' : '<div class="video"><p>' + (demo ? 'Anyone can open this preview, so this lesson stays closed here. Students see it once they sign in. To watch one play now, open First Steps, then Engine Engine Number 9.' : 'This lesson isn\'t ready yet.') + '</p></div>') +
        '<div class="row">' + (k ? '<button class="soft" data-w="' + p[0] + '.' + (k - 1) + '">Lesson before</button>' : '') + (k < s.videos.length - 1 ? '<button class="soft" data-w="' + p[0] + '.' + (k + 1) + '">Next lesson</button>' : '') + '</div>');
      all('[data-w]', sheet).forEach(function (b) { b.addEventListener('click', function () { DO.watch(b.dataset.w); }); });
    },
    move: function (id) {
      var l = lesson(id), again = function () { times('Find a new time for ' + whose(l.student), mins(l), function (t) {
        confirm({ title: 'Move ' + whose(l.student), rows: [['From', when(l.starts)], ['To', when(t)]], send: 'Ask for this time', after: 'Bryant confirms each change. Until then, your lesson stays where it is.', args: { p_kind: 'move', p_student: l.student, p_lesson: l.id, p_starts: t }, back: ['Pick a different time', again] });
      }); }; again();
    },
    cancel: function (id) { var l = lesson(id); confirm({ title: 'Cancel ' + whose(l.student), rows: [['Lesson', when(l.starts)]], late: late(l), send: 'Ask to cancel', after: 'Bryant confirms each cancellation.', args: { p_kind: 'cancel', p_student: l.student, p_lesson: l.id }, back: ['Find a new time instead', function () { DO.move(id); }] }); },
    more: function () {
      var s = student(book.student), m = book.minutes, again = function () { times('Open times' + (D.students.length > 1 ? ' for ' + esc(first(s.name)) : ''), m, function (t) {
        confirm({ title: 'One more lesson', rows: (D.students.length > 1 ? [['For', s.name]] : []).concat([['When', when(t)], ['How long', m + ' minutes']]), send: 'Ask for this time', after: 'Bryant confirms each lesson.', args: { p_kind: 'new', p_student: s.id, p_starts: t, p_minutes: m }, back: ['Pick a different time', again] });
      }); }; again();
    },
    take: function (id, b) { b.disabled = true; call('portal_withdraw', { p_id: id }).then(open, function (e) { b.disabled = false; alertBar(why(e)); }); },
    yes: function (id, b) { decide(id, b, true); }, no: function (id, b) { decide(id, b, false); },
    copy: function (u, b) { var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1800); }, hand = function () { show('<h2 id="sheetT">Copy this link</h2><p style="margin-top:12px;overflow-wrap:anywhere;user-select:all">' + esc(u) + '</p>'); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, hand); else hand(); }
  };

  // Which sign-in to open: the one the address asks for, else the one used here last, else the student's code when there is one (it shows the least).
  function start() {
    if (demo) { var m = demo.me(), c = byCode(); return m && (!way || (way === 'scan' ? c : way === 'teacher' ? m === 'bryant@example.com' : !c)) ? open() : gate(); }
    var k = kept();
    if (k && (way === 'scan' || !way && keep.get('portalWay') !== 'email')) { code = k; return open(); }
    if (way === 'scan') return gate();
    code = null; sb.auth.getSession().then(function (r) { if (r.data && r.data.session) open(); else gate(); }, function () { gate(); });
  }
  // /teacher is the same page, opened on his side (Bryant, Dec 25: the address "should say ... slash teacher"). His website shows it inside its own /teacher page, so there every link opens in the whole window
  if (/^\/teacher\/?$/.test(location.pathname)) { way = 'teacher'; if (demo && !demo.me()) demo.setMe('bryant@example.com'); }
  if (window.top !== window) document.head.appendChild(Object.assign(document.createElement('base'), { target: '_top' }));
  // The Session Room's own page sends him here when it doesn't know him yet (#room), and he goes straight back in
  if (location.hash === '#room') { toRoom = !!window.OPA_ROOM_IN; way = 'teacher'; history.replaceState(null, '', location.pathname + location.search); }
  function fromAddress() { var m = /^#(scan|email|teacher)$/.exec(location.hash); if (m) { way = m[1]; history.replaceState(null, '', location.pathname + location.search); } return !!m; }
  addEventListener('hashchange', function () { if (fromAddress()) start(); });
  fromAddress(); try { sessionStorage.removeItem('opaMe'); } catch (e) {} // back from being a student in One Path Away
  if (!demo && !sb) app.innerHTML = '<p class="lead">The portal could not load. Check your internet connection, then reload this page.</p>'; else start();
})();
