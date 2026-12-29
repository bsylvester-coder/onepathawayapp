/* The real side of support.html and business.html: it asks the "help" function, which decides who may see what. A preview never uses it (support-demo.js answers there).
   The sign-in is the same emailed code as the app and the student portal, and a sign-in on one of them counts on all of them. */
window.HELP_LIVE = window.HELP_DEMO ? null : (function () {
  var DB = { url: 'https://uatwdodpvxfxutzzkkfz.supabase.co', key: 'sb_publishable_C4Tdvf2VBGBrRZ43LLHiIw_ZhtEJUzI' }; // the publishable key is meant to be public, as in index.html
  var sb = window.supabase ? window.supabase.createClient(DB.url, DB.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null, email = '';
  if (window.OPA_ROOM_IN) window.OPA_ROOM_IN.sb = sb;
  var fail = function (m) { throw new Error(m); };
  var session = function () { return sb ? sb.auth.getSession().then(function (r) { var s = r.data && r.data.session; email = s && s.user && s.user.email || ''; return s; }, function () { email = ''; return null; }) : Promise.resolve(null); };
  var ask = function (name, a) {
    if (!sb) return Promise.reject(new Error('failed'));
    return session().then(function (s) { return fetch(DB.url + '/functions/v1/help', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: DB.key, 'x-signed-in': s ? s.access_token : '' }, body: JSON.stringify(Object.assign({}, a, { do: name })) }); })
      .then(function (r) { return r.json(); }).then(function (r) { return r.error || r.data === undefined ? fail(r.error || 'failed') : r.data; });
  };
  var direct = function (f, a) { return sb.rpc(f, a).then(function (r) { return r.error ? fail(r.error.message) : r.data; }); };
  return {
    now: function () { return Date.now(); }, me: function () { return email; }, start: session,
    // lesson requests and app requests are answered by the same functions the student portal and the app use, so an answer in one place clears it in the other
    call: function (name, a) {
      if (name === 'welcome') return direct('opa_welcome_list'); // new members' welcome answers: only his sign-in gets them
      if (name !== 'biz_decide') return ask(name, a);
      return a.kind === 'join' ? direct('opa_access_decide', { p_id: a.id, p_approve: a.yes, p_username: a.yes ? a.username : null }).then(function (r) { return r.ok ? true : fail(r.reason); }) : direct('portal_decide', { p_id: a.id, p_yes: a.yes }).then(function (r) { return r || fail('gone'); });
    },
    code: function (e) { return ask('code', { email: e }); },
    enter: function (e, c) { return sb.auth.verifyOtp({ email: e, token: c, type: 'email' }).then(function (r) { if (r.error) fail('code'); return session(); }); },
    leave: function () { return sb.auth.signOut({ scope: 'local' }).then(function () { email = ''; }, function () { email = ''; }); }
  };
})();
// the sign-in form both pages show. done runs once someone is in
window.HELP_SIGNIN = function (box, done) {
  var L = window.HELP_LIVE, $ = function (s) { return box.querySelector(s); };
  box.innerHTML = '<form class="card" novalidate><label class="field" style="margin-top:0">Your email<input type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" data-e></label><button class="go" data-send style="margin-top:16px">Email me a code</button><div data-two hidden><label class="field">The code from the email<input inputmode="numeric" autocomplete="one-time-code" maxlength="10" data-c></label><button type="button" class="go" data-in style="margin-top:16px">Sign in</button></div><p class="say" role="status"></p></form>';
  var say = function (t, ok) { $('.say').textContent = t; $('.say').className = 'say' + (ok ? ' ok' : ''); };
  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault(); var b = $('[data-send]'), e = $('[data-e]').value.trim().toLowerCase(); if (b.disabled) return; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return say('Type your whole email address.');
    b.disabled = true; say('Sending...', true);
    L.code(e).then(function () {
      $('[data-two]').hidden = false; $('[data-c]').focus(); say('If ' + e + ' is on your account, a code is on its way.', true); var left = 60;
      var t = setInterval(function () { if (!document.contains(b)) return clearInterval(t); left--; b.textContent = left > 0 ? 'Send again in ' + left : 'Email me a new code'; if (left <= 0) { clearInterval(t); b.disabled = false; } }, 1000);
    }, function () { b.disabled = false; say("The code couldn't be sent. Try again in a minute."); });
  });
  var go = function () { var c = $('[data-c]').value.replace(/\D/g, ''); if (!c) return say('Type the code from the email.'); say('Checking the code...', true); L.enter($('[data-e]').value.trim().toLowerCase(), c).then(done, function () { say("That code didn't work. Only the newest one works."); }); };
  $('[data-in]').addEventListener('click', go); $('[data-c]').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
};
