/* Made-up people for previews of the scheduling pages. Nothing here is real: no real name, email, lesson or calendar time, and nothing is sent.
   It answers the same calls as the "booking" function and by the same rules, kept in this browser only so the three pages see each other's requests. The live pages never use it. */
// ?real=1 on a preview talks to the real server part instead, for Bryant's own test
window.BOOKING_DEMO = /^deploy-preview-|^localhost$/.test(location.hostname) && !/[?&]real=1/.test(location.search) ? (function () {
  var M = 6e4, H = 36e5, D = 864e5, KEY = 'bookingDemo4', HOME = 'America/New_York', mem = null, now = function () { return Date.now(); };
  var STUDENTS = { maya: ['Maya Rivers', 30], theo: ['Theo Rivers', 45], sam: ['Sam Okoro', 60] }, Q = new URLSearchParams(location.search), MINE = (Q.get('who') || 'maya,theo').split(',').filter(function (k) { return STUDENTS[k]; });
  var HOURS = [[9, 20], [9, 19], [9, 20], [9, 19], [9, 17], [9, 15], null], OPENS = '2027-01-03'; // Sunday first, Eastern Time; closed until then
  // Eastern wall clock -> the moment it names (n days after a date, h hours in), right on both sides of a clock change
  var at = function (day, n, h) { var u = Date.parse(day + 'T00:00:00Z') + n * D + h * H, off = function (t) { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: HOME, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t)).forEach(function (x) { p[x.type] = +x.value; }); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t; }, a = u - off(u); return u - off(a); };
  var today = function () { return new Intl.DateTimeFormat('en-CA', { timeZone: HOME, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now())); };
  var start = function () { var t = today(); return t > OPENS ? t : OPENS; }, wd = function (day, n) { return new Date(Date.parse(day + 'T12:00:00Z') + n * D).getUTCDay(); };
  var iso = function (t) { return new Date(t).toISOString(); }, fail = function (m) { throw new Error(m); }, id = function () { return 'x' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 6); };
  // his made-up week: the same lessons each week
  var WEEK = { 0: [[9, 10], [11, 12], [13, 14], [15, 16.5]], 1: [[10, 11], [14, 14.5], [15.5, 18]], 2: [[11, 13], [15.5, 16.5], [17, 19]], 3: [[9.5, 10.5], [14, 15], [15.5, 17.5]], 4: [[10, 11.5], [13, 14], [15.5, 16.5]], 5: [[9, 9.5], [10, 11], [13, 13.5]] };
  var seed = function () {
    var s = start(), n = (3 - wd(s, 0) + 7) % 7, c = (2 - wd(s, 0) + 7) % 7; if (at(s, n, 13) < now() + 2 * D) n += 7; if (at(s, c, 13.5) < now() + D) c += 7;
    return { calls: [{ id: 'c1', token: 'made-up-jordan', name: 'Jordan Lee', email: 'jordan@example.com', phone: '', who: 'child', level: 'some', wish: 'Silent Night', heard: 'Someone I know', zone: 'America/Los_Angeles', starts: iso(at(s, c, 13.5)), status: 'set', answers: { age: '8 to 12', want: 'Christmas songs for the family', why: 'She asks for lessons every week', stuck: 'We never had a teacher', win: 'One song, both hands', days: '3 or 4', piano: 'Keyboard', decide: 'Me and someone else' } },
      { id: 'c2', token: 'made-up-amara', name: 'Amara Bello', email: 'amara@example.com', phone: '', who: 'me', level: 'some', wish: 'Golden Hour', heard: 'Instagram', zone: 'Africa/Lagos', starts: iso(at(s, c + 1 + (HOURS[wd(s, c + 1)] ? 0 : 1), 12)), status: 'asked', answers: { want: 'Gospel songs at church, without sheet music', why: 'My church needs a pianist this spring', stuck: 'I learn songs from videos and get lost in new keys', win: 'Playing one full song in three keys', days: '5 or more', piano: 'Digital piano', decide: 'Me' } }],
      weekly: [{ id: 'w1', student: 'sam', minutes: 60, first: iso(at(s, n, 13)), note: 'This replaces my Monday lesson', status: 'waiting', asked_by: 'sam@example.com' }], extra: [[at(s, n + 14, 13), at(s, n + 14, 14)]], on: [] };
  };
  var load = function () { var v; try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} v = v || mem || seed(); mem = v; return v; }, save = function (v) { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  var weeks = function (first, k) { var p = new Intl.DateTimeFormat('en-CA', { timeZone: HOME, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(first)), h = new Intl.DateTimeFormat('en-US', { timeZone: HOME, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(new Date(first)).split(':'), out = []; for (var i = 0; i < k; i++) out.push(at(p, i * 7, +h[0] + h[1] / 60)); return out; };
  var busy = function (v, but) { // his calendar, plus what was set or asked for on these pages
    var s = start(), out = v.extra.slice(), i; for (i = 0; i < 90; i++) (WEEK[wd(s, i)] || []).forEach(function (b) { out.push([at(s, i, b[0]), at(s, i, b[1])]); });
    v.calls.forEach(function (c) { if (/set|asked/.test(c.status) && c.id !== but) out.push([Date.parse(c.starts), Date.parse(c.starts) + 30 * M]); });
    v.weekly.forEach(function (r) { if (/waiting|approved/.test(r.status) && r.id !== but) weeks(r.first, 14).forEach(function (t) { out.push([t, t + r.minutes * M]); }); }); return out; };
  var clear = function (b, t, m) { return !b.some(function (x) { return x[0] < t + m * M && x[1] > t; }); };
  var free = function (v, mins, notice, days, but, need) { var s = start(), b = busy(v, but), out = []; for (var i = 0; i < days; i++) { var h = HOURS[wd(s, i)]; if (!h) continue; for (var x = h[0]; x + mins / 60 <= h[1]; x += .5) { var t = at(s, i, x); if (t < now() + notice * H) continue; if (need ? weeks(t, need).every(function (y) { return clear(b, y, mins); }) : clear(b, t, mins)) out.push(iso(t)); } } return out; };
  var weekFree = function (v, mins) { var seen = {}; return free(v, mins, 48, 10, null, 8).filter(function (t) { var k = new Intl.DateTimeFormat('en-US', { timeZone: HOME, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); if (seen[k]) return false; return seen[k] = true; }); };
  var pub = function (c) { return { id: c.id, token: c.token, name: c.name, email: c.email, starts: c.starts, status: c.status, join: c.status === 'asked' ? undefined : 'discovery-call.html#' + c.id + '.' + c.token }; };
  var one = function (v, tok) { return v.calls.filter(function (c) { return c.token === tok; })[0] || fail('gone'); };
  var calls = {
    times: function (v) { return free(v, 30, 24, 7); },
    schedule: function (v, a) { var e = a.email.toLowerCase(); if (a.site) fail('email'); if (v.calls.some(function (c) { return c.email === e && (c.status === 'asked' || c.status === 'set' && Date.parse(c.starts) > now()); })) fail('already'); if (free(v, 30, 24, 7).indexOf(a.starts) < 0) fail('taken'); var c = { id: id(), token: id(), name: a.name, email: e, phone: a.phone, who: a.who, level: a.level, wish: a.wish, heard: a.heard, answers: a.answers, zone: a.zone, starts: a.starts, status: 'asked' }; v.calls.push(c); return pub(c); },
    look: function (v, a) { return pub(one(v, a.token)); },
    cancel: function (v, a) { var c = one(v, a.token); if (!/set|asked/.test(c.status)) fail('gone'); c.status = 'off'; return true; },
    move: function (v, a) { var c = one(v, a.token); if (!/set|asked/.test(c.status)) fail('gone'); if (free(v, 30, 24, 7, c.id).indexOf(a.starts) < 0) fail('taken'); c.starts = a.starts; c.zone = a.zone; return pub(c); },
    room: function (v, a) { var k = String(a.key || '').split('.'), c = v.calls.filter(function (x) { return a.key ? x.id === k[0] && x.token === k[1] : x.email === String(a.email).toLowerCase() && x.status === 'set'; })[0] || fail(a.key ? 'gone' : 'early'), t = Date.parse(c.starts) - now(), open = c.status === 'set' && t < 15 * M && t > -60 * M; if (a.go) fail('early'); return { call: pub(c), open: open }; },
    me: function (v) { return { students: MINE.map(function (k) { return { id: k, name: STUDENTS[k][0], minutes: STUDENTS[k][1] }; }), asked: v.weekly.filter(function (r) { return MINE.indexOf(r.student) >= 0 && r.status !== 'back'; }).reverse() }; },
    week_times: function (v, a) { return weekFree(v, a.minutes); },
    week_ask: function (v, a) { if (MINE.indexOf(a.student) < 0) fail('no_access'); if (v.weekly.some(function (r) { return r.student === a.student && r.status === 'waiting'; })) fail('asked'); if (weekFree(v, a.minutes).indexOf(a.starts) < 0) fail('taken'); v.weekly.push({ id: id(), student: a.student, minutes: a.minutes, first: a.starts, note: a.note, status: 'waiting', asked_by: 'dana@example.com' }); return true; },
    week_back: function (v, a) { v.weekly.forEach(function (r) { if (r.id === a.id && r.status === 'waiting') r.status = 'back'; }); return true; },
    desk: function (v) { return { weekly: v.weekly.filter(function (r) { return r.status !== 'back'; }).map(function (r) { return Object.assign({}, r, { name: STUDENTS[r.student][0] }); }).reverse(), calls: v.calls.slice().sort(function (a, b) { return a.starts < b.starts ? -1 : 1; }) }; },
    decide: function (v, a) { var r = v.weekly.filter(function (x) { return x.id === a.id && x.status === 'waiting'; })[0] || fail('gone'), b, hit; if (a.yes) { b = busy(v, r.id); hit = weeks(r.first, 8).filter(function (t) { return !clear(b, t, r.minutes); }).map(iso); if (hit.length && !a.skip) return { clash: hit }; } r.status = a.yes ? 'approved' : 'declined'; return {}; },
    answer: function (v, a) { var c = v.calls.filter(function (x) { return x.id === a.id && x.status === 'asked'; })[0] || fail('done'); if (a.as !== 'time') c.status = a.as === 'yes' ? 'set' : 'no'; return {}; },
    call_off: function (v, a) { v.calls.forEach(function (c) { if (c.id === a.id) c.status = 'off'; }); return true; }
  };
  var TABS = [['schedule', 'New student', 'schedule.html'], ['join', 'Join link', 'discovery-call.html#c1.made-up-jordan'], ['weekly', 'Current student', 'weekly.html'], ['requests', 'Your side', 'requests.html']];
  return {
    now: now, load: load, students: STUDENTS, zone: function () { return new URLSearchParams(location.search).get('zone'); }, // ?zone=Africa/Lagos tries the page as someone there
    qr: Q.has('qr'),
    bar: function (page) { return '<div class="demo"><p><b>Preview.</b> Every name and lesson here is made up, and no email goes out. Try it as:</p><nav aria-label="Preview">' + TABS.map(function (t) { return '<a href="' + t[2] + '"' + (t[0] === page ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '<button type="button" id="fresh">Start over</button></nav></div>'; },
    wire: function () { document.getElementById('fresh').addEventListener('click', function () { mem = null; try { localStorage.removeItem(KEY); } catch (e) {} location.href = location.pathname; }); },
    call: function (name, a) { return new Promise(function (ok, no) { setTimeout(function () { try { var v = load(), r = calls[name](v, a || {}); save(v); ok(JSON.parse(JSON.stringify(r))); } catch (e) { no(e); } }, 160); }); }
  };
})() : null;
