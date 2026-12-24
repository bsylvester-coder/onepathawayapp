/* One Path Away plans, one place for every page that shows them. Bryant, Dec 24, 2026: all three go through Stripe and renew by themselves,
   $47 every month, $187 every 6 months, $317 every year. Later that day: "Just do 7 days." Every plan starts with 7 free days: Stripe takes the card,
   charges nothing for 7 days, then the plan's price unless they cancel. One free week for each email. (Until Dec 24, 6 months and Yearly were paid once
   through QuickBooks; whoever paid that way keeps their time.)
   free: the Stripe payment link with the 7 free days. link: the same plan charged today, for an email that already had them. While free is empty the
   plan is charged today, and every word on the page says so. manage: Stripe's page where a buyer changes their card or cancels. None of these is a secret.
   They are his real, live Stripe pages. So a preview stops at welcome.html?try first, where he can practice.
   Stripe brings a buyer back to welcome.html?plan=..., with &free=1 after a free week starts, and its notice lets them in within seconds. */
window.OPA_PAY = {
  plans: {
    monthly: { name: 'Monthly', price: '$47', every: 'every month', free: 'https://buy.stripe.com/00w4gzd04d03doOcEZak003', link: 'https://buy.stripe.com/8x2dR93pu2lpbgGfRbak000' },
    '6months': { name: '6 months', price: '$187', every: 'every 6 months', free: 'https://buy.stripe.com/cNiaEX2lq6BFfwW0Whak004', link: 'https://buy.stripe.com/7sY00j5xC7FJ98ycEZak001' },
    yearly: { name: 'Yearly', price: '$317', every: 'every year', free: 'https://buy.stripe.com/fZu9AT7FKbVZ0C234pak005', link: 'https://buy.stripe.com/5kQbJ13pu4tx70qawRak002' }
  },
  days: 7,
  manage: 'https://billing.stripe.com/p/login/8x2dR93pu2lpbgGfRbak000',
  db: { url: 'https://uatwdodpvxfxutzzkkfz.supabase.co', key: 'sb_publishable_C4Tdvf2VBGBrRZ43LLHiIw_ZhtEJUzI' } // the publishable key is meant to be public, as in index.html
};
(function () {
  var P = window.OPA_PAY;
  P.preview = /^deploy-preview-|^localhost$/.test(location.hostname);
  P.real = P.preview ? 'Preview: the 7 free days are practice here, and nothing is charged. To see what someone who already had them sees, type used@example.com.' : '';
  P.plan = function (key) { return Object.prototype.hasOwnProperty.call(P.plans, key) ? P.plans[key] : P.plans.monthly; };
  P.free = function (key) { return P.preview || !!P.plan(key).free; };
  P.who = ''; // the signed-in person's email, set by index.html
  // the day the first charge comes when somebody starts now
  P.day = function () { var d = new Date(); d.setDate(d.getDate() + P.days); return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };
  // Stripe adds sales tax from the buyer's billing address (Bryant, Dec 24, 2026), and some places have none, so a page never gives a total
  P.renews = function (key) { var p = P.plan(key); return p.price + ' plus tax ' + p.every; };
  P.today = function (key) { var p = P.plan(key); return p.price + ' plus tax today, then the same ' + p.every + ' until you cancel in My practice.'; };
  // what is charged, when, how often, and how to stop it: shown with every plan's button
  P.terms = function (key) { var p = P.plan(key); return P.free(key) ? 'First charge ' + P.day() + ': ' + p.price + ' plus tax, then the same ' + p.every + '. Cancel before then in My practice and pay nothing.' : P.today(key); };
  // the email they typed or signed in with goes along, so they pay with the one they sign in with
  P.email = function (e) { try { if (e) sessionStorage.setItem('opaPayEmail', e); return sessionStorage.getItem('opaPayEmail') || ''; } catch (x) { return e || ''; } };
  P.link = function (base) { var e = P.email(); return base + (e ? (base.indexOf('?') < 0 ? '?' : '&') + 'locked_prefilled_email=' + encodeURIComponent(e) : ''); };
  // may this email have the free week? 'yes', 'no', or 'slow' when it can't be told just now
  P.ask = function (email) {
    if (P.preview) return Promise.resolve(/^used@/i.test(email) ? 'no' : 'yes');
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 10000);
    return fetch(P.db.url + '/rest/v1/rpc/opa_trial_open', { method: 'POST', signal: stop.signal, headers: { apikey: P.db.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_email: email }) })
      .then(function (r) { return r.ok ? r.json() : 'slow'; }, function () { return 'slow'; }).then(function (a) { clearTimeout(t); return a === 'yes' || a === 'no' ? a : 'slow'; }, function () { return 'slow'; });
  };
  var go = function (key, free) { location.href = P.preview ? 'welcome.html?try&plan=' + key + (free ? '&free=1' : '') : P.link(free ? P.plan(key).free : P.plan(key).link); };
  var CSS = '.opa-free{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:26px 24px 22px;border:0;border-radius:28px;background:#191a30;color:#e4e4ee;font:500 16px/1.5 Montserrat,-apple-system,system-ui,sans-serif;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 30px 80px -20px #000;box-sizing:border-box}' +
    '.opa-free::backdrop{background:rgba(8,9,20,.78)}.opa-free *{box-sizing:border-box}.opa-free [hidden]{display:none!important}.opa-free form,.opa-free .no{display:grid;gap:14px;margin:0}' +
    '.opa-free h2{margin:0;padding-right:38px;font:600 34px/1.08 "Cormorant Garamond",Georgia,serif;color:#fff;text-wrap:balance}.opa-free p{margin:0}.opa-free label{display:grid;gap:7px;font-weight:600;color:#fff}' +
    '.opa-free input{width:100%;min-height:54px;padding:12px 16px;border:2px solid #62648c;border-radius:16px;background:#0f1020;color:#fff;font:500 17px Montserrat,-apple-system,system-ui,sans-serif}.opa-free input[readonly]{color:#c9c9d8}.opa-free input:focus-visible,.opa-free button:focus-visible,.opa-free a:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '.opa-free .g,.opa-free .s{display:grid;place-items:center;width:100%;min-height:56px;padding:12px 18px;border:0;border-radius:28px;background:linear-gradient(#ffdc7c,#f0b645);color:#1c1530;font:700 17px/1.25 Montserrat,-apple-system,system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}' +
    '.opa-free .s{background:none;color:#ffe39a;box-shadow:inset 0 0 0 2px #e5c88a}.opa-free .g:disabled{opacity:.65}.opa-free .t{color:#d6d6e4;font-size:15px}.opa-free .bad{color:#ffb9a8;font-weight:600}' +
    '.opa-free .x{position:absolute;top:16px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.1);color:#fff;font:500 24px/1 system-ui,sans-serif;cursor:pointer}';
  var box = null;
  // one short stop before Stripe: the email they'll sign in with, when the first charge comes and how much it is
  P.start = function (key) {
    if (!P.free(key)) { go(key, false); return; }
    if (!box) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
      box = document.createElement('dialog'); box.className = 'opa-free'; box.setAttribute('aria-labelledby', 'opaFreeH');
      box.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button>' +
        '<form novalidate><h2 id="opaFreeH">Play free for 7 days</h2><label>Your email<input type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254"></label><p class="t w"></p><p class="bad" role="alert" hidden></p><button class="g">Start my 7 free days</button><p class="t c"></p></form>' +
        '<div class="no" hidden><h2></h2><p class="m"></p><a class="g" href="/">Sign in</a><button type="button" class="s"></button><p class="t y"></p></div>';
      document.body.append(box);
      box.querySelector('.x').addEventListener('click', function () { box.close(); });
      box.addEventListener('click', function (e) { if (e.target === box) { var r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close(); } });
      box.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault(); var b = box.querySelector('form .g'), bad = box.querySelector('.bad'), mail = box.querySelector('input').value.trim().toLowerCase(), k = box.dataset.key, say = function (t) { bad.textContent = t; bad.hidden = !t; };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { say('Type your email, like name@example.com.'); box.querySelector('input').focus(); return; }
        say(''); b.disabled = true;
        P.ask(mail).then(function (a) {
          b.disabled = false; if (!box.open || box.dataset.key !== k) return;
          if (a === 'slow') { say("That didn't go through. Try again in a minute."); return; }
          P.email(mail); if (a === 'yes') { go(k, true); return; }
          box.querySelector('form').hidden = true; box.querySelector('.no').hidden = false;
          box.querySelector('.no h2').textContent = P.who ? 'Welcome back' : 'Sign in to keep playing'; box.querySelector('.no .m').textContent = (P.who ? 'This email' : mail) + ' already has One Path Away, or already had its 7 free days.';
          box.querySelector('.no a').hidden = !!P.who; var s = box.querySelector('.no button'); s.className = P.who ? 'g' : 's'; s.textContent = 'Get ' + P.plan(k).name + ' today'; box.querySelector('.y').textContent = P.today(k); (P.who ? s : box.querySelector('.no a')).focus();
        });
      });
      box.querySelector('.no button').addEventListener('click', function () { go(box.dataset.key, false); });
    }
    box.dataset.key = key; box.querySelector('form').hidden = false; box.querySelector('.no').hidden = true; box.querySelector('.bad').hidden = true;
    var i = box.querySelector('input'); i.value = P.who || i.value || P.email(); i.readOnly = !!P.who;
    box.querySelector('.w').textContent = P.who ? 'This is the email you sign in with.' : "You'll sign in with this email.";
    box.querySelector('.c').textContent = P.plan(key).name + '. ' + P.terms(key);
    box.showModal(); if (!i.value) i.focus();
  };
  // every element with data-plan (a link) starts its plan; every one with data-terms gets its plan's words; data-free shows only while the free week is on.
  // It opens in this tab, since Stripe brings the buyer back.
  P.wire = function (root) {
    root.querySelectorAll('a[data-plan]').forEach(function (a) {
      var key = a.dataset.plan, p = P.plan(key);
      a.href = P.preview ? 'welcome.html?try&plan=' + key + '&free=1' : p.free || p.link;
      a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || typeof HTMLDialogElement === 'undefined') return; e.preventDefault(); P.start(key); });
    });
    root.querySelectorAll('[data-terms]').forEach(function (t) { t.textContent = P.terms(t.dataset.terms); });
    var on = P.free('monthly') && P.free('6months') && P.free('yearly');
    root.querySelectorAll('[data-free]').forEach(function (t) { if (!on) { if (t.dataset.free) t.textContent = t.dataset.free; else t.hidden = true; } }); // its value: the words without a free week
  };
})();
