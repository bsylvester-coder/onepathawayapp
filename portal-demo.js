/* Made-up students for previews of portal.html. Nothing here is real: no real name, email, invoice, payment or calendar time.
   It answers the same calls as the portal's server part and by the same rules, inside this browser tab only. The live page never uses it. */
window.PORTAL_DEMO = /^deploy-preview-|^localhost$/.test(location.hostname) ? (function () {
  var H = 36e5, keep = {}, ZONE = 'America/New_York';
  // the preview's own clock: Sunday, January 3, 2027 at 9 AM Eastern, so the 48 hour notice shows on the next morning's lessons
  var NOW = Date.parse('2027-01-03T14:00:00Z');
  var at = function (day, h, m) { return Date.UTC(2027, 0, day, h + 5, m || 0); }; // January, Eastern Time
  var iso = function (t) { return new Date(t).toISOString(); };
  var students = { maya: ['Maya Rivers', 30], theo: ['Theo Rivers', 45], sam: ['Sam Okoro', 60] };
  var sees = { 'dana@example.com': [['maya', 'theo'], ['rivers']], 'theo@example.com': [['theo'], []], 'sam@example.com': [['sam'], ['okoro']], 'bryant@example.com': [[], []], 'code:maya': [['maya'], []] };
  var payers = { rivers: 'Dana Rivers', okoro: 'Sam Okoro' };
  var lessons = [], busy = [];
  for (var w = 0; w < 5; w++) {
    lessons.push(['maya', at(4 + w * 7, 16), 30], ['theo', at(4 + w * 7, 16, 30), 45], ['sam', at(5 + w * 7, 13), 60]);
    for (var d = 0; d < 7; d++) { busy.push([at(3 + w * 7 + d, 9), at(3 + w * 7 + d, 10)], [at(3 + w * 7 + d, 12), at(3 + w * 7 + d, d % 2 ? 13 : 14)], [at(3 + w * 7 + d, 16), at(3 + w * 7 + d, 18)]); }
  }
  lessons = lessons.map(function (l, i) { return { id: 'L' + i, student: l[0], starts: l[1], ends: l[1] + l[2] * 6e4 }; });
  lessons.forEach(function (l) { busy.push([l.starts, l.ends]); });
  var invoices = [['rivers', '3012', '2027-01-02', '2027-01-05', 450, 450], ['rivers', '2987', '2026-12-01', '2026-12-01', 450, 0], ['rivers', '2951', '2026-11-01', '2026-11-01', 450, 0], ['rivers', '2914', '2026-10-01', '2026-10-01', 450, 0],
    ['okoro', '3015', '2027-01-02', '2027-01-02', 260, 0], ['okoro', '2990', '2026-12-01', '2026-12-01', 260, 0]].map(function (v, i) { return { id: 'I' + i, payer: v[0], number: v[1], issued: v[2], due: v[3], total: v[4], left: v[5] }; });
  var payments = [['rivers', '2026-12-02', 450], ['rivers', '2026-11-03', 450], ['rivers', '2026-10-02', 450], ['okoro', '2027-01-02', 260], ['okoro', '2026-12-01', 260]].map(function (v, i) { return { id: 'P' + i, payer: v[0], paid_on: v[1], total: v[2], refund: false }; });
  // the video lessons' names and lengths are the real ones from the Hub. Only the video that is already open in One Path Away has its address here; the others come from the server after sign-in
  var watch = [
    ['One Finger Tip Away', 'Placement, precision and posture, the way you sit and touch the keys.', [['Feet, seat and fingertips', 89], ['Finding your fingertips', 103], ['The one note exercise', 161], ['Breath and the chromatic scale', 205], ['Playing with the drums', 260]]],
    ['Reading notes, phase one', 'From C3 to G4, the first ten notes on the staff.', [['The G and F clefs, and middle C', 172], ['C4, G4 and F3', 194], ['C4 to G4, one at a time', 274], ['C4 to G4 in 60 seconds', 102], ['Five notes in 30 seconds', 162], ['Mixed notes, 30 then 15 seconds', 119], ['Bass clef notes in 60 seconds', 200], ['Bass clef, 45 seconds', 97], ['C3 to G3 in 30 seconds', 81], ['Ten notes in 60 seconds', 110], ['Ten notes in 45 seconds', 91], ['Ten notes in 30 seconds', 113], ['Ten notes in 20 seconds', 127]]],
    ['Reading notes, phase two', 'More of the staff, from G3 to D5.', [['G3 to D5 in 60 seconds', 219], ['G3 to D5 in 45 seconds', 200], ['G3 to D5 in 30 seconds', 145]]],
    ['The five note C major scale', 'Your first five notes, one hand and then both.', [['Right hand', 154], ['Left hand', 173], ['Both hands', 175]]],
    ['C major scale mastery', 'The whole scale in small clusters.', [['Clusters, right hand', 556], ['Clusters, left hand', 607], ['Clusters, both hands', 621], ['Contrary motion: beet, cherry, jelly', 603]]],
    ['Songs', 'Learn a whole song, a piece at a time.', [['Engine Engine Number 9', 312, 'w2Va5ZmRqM'], ['Oh How I Love Jesus, part\u00a01', 324], ['Oh How I Love Jesus, part\u00a02', 352], ['Oh How I Love Jesus, part\u00a03', 760]]]
  ].map(function (s) { return { title: s[0], note: s[1], videos: s[2].map(function (v) { return { title: v[0], seconds: v[1], file: v[2] || '' }; }) }; });
  var HOURS = [[9, 20], [9, 19], [9, 20], [9, 19], [9, 17], [9, 15], null];
  var load = function () { try { return JSON.parse(sessionStorage.getItem('portalDemo')) || []; } catch (e) { return keep.r || []; } };
  var save = function (r) { keep.r = r; try { sessionStorage.setItem('portalDemo', JSON.stringify(r)); } catch (e) {} };
  var me = function () { try { return sessionStorage.getItem('portalDemoMe'); } catch (e) { return keep.me; } };
  var setMe = function (e) { keep.me = e; try { if (e) sessionStorage.setItem('portalDemoMe', e); else sessionStorage.removeItem('portalDemoMe'); } catch (x) {} };
  var free = function (mins) {
    var out = [], asked = load().filter(function (r) { return /waiting|approved/.test(r.status) && r.starts; }).map(function (r) { var s = Date.parse(r.starts); return [s, s + r.minutes * 6e4]; }), all = busy.concat(asked);
    for (var day = 3; day <= 31; day++) { var h = HOURS[new Date(at(day, 12)).getUTCDay()]; if (!h) continue;
      for (var t = at(day, h[0]); t + mins * 6e4 <= at(day, h[1]); t += H / 2) if (t >= NOW + 48 * H && !all.some(function (b) { return b[0] < t + mins * 6e4 && b[1] > t; })) out.push(iso(t)); }
    return out;
  };
  var mine = function (i) { return (sees[me()] || [[], []])[i]; }, fail = function (m) { throw new Error(m); };
  var calls = {
    portal_me: function () {
      var s = mine(0), p = mine(1), has = function (a, k) { return function (x) { return a.indexOf(x[k]) >= 0; }; };
      return { code: me() === 'code:maya', email: me(), teacher: me() === 'bryant@example.com', notice_hours: 48, copied_at: iso(NOW - 2 * H),
        students: s.map(function (k) { return { id: k, name: students[k][0], minutes: students[k][1] }; }),
        lessons: lessons.filter(has(s, 'student')).sort(function (a, b) { return a.starts - b.starts; }).map(function (l) { return { id: l.id, student: l.student, starts: iso(l.starts), ends: iso(l.ends) }; }),
        requests: load().filter(has(s, 'student')).filter(function (r) { return r.status !== 'withdrawn'; }).reverse(),
        payers: p.map(function (k) { return { id: k, name: payers[k] }; }), invoices: invoices.filter(has(p, 'payer')), payments: payments.filter(has(p, 'payer')) };
    },
    portal_watch: function () { return sees[me()] ? watch : fail('no_access'); },
    portal_open_times: function (a) { return mine(0).length ? free(a.p_minutes) : fail('no_access'); },
    portal_ask: function (a) {
      if (mine(0).indexOf(a.p_student) < 0) fail('no_access');
      var all = load(), l = lessons.filter(function (x) { return x.id === a.p_lesson && x.student === a.p_student; })[0], mins = a.p_kind === 'new' ? a.p_minutes : l ? (l.ends - l.starts) / 6e4 : fail('lesson');
      if (l && all.some(function (r) { return r.lesson === l.id && r.status === 'waiting'; })) fail('already_asked');
      if (all.filter(function (r) { return r.student === a.p_student && r.status === 'waiting'; }).length >= 5) fail('too_many');
      if (a.p_kind !== 'cancel' && free(mins).indexOf(a.p_starts) < 0) fail('taken');
      all.push({ id: 'R' + all.length, kind: a.p_kind, student: a.p_student, lesson: l ? l.id : null, was: l ? iso(l.starts) : null, starts: a.p_starts || null, minutes: mins, note: a.p_note || null, status: 'waiting', short_notice: !!l && l.starts < NOW + 48 * H, asked_by: /^code:/.test(me()) ? 'QR code' : me(), asked_at: iso(NOW + all.length * 6e4) });
      save(all); return { id: 'R' + (all.length - 1) };
    },
    portal_withdraw: function (a) { var all = load(), r = all.filter(function (x) { return x.id === a.p_id && x.status === 'waiting' && mine(0).indexOf(x.student) >= 0; })[0]; if (r) { r.status = 'withdrawn'; save(all); } return !!r; },
    portal_desk: function () {
      if (me() !== 'bryant@example.com') fail('no_access');
      return { requests: load().filter(function (r) { return r.status !== 'withdrawn'; }).reverse().map(function (r) { return Object.assign({}, r, { student: students[r.student][0] }); }),
        people: Object.keys(sees).slice(0, 3).map(function (e) { return { email: e, students: sees[e][0].map(function (k) { return students[k][0]; }), payers: sees[e][1].map(function (k) { return payers[k]; }) }; }) };
    },
    // the teacher's student list, and one student's account read-only
    portal_view_list: function () {
      if (me() !== 'bryant@example.com') fail('no_access');
      return { students: Object.keys(students).map(function (k) { return { id: k, name: students[k][0], app: k === 'sam' ? null : 'try-' + k }; }).sort(function (a, b) { return a.name < b.name ? -1 : 1; }), app_only: [{ app: 'try-alex', name: 'alexp' }] };
    },
    portal_view_me: function (a) {
      if (me() !== 'bryant@example.com') fail('no_access'); if (!students[a.p_student]) fail('student');
      var k = a.p_student, my = function (x) { return x.student === k; };
      return { view: true, teacher: false, notice_hours: 48, students: [{ id: k, name: students[k][0], minutes: students[k][1] }], lessons: lessons.filter(my).sort(function (a, b) { return a.starts - b.starts; }).map(function (l) { return { id: l.id, student: l.student, starts: iso(l.starts), ends: iso(l.ends) }; }),
        requests: load().filter(my).filter(function (r) { return r.status !== 'withdrawn'; }).reverse(), payers: [], invoices: [], payments: [] };
    },
    portal_view_times: function (a) { return me() === 'bryant@example.com' ? free(a.p_minutes) : fail('no_access'); },
    portal_decide: function (a) { if (me() !== 'bryant@example.com') fail('no_access'); var all = load(), r = all.filter(function (x) { return x.id === a.p_id && x.status === 'waiting'; })[0]; if (r) { r.status = a.p_yes ? 'approved' : 'declined'; save(all); } return !!r; }
  };
  return {
    now: function () { return NOW; }, me: me, setMe: setMe, zone: ZONE,
    people: [['dana@example.com', 'Dana, a parent', 'Two children, and the one who pays'], ['theo@example.com', 'Theo, a student', 'A child\'s own sign-in. Lessons only, no payments'], ['sam@example.com', 'Sam, an adult student', 'Pays for their own lessons'], ['code:maya', 'Maya, a student', 'Signed in with a QR code. Lessons, new times and videos, no payments'], ['bryant@example.com', 'Bryant, the teacher', 'Requests to approve, and all the booking links']],
    call: function (name, a) { return new Promise(function (ok, no) { setTimeout(function () { try { ok(JSON.parse(JSON.stringify(calls[name](a || {})))); } catch (e) { no(e); } }, 120); }); }
  };
})() : null;

/* TRY PAGE ONLY, comes out before going live: from the made-up portal, Open the app opens the made-up app (try-back.html). */
if (window.PORTAL_DEMO) document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="index.html"]'), m = window.PORTAL_DEMO.me() || ''; if (a) { e.preventDefault(); e.stopPropagation(); location.href = 'try-back.html?as=' + (/^code:/.test(m) ? 'student' : m === 'bryant@example.com' ? 'teacher' : 'parent') + (a.hash || ''); } }, true);
if (window.PORTAL_DEMO) window.PORTAL_DEMO.go = function (u) { location.href = u.replace('index.html', 'try-back.html?as=teacher'); };
