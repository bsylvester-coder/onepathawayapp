/* The questions on the application to join the program, in order (Bryant, Dec 24, 2026: "more pointed questions"). One list for the form, his emails, his calendar and the requests page: change a question here and it changes everywhere.
   k: where the answer is kept. me / them: the words when the lessons are for the person applying, or for someone else. pick: the answers to choose from. opt: may be left empty. short: how the answer reads on Bryant's side. */
(function (root) {
  var Q = [
    { head: 'About you' },
    { k: 'who', me: 'Who are the lessons for?', pick: [['me', 'Me'], ['child', 'My child'], ['other', 'Someone else']], short: 'Lessons for', says: { me: 'Themselves', child: 'Their child', other: 'Someone else' } },
    { k: 'age', them: 'How old are they?', pick: ['Under 8', '8 to 12', '13 to 17', '18 or older'], short: 'Age' },
    { k: 'level', me: 'Where are you at the piano?', them: 'Where are they at the piano?', pick: [['fresh', 'Brand new'], ['some', 'Some experience'], ['far', 'Advanced']], short: 'Level', says: { fresh: 'Brand new', some: 'Some experience', far: 'Advanced' } },
    { head: 'Where you want to go' },
    { k: 'want', me: 'What do you want to be able to play a year from now?', them: 'What do you want them to be able to play a year from now?', max: 300, short: 'A year from now' },
    { k: 'why', me: 'Why is now the right time to start?', max: 300, short: 'Why now' },
    { k: 'stuck', me: 'What has held you back until now?', them: 'What has held them back until now?', max: 300, short: 'Held back by' },
    { k: 'win', me: 'What would make your first three months a win?', them: 'What would make their first three months a win?', max: 300, short: 'A win in three months' },
    { head: 'How you\'ll get there' },
    { k: 'days', me: 'How many days a week will you practice?', them: 'How many days a week will they practice?', pick: ['1 or 2', '3 or 4', '5 or more'], short: 'Practice days a week' },
    { k: 'piano', me: 'What will you practice on?', them: 'What will they practice on?', pick: ['Piano', 'Digital piano', 'Keyboard', 'Nothing yet'], short: 'Practices on' },
    { k: 'decide', me: 'Who makes the final decision about lessons?', pick: ['Me', 'Me and someone else', 'Someone else'], short: 'Who decides' },
    { head: 'Last two' },
    { k: 'heard', me: 'How did you hear about the program?', pick: ['Google', 'Instagram', 'YouTube', 'Facebook', 'Someone I know', 'Somewhere else'], opt: true, short: 'Heard about the program' },
    { k: 'wish', me: 'What\'s your favorite song to hear, regardless of genre?', them: 'What\'s their favorite song to hear, regardless of genre?', max: 300, opt: true, short: 'Favorite song to hear' }
  ];
  var OWN = { who: 1, level: 1, heard: 1, wish: 1 }, val = function (p) { return typeof p === 'string' ? p : p[0]; };
  root.bookingQuestions = {
    all: Q, own: OWN,
    asks: function (q, who) { return who === 'me' || !who ? q.me : q.them || q.me; }, // no words: this question isn't asked
    // for the server: only known questions, only answers that can be given. Null when one is missing
    clean: function (a, who) { var out = {}, ok = true; Q.forEach(function (q) { if (!q.k || OWN[q.k] || !this.asks(q, who)) return; var v = String((a && a[q.k]) == null ? '' : a[q.k]).replace(/[\s\x00-\x1f<>]+/g, ' ').trim().slice(0, q.max || 60); if (!v || (q.pick && q.pick.map(val).indexOf(v) < 0)) { if (!q.opt) ok = false; return; } out[q.k] = v; }, this); return ok ? out : null; },
    // for Bryant's side: [short words, answer], in the form's order, only what was answered
    list: function (c) { return Q.filter(function (q) { return q.k; }).map(function (q) { var v = OWN[q.k] ? c[q.k] : (c.answers || {})[q.k]; return [q.short, q.says ? q.says[v] : v]; }).filter(function (x) { return x[1]; }); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
