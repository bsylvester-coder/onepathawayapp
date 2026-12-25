/* Made-up people for previews of support.html and business.html. Nothing here is real: no real name, email, lesson, invoice or payment, and nothing is sent.
   It answers by the rules the real server part has to follow: a question sent without signing in can't be read back by anyone but Bryant, a signed-in person gets
   only their own questions, and only Bryant's sign-in gets the business side. Kept in this browser only, so a question asked on one page shows on the other. */
window.HELP_DEMO = /^deploy-preview-|^localhost$/.test(location.hostname) ? (function () {
  var KEY = 'helpDemo2', ME = 'helpDemoMe', mem = {}, NOW = Date.parse('2027-01-04T14:10:00Z'), H = 36e5; // the preview's own day: Monday, January 4, 2027, 9:10 AM Eastern
  var at = function (month, day, h, m) { return new Date(Date.UTC(month > 6 ? 2026 : 2027, month - 1, day, h + 5, m || 0)).toISOString(); };
  var BOSS = 'bryant@example.com';
  var P = function (id, name, email, o) { return Object.assign({ id: id, name: name, emails: [email], students: [], invoices: [], played: null, plan: null }, o); };
  var S = function (name, next, minutes) { return { name: name, next: next, minutes: minutes }; }, I = function (number, issued, due, total, left) { return { number: number, issued: issued, due: due, total: total, left: left }; };
  var people = [
    P('rivers', 'Dana Rivers', 'dana@example.com', { students: [S('Maya Rivers', at(1, 4, 16), 30), S('Theo Rivers', at(1, 4, 16, 30), 45)], invoices: [I('3012', '2027-01-02', '2027-01-05', 450, 450), I('2987', '2026-12-01', '2026-12-01', 450, 0)], played: at(1, 3, 19) }),
    P('okoro', 'Sam Okoro', 'sam@example.com', { students: [S('Sam Okoro', at(1, 5, 13), 60)], invoices: [I('3015', '2027-01-02', '2027-01-02', 260, 0), I('2990', '2026-12-01', '2026-12-01', 260, 0)], played: at(1, 4, 8) }),
    P('adeyemi', 'Ruth Adeyemi', 'ruth@example.com', { students: [S('Ruth Adeyemi', at(1, 4, 10), 60)], invoices: [I('3001', '2026-12-21', '2026-12-28', 240, 240)], played: at(12, 26, 17) }),
    P('bell', 'Grace Bell', 'grace@example.com', { students: [S('Iris Bell', at(1, 6, 17), 45)], invoices: [I('3018', '2027-01-03', '2027-01-03', 600, 0)], played: at(1, 3, 15) }),
    P('haddad', 'Omar Haddad', 'omar@example.com', { students: [S('Omar Haddad', at(1, 7, 11), 45)], invoices: [I('3020', '2027-01-03', '2027-01-03', 400, 0)], played: at(1, 2, 20) }),
    P('moreau', 'Alex Moreau', 'alex@example.com', { played: at(12, 31, 14), plan: { key: 'monthly', state: 'late', day: '2027-01-02' } }),
    P('herrera', 'Lucia Herrera', 'lucia@example.com', { played: at(1, 4, 7), plan: { key: 'yearly', state: 'renews', day: '2027-12-24' } }),
    P('mori', 'Kenji Mori', 'kenji@example.com', { played: at(12, 23, 9), plan: { key: '6months', state: 'ending', day: '2027-02-20' } })
  ];
  var lessons = [['Ruth Adeyemi', 10, 0, 60], ['Maya Rivers', 16, 0, 30], ['Theo Rivers', 16, 30, 45]].map(function (l) { return { name: l[0], starts: at(1, 4, l[1], l[2]), minutes: l[3] }; });
  var months = [['2026-08', 3150], ['2026-09', 4420], ['2026-10', 4680], ['2026-11', 4510], ['2026-12', 3960], ['2027-01', 1260]].map(function (m) { return { month: m[0], total: m[1] }; });
  var payments = [['Omar Haddad', '2027-01-03', 400], ['Grace Bell', '2027-01-03', 600], ['Sam Okoro', '2027-01-02', 260]].map(function (p) { return { name: p[0], day: p[1], total: p[2], refund: false }; });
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
  var name = function (e) { var p = people.filter(function (x) { return x.emails.indexOf(e) >= 0; })[0]; return p ? p.name : ''; };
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
    biz: function () { boss(); var v = load(); return { questions: v.q.sort(function (a, b) { return a.at < b.at ? 1 : -1; }), asks: v.asks.filter(function (x) { return x.state === 'open'; }), copied_at: at(1, 4, 9), lessons: lessons, people: people, months: months, payments: payments }; },
    // made-up members' welcome answers (start.js)
    welcome: function () { boss(); return [{ email: 'lucia@example.com', answers: { genre: ['jazz', 'gospel'], level: ['basics'], why: ['joy', 'self'], hard: ['sight', 'hands', 'sound'] }, at: at(12, 24, 18) }, { email: 'kenji@example.com', answers: { genre: [], level: ['more'], why: ['mind'], hard: ['bored'] }, at: at(12, 20, 9) }]; },
    biz_answer: function (a) { boss(); var v = load(), q = v.q.filter(function (x) { return x.id === a.id; })[0] || fail('gone'), t = tick(v); q.msgs.push({ me: true, t: t, text: clean(a.text, 4000) }); q.at = t; q.state = 'answered'; q.fresh = true; save(v); return { mailed: true }; },
    biz_done: function (a) { boss(); var v = load(), q = v.q.filter(function (x) { return x.id === a.id; })[0] || fail('gone'); q.state = a.open ? 'open' : 'done'; save(v); return true; },
    biz_decide: function (a) { boss(); var v = load(), r = v.asks.filter(function (x) { return x.id === a.id && x.state === 'open'; })[0] || fail('gone'); if (r.kind === 'join' && a.yes && !/^[a-z0-9 ._'-]{1,24}$/.test(a.username || '')) fail('username'); r.state = a.yes ? 'yes' : 'no'; save(v); return true; }
  };
  return { BOSS: BOSS, me: me, setMe: setMe, now: function () { return NOW; }, reset: function () { setMe(''); mem = {}; try { localStorage.removeItem(KEY); } catch (e) {} },
    call: function (n, a) { return new Promise(function (ok, no) { setTimeout(function () { try { ok(JSON.parse(JSON.stringify(calls[n](a || {})))); } catch (e) { no(e); } }, 90); }); } };
})() : null;
