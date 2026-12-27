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
    // STAND-INS until the edited mindset videos are ready: the names are made up, and each one plays the Engine Engine video. A 4th value of 1 means it comes first
    ['First Steps', 'Placement, precision and posture, the way you sit and touch the keys.', [['Mindset video 1 (stand-in)', 311, 'w2Va5ZmRqM', 1], ['Mindset video 2 (stand-in)', 311, 'w2Va5ZmRqM', 1], ['Mindset video 3 (stand-in)', 311, 'w2Va5ZmRqM', 1], ['Mindset video 4 (stand-in)', 311, 'w2Va5ZmRqM', 1], ['Mindset video 5 (stand-in)', 311, 'w2Va5ZmRqM', 1], ['Feet, seat and fingertips', 89], ['Finding your fingertips', 102], ['The one note exercise', 161], ['Breath and the chromatic scale', 205], ['Playing with the drums', 259], ['Engine Engine Number 9', 311, 'w2Va5ZmRqM']], 'Start here'],
    ['First songs to play along', 'Two black keys, three black keys, then a tune you know.', [['I Love Pizza, two black keys', 133], ['I Love Making Snowballs, three black keys', 116], ['A Tisket, A Tasket', 154]], 'Start here'],
    ['Reading notes, phase one', 'From C3 to G4, the first ten notes on the staff.', [['The G and F clefs, and middle C', 172], ['C4, G4 and F3', 194], ['C4 to G4, one at a time', 274], ['C4 to G4 in 60 seconds', 102], ['Five notes in 30 seconds', 162], ['Mixed notes, 30 then 15 seconds', 119], ['Bass clef notes in 60 seconds', 200], ['Bass clef, 45 seconds', 97], ['C3 to G3 in 30 seconds', 81], ['Ten notes in 60 seconds', 110], ['Ten notes in 45 seconds', 91], ['Ten notes in 30 seconds', 113], ['Ten notes in 20 seconds', 127]], 'Read music'],
    ['Reading notes, phase two', 'More of the staff, from G3 to D5.', [['G3 to D5 in 60 seconds', 219], ['G3 to D5 in 45 seconds', 200], ['G3 to D5 in 30 seconds', 145]], 'Read music'],
    ['The Story, treble and bass clef', 'Every line and space has a place in the story.', [['The Story, treble clef', 875], ['Treble clef notes on the piano', 284], ['The Story, bass clef', 641], ['Bass clef notes on the piano', 305]], 'Read music'],
    ['More note reading', 'Find your way around the keys and the staff.', [['Piano geography', 166], ['Three tips for finding F, C and G', 545], ['Sight-reading overview', 772], ['First steps in Note Rush, treble clef', 187]], 'Read music'],
    ['One Rhythm Away', 'Bring both hands together and lock in with the beat.', [['Piano dexterity 1.1', 936], ['Piano dexterity 1.2', 242], ['Whole notes to sixteenth notes', 526], ['Latin Afro groove, a track to play with', 289], ['First steps in rhythm', 356], ['It all adds up', 353]], 'Rhythm and ear'],
    ['Hands out of sync?', 'Get your hands moving as one.', [['Lesson 1', 332], ['Lesson 2', 218], ['C, F and G major in quarter notes', 442]], 'Rhythm and ear'],
    ['Ear training', 'Hear it, sing it, then find it on the keys.', [['Ear training 101', 213], ['Ear training 101, the tutorial', 239], ['Tendency tones, sing along', 159], ['Grow your ear with Chet', 258]], 'Rhythm and ear'],
    ['The five note C major scale', 'Your first five notes, one hand and then both.', [['Right hand', 133], ['Left hand', 168], ['Both hands', 167]], 'Scales and chords'],
    ['C major practice', 'Short exercises to warm up with.', [['Clusters 1.1', 147], ['Clusters 1.2', 62], ['Five notes in whole, half and quarter notes', 343], ['Arpeggios 1.1', 126], ['Arpeggios, whole notes to sixteenths', 285], ['First three notes of major and minor scales', 435]], 'Scales and chords'],
    ['C major scale mastery', 'The whole scale in small clusters.', [['Clusters, right hand', 546], ['Clusters, left hand', 595], ['Clusters, both hands', 593], ['Contrary motion: beet, cherry, jelly', 593]], 'Scales and chords'],
    ['D flat major scale mastery', 'Third finger first, then the whole scale.', [['Third finger trills', 380], ['Clusters: beet, cherry', 568], ['Right hand', 299], ['Beet, cherry, pineapple, avocado', 642]], 'Scales and chords'],
    ['E flat major scale mastery', 'Four lessons, from the third finger to the whole scale.', [['Using the third finger', 429], ['Demonstrations', 118], ['The scale', 424], ['Starting on F', 350]], 'Scales and chords'],
    ['F major scale mastery', 'One hand at a time, then every rhythm.', [['Using finger 3', 454], ['Clusters, left hand', 286], ['Clusters, left hand, demonstration', 65], ['Clusters, right hand', 361], ['Clusters, right hand, demonstration', 84], ['Right hand fingering', 394], ['Right hand fingering, demonstration', 66], ['Left hand', 454], ['Left hand, demonstration: beet', 110], ['Pineapple', 343], ['Avocado, sixteenth notes', 440], ['Beet, cherry, pineapple, avocado', 303]], 'Scales and chords'],
    ['C melodic minor', 'Learn C minor and D minor, then put them together.', [['C minor, with pineapple', 519], ['D minor', 467], ['C melodic minor', 561]], 'Scales and chords'],
    ['Chromatic scale', 'All 12 notes, with a fingering that flows.', [['Lesson 1', 496], ['Lesson 2', 427]], 'Scales and chords'],
    ['The Path of Chords: Do Re', 'Start with two notes, Do and Re.', [['One Path Away 1.1', 500], ['One Path Away 1.2', 683], ['One Path Away 1.3', 552], ['One Path Away 1.4', 335]], 'Scales and chords'],
    ['Improvise: licks in all 12 keys', 'Blues, gospel and jazz, one lick at a time.', [['Impro Lick 1, right hand', 315], ['Impro Lick 1, left hand', 374], ['Impro Lick 1, slow it down and play along', 93], ['Impro Lick 1, all 12 keys', 105], ['Impro Lick 1, bass line in all 12 keys', 113], ['Blues melody 1, right hand', 100], ['Diminished to major arpeggios, all 12 keys', 304]], 'Songs and improvising'],
    ['Gospel', 'Learn a whole song, a piece at a time.', [['Oh How I Love Jesus, part 1', 323], ['Oh How I Love Jesus, part 2', 351], ['Oh How I Love Jesus, part 3', 758], ['Amazing, by Darrell Walls', 598]], 'Songs and improvising'],
    ['Piano duet: In Defense of Liberty', 'The tricky bars, one spot at a time.', [['Bars 66 to 69', 140], ['Bar 82', 143], ['Bar 86', 327]], 'Songs and improvising'],
    ['Before you play', 'Get set up, and get your mind ready.', [['Set up Zoom for your lesson', 139], ['The belief audit', 65]], 'Good to know']
  ].map(function (s) { return { title: s[0], note: s[1], part: s[3], videos: s[2].map(function (v) { return { title: v[0], seconds: v[1], file: v[2] || '', must: !!v[3] }; }) }; });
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
  var firstDone = function () { try { return JSON.parse(sessionStorage.getItem('portalDemoFirst')) || {}; } catch (e) { return keep.first || {}; } };
  var calls = {
    portal_me: function () {
      var s = mine(0), p = mine(1), has = function (a, k) { return function (x) { return a.indexOf(x[k]) >= 0; }; };
      return { code: me() === 'code:maya', email: me(), teacher: me() === 'bryant@example.com', notice_hours: 48, copied_at: iso(NOW - 2 * H),
        students: s.map(function (k) { return { id: k, name: students[k][0], minutes: students[k][1] }; }),
        lessons: lessons.filter(has(s, 'student')).sort(function (a, b) { return a.starts - b.starts; }).map(function (l) { return { id: l.id, student: l.student, starts: iso(l.starts), ends: iso(l.ends) }; }),
        requests: load().filter(has(s, 'student')).filter(function (r) { return r.status !== 'withdrawn'; }).reverse(),
        payers: p.map(function (k) { return { id: k, name: payers[k] }; }), invoices: invoices.filter(has(p, 'payer')), payments: payments.filter(has(p, 'payer')) };
    },
    // the same rule as the server: a student sees the first required lesson they haven't watched, and nothing after it until all of them are done
    portal_watch: function (a) {
      if (!sees[me()]) fail('no_access'); var st = a.p_student || mine(0)[0], did = st ? firstDone()[st] || 0 : 99, n = 0;
      var need = watch.reduce(function (t, s) { return t + s.videos.filter(function (v) { return v.must; }).length; }, 0);
      return watch.map(function (s) { return { title: s.title, note: s.note, part: s.part, videos: s.videos.map(function (v) { var i = v.must ? n++ : -1, done = v.must && !!st && i < did, shut = !!st && did < need && !done && i !== did; return { title: v.title, seconds: v.seconds, must: v.must, done: done, locked: shut, file: shut ? null : v.file }; }) }; });
    },
    portal_watched: function (a) { var st = a.p_student || mine(0)[0], d = firstDone(); if (mine(0).indexOf(st) < 0) fail('no_access'); d[st] = (d[st] || 0) + 1; try { sessionStorage.setItem('portalDemoFirst', JSON.stringify(d)); } catch (e) { keep.first = d; } return calls.portal_watch({ p_student: st }); },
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
    // the teacher's own week. These extra names are made up too
    portal_view_week: function () {
      if (me() !== 'bryant@example.com') fail('no_access');
      var more = [[3, 14, 0, 'Iris Bell', 30], [3, 15, 0, 'Noor Haddad', 45], [4, 10, 0, 'Ruth Adeyemi', 60], [4, 18, 0, 'Eli Marsh', 30], [5, 10, 0, 'Lena Fox', 45], [5, 15, 0, 'Ivy Chen', 30], [5, 17, 0, 'Marcus Hale', 60], [6, 9, 0, 'June Park', 60], [6, 15, 30, 'Nia Brooks', 30], [6, 16, 0, 'Ben Brooks', 30], [7, 11, 0, 'Omar Haddad', 45], [7, 14, 0, 'Ada Quinn', 45], [8, 10, 0, 'Tess Wood', 60], [8, 13, 0, 'Hugo Reyes', 30]], out = [];
      for (var w = 0; w < 4; w++) more.forEach(function (x, i) { var t = at(x[0] + w * 7, x[1], x[2]); out.push({ id: 'W' + w + '.' + i, student: 'made-up', name: x[3], starts: iso(t), ends: iso(t + x[4] * 6e4) }); });
      lessons.forEach(function (l) { if (l.starts < at(31, 0)) out.push({ id: l.id, student: l.student, name: students[l.student][0], starts: iso(l.starts), ends: iso(l.ends) }); });
      return { copied_at: iso(NOW - 2 * H), lessons: out.sort(function (a, b) { return a.starts < b.starts ? -1 : 1; }) };
    },
    portal_app: function () { return me() === 'dana@example.com' ? { own: false, kids: [{ id: 'maya', name: 'Maya Rivers' }, { id: 'theo', name: 'Theo Rivers' }] } : { own: true, kids: [] }; }, // Dana's children have their usernames under another email
    portal_app_open: function (a) { if ((sees[me()] || [[]])[0].indexOf(a.p_student) < 0) fail('no_access'); return { session: 'made-up', id: a.p_student, username: a.p_student }; },
    opa_teach_one: function (a) { if (me() !== 'bryant@example.com') fail('no_access'); return { ok: true, list: a.p_profile === 'try-maya' ? { items: [{ id: '1', text: 'C major scale, right hand' }, { id: '2', text: 'Engine Engine Number 9' }], note: 'Slow and steady first.', done: [] } : null }; },
    portal_view_times: function (a) { return me() === 'bryant@example.com' ? free(a.p_minutes) : fail('no_access'); },
    portal_decide: function (a) { if (me() !== 'bryant@example.com') fail('no_access'); var all = load(), r = all.filter(function (x) { return x.id === a.p_id && x.status === 'waiting'; })[0]; if (r) { r.status = a.p_yes ? 'approved' : 'declined'; save(all); } return !!r; }
  };
  // the automatic lesson emails: the same choices as on the server, kept in this tab. No email is ever sent from a preview
  var ROWS = [['maya', 'dana@example.com', 'Dana'], ['theo', 'dana@example.com', 'Dana'], ['theo', 'theo@example.com', null], ['sam', 'sam@example.com', 'Sam']], set = { on: false, kinds: ['day', 'eight', 'hour', 'soon'], meet: 'zoom' }, off = {}, greet = {};
  var boss = function () { if (me() !== 'bryant@example.com') fail('no_access'); };
  calls.portal_remind_view = function () {
    boss(); return { on: set.on, kinds: set.kinds, meet: set.meet, zoom: true, who: ROWS.map(function (r) { return { student: r[0], name: students[r[0]][0], email: r[1], greet: r[1] in greet ? greet[r[1]] : r[2], on: !off[r[1] + r[0]] }; }),
      sent: [['Sam Okoro', 'hour', 'sam@example.com', at(-2, 13)], ['Sam Okoro', 'day', 'sam@example.com', at(-2, 13)]].map(function (x) { return { student: x[0], kind: x[1], email: x[2], starts: iso(x[3]), at: iso(x[3]) }; }) };
  };
  calls.portal_remind_set = function (a) { boss(); if ('p_on' in a) set.on = a.p_on; if (a.p_kinds) set.kinds = a.p_kinds; if (a.p_meet) set.meet = a.p_meet; return true; };
  calls.portal_remind_person = function (a) { boss(); if ('p_name' in a) greet[a.p_email] = a.p_name || null; if (a.p_student) off[a.p_email + a.p_student] = !a.p_on; return true; };
  return {
    now: function () { return NOW; }, me: me, setMe: setMe, zone: ZONE,
    people: [['dana@example.com', 'Dana, a parent', 'Two children, and the one who pays'], ['theo@example.com', 'Theo, a student', 'A child\'s own sign-in. Lessons only, no payments'], ['sam@example.com', 'Sam, an adult student', 'Pays for their own lessons'], ['code:maya', 'Maya, a student', 'Signed in with a QR code. Lessons, new times and videos, no payments'], ['bryant@example.com', 'Bryant, the teacher', 'Requests to approve, and all the booking links']],
    call: function (name, a) { return new Promise(function (ok, no) { setTimeout(function () { try { ok(JSON.parse(JSON.stringify(calls[name](a || {})))); } catch (e) { no(e); } }, 120); }); }
  };
})() : null;
