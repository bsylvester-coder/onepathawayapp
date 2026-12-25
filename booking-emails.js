/* The words of every email the scheduling pages send. The server part (the "booking" function) sends from an exact copy of this file; previews show them in try-emails.html.
   Bryant's rules: greet by name, a regular serif font in a large size, about the student and what they gain, a Discovery Call finds out if they're a good fit for the program, never "free" and never "book", his signature at the bottom. */
(function (root) {
  var HOME = 'America/New_York';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var fmt = function (t, z, o) { try { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: z || HOME }, o)).format(new Date(t)); } catch (e) { return new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: HOME }, o)).format(new Date(t)); } };
  var day = function (t, z) { return fmt(t, z, { weekday: 'long', month: 'long', day: 'numeric' }); }, time = function (t, z) { return fmt(t, z, { hour: 'numeric', minute: '2-digit' }).replace(/\u202f/g, ' '); };
  var zoneName = function (z, t) { try { return new Intl.DateTimeFormat('en-US', { timeZone: z || HOME, timeZoneName: 'longGeneric' }).formatToParts(new Date(t)).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (e) { return 'Eastern Time'; } };
  var first = function (n) { return String(n || '').trim().split(/\s+/)[0] || 'there'; };

  // d: name, starts, zone, minutes, join, change, who, level, wish, heard, answers, email, phone, student, weekly, skip, page
  root.bookingEmail = function (kind, d) {
    var z = d.zone || HOME, on = d.starts && day(d.starts, z), at = d.starts && time(d.starts, z), min = (d.minutes || 30) + ' minutes', zn = d.starts && zoneName(z, d.starts);
    var mine = d.starts && day(d.starts) + ', ' + time(d.starts) + ' Eastern', wd = d.starts && fmt(d.starts, z, { weekday: 'long' });
    var kid = d.who === 'child' ? ["your child's playing", 'your child is', 'your child would'] : d.who === 'other' ? ["the student's playing", 'the student is', 'they would'] : ['your playing', "you're", 'you would'];
    var P = [], subject = '', sign = true, p = function (t) { P.push(['p', t]); }, big = function (a, b) { P.push(['big', a, b]); }, btn = function (t, u) { if (u) P.push(['btn', t, u]); }, link = function (a, t, u) { if (u) P.push(['link', a, t, u]); }, cals = function () { var c = root.bookingCal(d); P.push(['cals', c.google, c.apple]); };
    var hi = 'Hi ' + first(d.name) + ',';
    if (kind === 'call_asked') { // nothing is set yet: no join link, no calendar buttons
      subject = d.moves ? 'Your application has a new time' : 'Your application is in';
      p(hi); p(d.moves ? 'You asked for a new time for your Discovery Call.' : 'Your application to join the program is in. This is the time you asked for:'); big(on + ', ' + at, zn + ', ' + min); p('I read every application myself, and your answer comes by email. If you\'re approved, that email sets the call and has your link to join.'); link('Need a different time?', 'Change or take back your application', d.change);
    } else if (kind === 'call_no') {
      subject = 'Your application to the program'; p(hi); p('Your interest in the program is much appreciated.'); p('I read your application, and the program isn\'t the right fit right now, so I\'m not able to offer a Discovery Call.'); p('Keep the music going.');
    } else if (kind === 'call_new_time') {
      subject = 'Pick a new time for your Discovery Call'; p(hi); p('The time you asked for, ' + on + ' at ' + at + ', isn\'t open any more. Your application is still in, and all it needs is a new time.'); btn('Pick a new time', d.change);
    } else if (kind === 'call_set' || kind === 'call_moved') {
      subject = (kind === 'call_set' ? 'You\'re approved. Your Discovery Call: ' : 'Your new Discovery Call time: ') + on + ' at ' + at;
      p(hi); p(kind === 'call_set' ? 'Your application is approved, and your Discovery Call is set.' : 'Your Discovery Call has a new time.'); big(on + ', ' + at, zn + ', ' + min); btn('Join your Discovery Call', d.join); p('We meet online. The button opens in your web browser, 15 minutes before your call, and there is nothing to install.'); cals(); if (kind === 'call_moved') p('Saved the old time before? Take it off your calendar.');
      p('This is where you find out where ' + kid[0] + ' can go, and whether ' + kid[1] + ' a good fit for the program. Have a song in mind that ' + kid[2] + ' love to play.' + (d.answers && d.answers.decide && d.answers.decide !== 'Me' ? ' If someone else decides with you, have them there too.' : '')); link('Need a different time?', 'Change or cancel your call', d.change);
    } else if (kind === 'call_day' || kind === 'call_hour') {
      subject = kind === 'call_day' ? 'Tomorrow at ' + at + ': your Discovery Call' : 'At ' + at + ' today: your Discovery Call';
      p(hi); p(kind === 'call_day' ? 'Your Discovery Call is tomorrow.' : 'Your Discovery Call is coming up.'); big(on + ', ' + at, zn + ', ' + min); btn('Join your Discovery Call', d.join); p('The button opens 15 minutes before your call. Need a different time? Use the link in your confirmation email.');
    } else if (kind === 'call_off') {
      if (d.was === 'asked') { subject = 'You took back your application'; p(hi); p('Your application is taken back, and the time you asked for is open again.'); }
      else { subject = 'Your Discovery Call on ' + on + ' is canceled'; p(hi); p('Your Discovery Call on ' + on + ' at ' + at + ' is canceled.'); }
      link(d.was === 'asked' ? 'Changed your mind?' : 'Want another time?', 'Apply to join the program', d.page);
    } else if (kind === 'weekly_yes') {
      subject = 'Your weekly lesson: ' + wd + 's at ' + at; p(hi); p((d.student ? first(d.student) + "'s weekly lesson is set." : 'Your weekly lesson is set.')); big(wd + 's at ' + at, zn + ', ' + min); p('The first one is ' + on + '.' + (d.skip && d.skip.length ? ' There is no lesson on ' + d.skip.map(function (t) { return fmt(t, z, { month: 'long', day: 'numeric' }); }).join(', ') + '.' : ''));
      p('The same time each week keeps your playing moving. If you need to cancel a lesson, please give at least 48 hours\' notice.'); p('We meet in the lesson room: open One Path Away and tap Join live session.'); btn('Open your student portal', d.page);
    } else if (kind === 'weekly_no') {
      subject = 'Pick another weekly time'; p(hi); p(wd + 's at ' + at + ' can\'t be your weekly time. There are more open times in your student portal.'); btn('Pick another time', d.page);
    } else { // the ones that come to Bryant
      sign = false;
      if (kind === 'to_bryant_weekly') { subject = d.student + ' asked for a weekly lesson'; p(d.student + ' asked for ' + d.minutes + ' minutes every ' + fmt(d.starts, HOME, { weekday: 'long' }) + ' at ' + time(d.starts) + ' Eastern, starting ' + day(d.starts) + '.'); if (d.wish) p('They wrote: "' + d.wish + '"'); btn('Approve or turn down', d.page); }
      else {
        var asked = (d.was || d.status) === 'asked', off = kind === 'to_bryant_off';
        subject = (kind === 'to_bryant_wait' ? 'Still waiting for your answer: ' : off ? (asked ? 'Application taken back: ' : 'Discovery Call canceled: ') : kind === 'to_bryant_moved' ? (asked ? 'Application, new time: ' : 'Discovery Call moved: ') : 'New application: ') + d.name + ', ' + mine; big(d.name, mine);
        if (!off) { root.bookingQuestions.list(d).forEach(function (x) { P.push(['qa', x[0], x[1]]); }); p([d.email, d.phone].filter(Boolean).join('\n')); }
        p(asked ? (off ? 'Nothing was on your calendar.' : 'Nothing is on your calendar until you approve.') : off ? 'It is off your Google Calendar.' : 'It is on your Google Calendar.'); btn(asked && !off ? 'Approve or turn down' : 'See all your requests', d.page);
      }
    }
    var S = ['Sincerely,', 'Bryant Sylvester', 'Durham Music Academy LLC', '919-374-1988', 'www.durhammusicacademy.com'], font = "font-family:Georgia,'Times New Roman',serif";
    var text = P.map(function (x) { return x[0] === 'p' ? x[1] : x[0] === 'big' ? x[1] + '\n' + x[2] : x[0] === 'btn' ? x[1] + ': ' + x[2] : x[0] === 'qa' ? x[1] + ': ' + x[2] : x[0] === 'cals' ? 'Add it to your calendar\nGoogle Calendar: ' + x[1] + '\nApple Calendar: ' + x[2] : x[1] + ' ' + x[2] + ': ' + x[3]; }).join('\n\n') + (sign ? '\n\n' + S.join('\n') : '');
    var html = '<div style="max-width:560px;margin:0 auto;padding:28px 22px;' + font + ';font-size:19px;line-height:1.5;color:#1c1530;background:#ffffff">' + P.map(function (x) {
      if (x[0] === 'p') return '<p style="margin:0 0 18px">' + esc(x[1]).replace(/\n/g, '<br>') + '</p>';
      if (x[0] === 'big') return '<p style="margin:0 0 18px;padding:16px 20px;border-left:4px solid #f0b645;background:#fbf6ea"><b style="font-size:23px;line-height:1.3">' + esc(x[1]) + '</b><br>' + esc(x[2]) + '</p>';
      if (x[0] === 'btn') return '<p style="margin:0 0 22px"><a href="' + esc(x[2]) + '" style="display:inline-block;padding:13px 26px;border-radius:26px;background:#f5c542;color:#1c1530;font-weight:bold;text-decoration:none">' + esc(x[1]) + '</a></p>';
      if (x[0] === 'qa') return '<p style="margin:0 0 14px"><span style="color:#6b6480;font-size:16px">' + esc(x[1]) + '</span><br>' + esc(x[2]) + '</p>';
      if (x[0] === 'cals') return '<p style="margin:0 0 18px"><b>Add it to your calendar</b><br>' + [['Google Calendar', x[1]], ['Apple Calendar', x[2]]].map(function (y) { return '<a href="' + esc(y[1]) + '" style="display:inline-block;margin:10px 10px 0 0;padding:10px 20px;border-radius:23px;border:2px solid #f0b645;color:#1c1530;font-weight:bold;text-decoration:none">' + y[0] + '</a>'; }).join('') + '</p>';
      return '<p style="margin:0 0 18px">' + esc(x[1]) + ' <a href="' + esc(x[3]) + '" style="color:#6b4a00">' + esc(x[2]) + '</a></p>';
    }).join('') + (sign ? '<p style="margin:26px 0 0">' + S[0] + '<br><b>' + S[1] + '</b><br>' + S[2] + '<br>' + S[3] + '<br><a href="https://www.durhammusicacademy.com" style="color:#6b4a00">' + S[4] + '</a></p>' : '') + '</div>';
    return { subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 180), text: text, html: html };
  };
  // the two calendar buttons: Google opens with the call filled in; Apple's address sends a calendar file that an iPhone opens in its own calendar (netlify/functions/discovery-call-ics.mjs)
  root.bookingCal = function (d) {
    var t = function (x) { return new Date(x).toISOString().replace(/[-:]|\.\d{3}/g, ''); }, e = encodeURIComponent, a = t(d.starts), b = t(+new Date(d.starts) + 18e5), j = String(d.join || ''), k = j.split('#')[1] || '', at = (/^https?:\/\/[^\/]+/.exec(j) || [''])[0];
    return { google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + e('Discovery Call, Durham Music Academy') + '&dates=' + a + '/' + b + '&details=' + e(j ? 'Join your Discovery Call: ' + j : 'The link to join is in your confirmation email.') + '&location=' + e(j || 'Online'), apple: at + '/discovery-call.ics?t=' + a + '&k=' + e(k) + '&n=' + (d.moves || 0) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
