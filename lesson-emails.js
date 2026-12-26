/* The words of the automatic lesson reminders: 24 hours, 8 hours, 1 hour and 15 minutes before. The server part (the "lesson-reminders" function) sends from an exact copy of this file, and the teacher page shows them from here.
   Bryant's rules: greet by name, a regular serif font in a large size, about the student, his signature at the bottom. */
(function (root) {
  var HOME = 'America/New_York';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var fmt = function (t, o) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: HOME }, o)).format(new Date(t)).replace(/\u202f/g, ' '); };
  var time = function (t) { return fmt(t, { hour: 'numeric', minute: '2-digit' }); }, first = function (n) { return String(n || '').trim().split(/\s+/)[0]; };
  var and = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  // d: greet (the first name, or empty), lessons [{ name, starts, ends }], join
  root.lessonEmail = function (kind, d) {
    var L = d.lessons, names = L.map(function (l) { return first(l.name); }).filter(function (n, i, a) { return a.indexOf(n) === i; }), own = names.length === 1 && String(d.greet || '').toLowerCase() === names[0].toLowerCase();
    var many = L.length > 1, whose = own ? 'Your' : and(names) + "'s", what = whose + (many ? ' lessons' : ' lesson'), low = own ? what.replace('Your', 'your') : what, at = time(L[0].starts), is = many ? ' are ' : ' is ';
    var sun = kind === 'day' && fmt(L[0].starts, { weekday: 'long' }) === 'Sunday'; // Saturday is off, so a Sunday lesson's first email goes on Friday
    var W = {
      day: [(sun ? 'Sunday' : 'Tomorrow') + ' at ' + at + ': ' + low, what + is + (sun ? 'this Sunday.' : 'tomorrow.'), 'A little time at the piano today makes ' + (sun ? 'Sunday' : 'tomorrow') + ' even better.'],
      eight: ['Today at ' + at + ': ' + low, what + is + 'today.', "There's still time to play through this week's music once."],
      hour: ['At ' + at + ' today: ' + low, what + (many ? ' start' : ' starts') + ' in about an hour.', 'Have the piano and music ready.'],
      soon: ['Starting soon: ' + low + ' at ' + at, what + (many ? ' start' : ' starts') + ' in about 15 minutes.', 'Press the button and come on in.']
    }[kind];
    var hi = 'Hi ' + (d.greet || and(names) + "'s family") + ',', rows = L.map(function (l) { return [(many ? first(l.name) + ', ' : fmt(l.starts, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ') + time(l.starts), (many ? fmt(l.starts, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' : '') + 'Eastern Time, ' + Math.round((new Date(l.ends) - new Date(l.starts)) / 6e4) + ' minutes']; });
    var end = "Can't make it? Reply to this email and tell me.", less = "Want fewer reminders? Reply and tell me which ones to stop.", S = ['Sincerely,', 'Bryant Sylvester', 'Durham Music Academy LLC', '919-374-1988', 'www.durhammusicacademy.com'];
    var text = [hi, W[1]].concat(rows.map(function (r) { return r.join('\n'); }), d.join ? ['Join the lesson: ' + d.join] : [], [W[2], end, S.join('\n'), less]).join('\n\n');
    var p = function (x) { return '<p style="margin:0 0 18px">' + esc(x) + '</p>'; };
    var html = '<div style="max-width:560px;margin:0 auto;padding:28px 22px;font-family:Georgia,\'Times New Roman\',serif;font-size:19px;line-height:1.5;color:#1c1530;background:#ffffff">' + p(hi) + p(W[1]) +
      rows.map(function (r) { return '<p style="margin:0 0 18px;padding:16px 20px;border-left:4px solid #f0b645;background:#fbf6ea"><b style="font-size:23px;line-height:1.3">' + esc(r[0]) + '</b><br>' + esc(r[1]) + '</p>'; }).join('') +
      (d.join ? '<p style="margin:0 0 22px"><a href="' + esc(d.join) + '" style="display:inline-block;padding:13px 26px;border-radius:26px;background:#f5c542;color:#1c1530;font-weight:bold;text-decoration:none">Join the lesson</a></p>' : '') + p(W[2]) + p(end) +
      '<p style="margin:26px 0 0">' + S[0] + '<br><b>' + S[1] + '</b><br>' + S[2] + '<br>' + S[3] + '<br><a href="https://www.durhammusicacademy.com" style="color:#6b4a00">' + S[4] + '</a></p><p style="margin:26px 0 0;font-size:15px;color:#6b6480">' + esc(less) + '</p></div>';
    return { subject: W[0].replace(/[\r\n]+/g, ' ').slice(0, 180), text: text, html: html };
  };
})(typeof window !== 'undefined' ? window : globalThis);
