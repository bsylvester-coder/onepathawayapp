/* Made-up people for previews of support.html and business.html. Nothing here is real: no real name, email, lesson, invoice or payment, and nothing is sent.
   It answers by the rules the real server part has to follow: a question sent without signing in can't be read back by anyone but Bryant, a signed-in person gets
   only their own questions, and only Bryant's sign-in gets the business side. Kept in this browser only, so a question asked on one page shows on the other. */
window.HELP_DEMO = /^deploy-preview-|^localhost$/.test(location.hostname) ? (function () {
  var KEY = 'helpDemo1', ME = 'helpDemoMe', mem = {}, NOW = Date.parse('2027-01-04T14:10:00Z'), H = 36e5; // the preview's own day: Monday, January 4, 2027, 9:10 AM Eastern
  var at = function (month, day, h, m) { return new Date(Date.UTC(month > 6 ? 2026 : 2027, month - 1, day, h + 5, m || 0)).toISOString(); };
  var BOSS = 'bryant@example.com';
  var people = [
    { id: 'rivers', name: 'Dana Rivers', email: 'dana@example.com', c: '#7fd98c', students: [['Maya Rivers', 'Mondays at 4 PM, 30 minutes', 'Yesterday'], ['Theo Rivers', 'Mondays at 4:30 PM, 45 minutes', '3 days ago']], invoices: [['3012', '2027-01-02', 450, 450, '2027-01-05'], ['2987', '2026-12-01', 450, 0]] },
    { id: 'okoro', name: 'Sam Okoro', email: 'sam@example.com', c: '#62b8f0', students: [['Sam Okoro', 'Tuesdays at 1 PM, 60 minutes', 'Today']], invoices: [['3015', '2027-01-02', 260, 0], ['2990', '2026-12-01', 260, 0]] },
    { id: 'adeyemi', name: 'Ruth Adeyemi', email: 'ruth@example.com', c: '#f0a860', students: [['Ruth Adeyemi', 'Mondays at 10 AM, 60 minutes', '9 days ago']], invoices: [['3001', '2026-12-21', 240, 240, '2026-12-28']] },
    { id: 'bell', name: 'Grace Bell', email: 'grace@example.com', c: '#c58cf0', students: [['Iris Bell', 'Wednesdays at 5 PM, 45 minutes', 'Yesterday']], invoices: [['3018', '2027-01-03', 600, 0]] },
    { id: 'haddad', name: 'Omar Haddad', email: 'omar@example.com', c: '#5fd0d8', students: [['Omar Haddad', 'Thursdays at 11 AM, 45 minutes', '2 days ago']], invoices: [['3020', '2027-01-03', 400, 0]] },
    { id: 'moreau', name: 'Alex Moreau', email: 'alex@example.com', c: '#ff8f70', place: 'Lyon, France', students: [], invoices: [], played: '4 days ago', plan: { name: 'Monthly', price: 47, state: 'late', day: '2027-01-02' } },
    { id: 'herrera', name: 'Lucia Herrera', email: 'lucia@example.com', c: '#f5c542', place: 'Bogotá, Colombia', students: [], invoices: [], played: 'Today', plan: { name: 'Yearly', price: 317, state: 'renews', day: '2027-12-24' } },
    { id: 'mori', name: 'Kenji Mori', email: 'kenji@example.com', c: '#7c8cff', place: 'Osaka, Japan', students: [], invoices: [], played: '12 days ago', plan: { name: '6 months', price: 187, state: 'ending', day: '2027-02-20' } }
  ];
  var lessons = [['Ruth Adeyemi', 10, 0, 60], ['Maya Rivers', 16, 0, 30], ['Theo Rivers', 16, 30, 45], ['Group class', 19, 0, 45]].map(function (l) { return { name: l[0], starts: at(1, 4, l[1], l[2]), minutes: l[3] }; });
  var months = [['August', 3150], ['September', 4420], ['October', 4680], ['November', 4510], ['December', 3960], ['January', 1260]];
  var payments = [['Omar Haddad', '2027-01-03', 400], ['Grace Bell', '2027-01-03', 600], ['Sam Okoro', '2027-01-02', 260]];
  var seed = function () {
    return { q: [
      { id: 'q1', topic: 'plan', name: 'Alex Moreau', email: 'alex@example.com', signed: true, state: 'open', at: at(1, 4, 7, 42), msgs: [{ me: false, t: at(1, 4, 7, 42), text: 'Hi! My bank sent me a new card. Where do I change it so I keep my plan?' }] },
      { id: 'q2', topic: 'piano', name: 'Dana Rivers', email: 'dana@example.com', signed: true, state: 'open', at: at(1, 3, 18, 5), msgs: [{ me: false, t: at(1, 3, 18, 5), text: "Maya's keyboard was working last week. Now the app says it's blocked. What should we press?" }] },
      { id: 'q3', topic: 'lessons', name: 'Priscilla Vance', email: 'priscilla@example.com', signed: false, state: 'open', at: at(1, 3, 11, 20), msgs: [{ me: false, t: at(1, 3, 11, 20), text: 'My son is 7 and has never played. How do we start?' }] },
      { id: 'q4', topic: 'lessons', name: 'Sam Okoro', email: 'sam@example.com', signed: true, state: 'answered', fresh: true, at: at(1, 2, 9, 0), msgs: [{ me: false, t: at(1, 2, 9, 0), text: 'Can I play the new piece at the next recital?' }, { me: true, t: at(1, 2, 12, 30), text: "Absolutely. Bring the first page to Tuesday's lesson and we'll start with the left hand." }] }],
      asks: [{ id: 'a1', kind: 'move', who: 'Maya Rivers', by: 'dana@example.com', was: at(1, 4, 16), starts: at(1, 7, 15, 30), minutes: 30, note: 'She has a school play that afternoon.', short: true, state: 'open' }, { id: 'a2', kind: 'join', who: 'Leo Marsh', by: 'leo@example.com', state: 'open' }], n: 4 };
  };
  var load = function () { var v; try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} v = v || mem.v || seed(); mem.v = v; return v; };
  var save = function (v) { mem.v = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  var me = function () { try { return sessionStorage.getItem(ME) || ''; } catch (e) { return mem.me || ''; } };
  var setMe = function (e) { mem.me = e; try { if (e) sessionStorage.setItem(ME, e); else sessionStorage.removeItem(ME); } catch (x) {} };
  var tick = function (v) { return new Date(NOW + (++v.n) * 6e4).toISOString(); }, fail = function (m) { throw new Error(m); };
  var clean = function (s, n) { s = String(s || '').trim().slice(0, n); return s || fail('empty'); };
  // stands in for the server's check for card numbers and codes: a question never needs one
  var card = function (s) { return /(?:\d[ -]?){13,19}/.test(s); };
  var name = function (e) { var p = people.filter(function (x) { return x.email === e; })[0]; return p ? p.name : ''; };
  var boss = function () { if (me() !== BOSS) fail('no_access'); };
  var mine = function (v, id) { return v.q.filter(function (q) { return q.id === id && q.signed && q.email === me(); })[0] || fail('no_access'); };
  var calls = {
    help_me: function () { var e = me(); return { email: e, name: name(e), questions: e ? load().q.filter(function (q) { return q.signed && q.email === e; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }) : [] }; },
    help_ask: function (a) {
      var v = load(), e = me(), text = clean(a.text, 1500), mail = e || clean(a.email, 200).toLowerCase(); if (card(text)) fail('card'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) fail('email');
      if (v.q.filter(function (q) { return q.email === mail && q.state === 'open'; }).length >= 5) fail('too_many');
      var t = tick(v), q = { id: 'q' + (v.q.length + 1), topic: a.topic, name: e ? name(e) : clean(a.name, 80), email: mail, signed: !!e, state: 'open', at: t, msgs: [{ me: false, t: t, text: text }] }; v.q.push(q); save(v); return { id: q.id, email: mail };
    },
    help_more: function (a) { var v = load(), q = mine(v, a.id), text = clean(a.text, 1500); if (card(text)) fail('card'); q.at = tick(v); q.state = 'open'; q.msgs.push({ me: false, t: q.at, text: text }); save(v); return true; },
    help_seen: function (a) { var v = load(); mine(v, a.id).fresh = false; save(v); return true; },
    biz: function () { boss(); var v = load(); return { questions: v.q.sort(function (a, b) { return a.at < b.at ? 1 : -1; }), asks: v.asks, lessons: lessons, people: people, months: months, payments: payments }; },
    biz_answer: function (a) { boss(); var v = load(), q = v.q.filter(function (x) { return x.id === a.id; })[0] || fail('gone'), t = tick(v); q.msgs.push({ me: true, t: t, text: clean(a.text, 4000) }); q.at = t; q.state = 'answered'; q.fresh = true; save(v); return true; },
    biz_done: function (a) { boss(); var v = load(), q = v.q.filter(function (x) { return x.id === a.id; })[0] || fail('gone'); q.state = a.open ? 'open' : 'done'; save(v); return true; },
    biz_decide: function (a) { boss(); var v = load(), r = v.asks.filter(function (x) { return x.id === a.id && x.state === 'open'; })[0] || fail('gone'); r.state = a.yes ? 'yes' : 'no'; save(v); return true; }
  };
  return { BOSS: BOSS, me: me, setMe: setMe, now: function () { return NOW; }, reset: function () { setMe(''); mem = {}; try { localStorage.removeItem(KEY); } catch (e) {} },
    call: function (n, a) { return new Promise(function (ok, no) { setTimeout(function () { try { ok(JSON.parse(JSON.stringify(calls[n](a || {})))); } catch (e) { no(e); } }, 90); }); } };
})() : null;
