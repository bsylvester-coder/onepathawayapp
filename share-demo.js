/* Share your playing on a preview: made-up students and made-up videos. Nothing here is real, and nothing is ever sent.
   What someone records on a preview stays in this browser, on this device (IndexedDB), so one person can try both sides: record as a student, then answer at /teacher.
   share.js asks for everything through this object. The live site will get the same calls from the portal's server; until then it has none, and portal.js keeps the link it has today. */
window.SHARE_STORE = window.PORTAL_DEMO ? (function (demo) {
  var DAY = 864e5, mem = { rows: null, files: {} }, db = null, room = true, turn = Promise.resolve();
  var can = function (t) { return !!document.createElement('video').canPlayType(t); };
  var ext = can('video/mp4; codecs="avc1.4D401E, mp4a.40.2"') ? ['mp4', 'm4a'] : ['webm', 'webm'];
  var MADE = { sample: 'share/sample.' + ext[0], tip: 'share/tip.' + ext[1] };
  var SONGS = { maya: ['Ode to Joy, right hand', 'C major scale, right hand', 'Engine Engine Number 9'], theo: ['Left hand, first line', 'D flat major scale'], sam: ['C major scale, both hands', 'Ode to Joy'] };
  var CHILD = { maya: 1, theo: 1 };
  var seed = function () {
    var n = demo.now();
    return { yes: { maya: true }, rows: [
      { id: 'made-1', student: 'maya', song: 'Ode to Joy, right hand', note: 'The jump in the third line', kind: 'video', file: 'sample', seconds: 42, state: 'sent', at: n - 15 * 36e5, answered: null, seen: false, keep: false, tips: [], draft: [] },
      { id: 'made-2', student: 'sam', song: 'C major scale, both hands', note: 'My left hand gets there first. Should I practice hands apart again?', kind: 'note', file: null, seconds: 0, state: 'sent', at: n - 20 * 36e5, answered: null, seen: false, keep: false, tips: [], draft: [] },
      { id: 'made-3', student: 'maya', song: 'Ode to Joy, first try', note: 'Is my beat steady?', kind: 'video', file: 'sample', seconds: 42, state: 'sent', at: n - 6 * DAY, answered: n - 5 * DAY, seen: false, keep: false, draft: [], tips: [
        { id: 't1', at: 6, kind: 'text', text: 'Yes. Beautiful, steady beat right here.' }, { id: 't2', at: 21, kind: 'voice', text: 'This line is new. Play these five notes first.', file: 'tip', seconds: 5 }, { id: 't3', at: 29, kind: 'text', text: 'Here is the jump, down to G. Look at the key before you play it.' }] }] };
  };
  var ask = function (req) { return new Promise(function (ok, no) { req.onsuccess = function () { ok(req.result); }; req.onerror = function () { no(req.error); }; }); };
  var start = new Promise(function (ok) {
    try { var r = indexedDB.open('sharePreview', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); }; r.onsuccess = function () { db = r.result; ok(); }; r.onerror = r.onblocked = function () { ok(); }; } catch (e) { ok(); }
  });
  var box = function (name, mode) { return db.transaction(name, mode || 'readonly').objectStore(name); };
  var read = function () { return start.then(function () { return db ? ask(box('kv').get('all')) : mem.rows; }).then(function (a) { return a || seed(); }); };
  var write = function (a) { return start.then(function () { mem.rows = a; return db ? ask(box('kv', 'readwrite').put(a, 'all')) : null; }); };
  // one change at a time, each on the newest copy, so a second tab or a quick tap never loses the other's change
  var change = function (fn) { turn = turn.catch(function () {}).then(read).then(function (a) { var out = fn(a); return write(a).then(function () { return out; }); }); return turn; };
  var drop = function (ids) { return start.then(function () { ids.forEach(function (f) { if (!f || MADE[f]) return; delete mem.files[f]; if (db) box('files', 'readwrite').delete(f); }); }); };
  var id = function () { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  return {
    preview: true, songs: function (s) { return SONGS[s] || []; }, child: function (s) { return !!CHILD[s]; }, id: id,
    room: function () { return room; },
    // a student's side gets only its own students' rows; the teacher gets all that were sent
    list: function (students) { return read().then(function (a) { return { yes: a.yes, rows: a.rows.filter(function (r) { return students ? students.indexOf(r.student) >= 0 : r.state === 'sent'; }).sort(function (x, y) { return y.at - x.at; }) }; }); },
    save: function (row) { return change(function (a) { var i = a.rows.map(function (r) { return r.id; }).indexOf(row.id); if (i < 0) { row.at = Math.max.apply(null, [demo.now()].concat(a.rows.map(function (r) { return r.at + 1; }))); a.rows.push(row); } else a.rows[i] = row; return row; }); },
    remove: function (row) { return change(function (a) { a.rows = a.rows.filter(function (r) { return r.id !== row.id; }); }).then(function () { return drop([row.file].concat(row.tips.concat(row.draft).map(function (t) { return t.file; }))); }); },
    drop: function (f) { return drop([f]); },
    yes: function (s) { return change(function (a) { a.yes[s] = true; }); },
    putFile: function (blob) { var k = id(); return start.then(function () { return db ? ask(box('files', 'readwrite').put(blob, k)) : Promise.reject(); }).then(function () { room = true; }, function () { mem.files[k] = blob; room = false; }).then(function () { return k; }); },
    // an address the page can play. A made-up video is a file beside this page; a recording is read from this device
    url: function (f) { if (MADE[f]) return Promise.resolve(MADE[f]); return start.then(function () { return mem.files[f] || (db ? ask(box('files').get(f)) : null); }).then(function (b) { if (!b) throw new Error('gone'); return URL.createObjectURL(b); }); },
    startOver: function () { return start.then(function () { mem = { rows: null, files: {} }; if (!db) return; return Promise.all([ask(box('kv', 'readwrite').clear()), ask(box('files', 'readwrite').clear())]); }); },
    other: function (student) { demo.setMe(student ? (student === 'maya' ? 'code:maya' : student + '@example.com') : 'bryant@example.com'); location.href = student ? '/portal.html' : '/teacher'; }
  };
})(window.PORTAL_DEMO) : null;
