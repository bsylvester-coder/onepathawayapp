/* Share your playing, inside the student portal (Bryant, Dec 25: his own in place of VideoAsk). A student records on their own device, watches it back and sends it;
   the teacher answers on the exact moment, by voice, on video or in writing. portal.js opens it; everything it shows or saves goes through SHARE_STORE.
   Until the portal's server has the storage, SHARE_STORE exists only on a preview (share-demo.js), and the live portal keeps the link it has. */
window.SHARE = window.SHARE_STORE ? (function (store) {
  'use strict';
  var MAX = 300, TALK = 180, DAYS = 90, BIG = 400 * 1048576;
  var rows = [], yes = {}, who = { students: [] }, tools, box, body, bye = [], after = function () {}, kid = '', song = {}, busy = false, retry;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var $ = function (s, r) { return (r || body).querySelector(s); }, all = function (s, r) { return [].slice.call((r || body).querySelectorAll(s)); };
  var clock = function (n) { n = Math.max(0, Math.floor(n + .05)); return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); };
  var long = function (n) { n = Math.max(1, Math.round(n)); return n < 60 ? n + (n === 1 ? ' second' : ' seconds') : clock(n) + ' minutes'; };
  var first = function (n) { return String(n || '').split(' ')[0]; };
  var name = function (id) { var s = who.students.filter(function (x) { return x.id === id; })[0]; return s ? s.name : ''; };
  var row = function (id) { return rows.filter(function (r) { return r.id === id; })[0]; };
  var ago = function (t) { var k = function (x) { return Math.floor((x - 5 * 36e5) / 864e5); }, d = k(tools.now()) - k(t); return d < 1 ? 'today' : d === 1 ? 'yesterday' : tools.fmt(t, { month: 'long', day: 'numeric' }); };
  var kindOf = function (r) { return r.kind === 'note' ? 'Question' : (r.kind === 'audio' ? 'Sound, ' : '') + clock(r.seconds); };
  var P = { cam: '<rect x="2.500" y="6" width="13" height="12" rx="3"/><path d="M15.500 10.500l6-3v9l-6-3"/>', mic: '<rect x="9" y="3" width="6" height="11.500" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>', pen: '<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19z"/>', flip: '<path d="M4 9a8 8 0 0114-3l2 2M20 15a8 8 0 01-14 3l-2-2M20 3.500V8h-4.500M4 20.500V16h4.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M4.500 12.500l5 5L19.500 7"/>', big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>' };
  var ico = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + P[k] + '</svg>'; };
  // a drawn keyboard stands in when there is only sound
  var KEYS = (function () { var s = '', i; for (i = 0; i < 10; i++) s += '<rect x="' + (i * 40 + 1) + '" y="96" width="38" height="140" rx="4" fill="' + (i === 2 || i === 4 || i === 6 ? '#ffd25e' : '#f4f1ea') + '"/>'; [0, 1, 3, 4, 5, 7, 8].forEach(function (k) { s += '<rect x="' + (k * 40 + 28) + '" y="96" width="24" height="80" rx="3" fill="#17182c"/>'; }); return '<svg class="sh-keys" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="225" fill="#332f60"/><circle cx="322" cy="44" r="20" fill="#dab04a"/>' + s + '</svg>'; })();

  // ---------- the window it all happens in ----------
  function clean() { var b = bye; bye = []; b.forEach(function (f) { try { f(); } catch (e) {} }); busy = false; }
  // each screen: its heading takes the focus, so a screen reader says where they are
  function go(html, back, wide) {
    clean(); box.classList.toggle('sh-wide', !!wide);
    box.innerHTML = '<div class="sh"><div class="sh-top">' + (back ? '<button type="button" class="sh-ic" id="shBack" aria-label="Back">' + ico('back') + '</button>' : '<span></span>') + '<p>' + (who.teacher ? 'Shared playing' : 'Share your playing') + '</p><button type="button" class="sh-ic" id="shX" aria-label="Close">&times;</button></div><div class="sh-body">' + html + '</div>' +
      (store.preview ? '<div class="sh-pre"><p><b>Preview.</b> What you record stays on this device. Nobody gets it.</p>' + (who.teacher || who.view ? '' : '<button type="button" id="shFlip">See the teacher\'s side</button>') + '<button type="button" id="shFresh">Start over</button></div>' : '') + '</div>';
    body = box.firstChild; box.scrollTop = 0;
    if (back) $('#shBack').addEventListener('click', back); $('#shX').addEventListener('click', shut);
    if (store.preview) { if ($('#shFlip')) $('#shFlip').addEventListener('click', function () { clean(); store.other(null); }); $('#shFresh').addEventListener('click', function () { var b = this; if (b.dataset.sure) { clean(); return store.startOver().then(again).then(front); } b.dataset.sure = 1; b.textContent = 'Clear what I recorded here'; }); }
    var h = $('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function click(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', function () { fn(b, b.dataset.v); }); }); }
  function shut() { clean(); if (box && box.open) box.close(); }
  function again() { return load(who.D, who.view); }
  function front() { return who.teacher ? desk() : home(); }
  function save(r) { return store.save(r).then(function (x) { if (!row(r.id)) rows.unshift(r); rows.sort(function (a, b) { return b.at - a.at; }); return x; }, function () { oops("That couldn't be saved on this device. Keep this page open and try again."); throw new Error('save'); }); }
  function oops(t) { var p = $('.sh-say'); if (!p) { p = document.createElement('p'); p.className = 'sh-say'; p.setAttribute('role', 'alert'); $('.sh-body').appendChild(p); } p.textContent = t; }
  function undo(r, what, then) { // ask once, in place, before anything is deleted
    return function (b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('red'); b.textContent = what; setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.classList.remove('red'); b.textContent = 'Delete'; } }, 5000); return; } clean(); store.remove(r).then(function () { rows = rows.filter(function (x) { return x !== r; }); then(); }); };
  }

  // ---------- the player: a line of time with a dot on each tip ----------
  function player(at, r, o) {
    o = o || {}; var T = r.seconds, url, loop = null, V, R;
    at.innerHTML = '<div class="sh-v' + (r.kind === 'audio' ? ' snd' : '') + '">' + (r.kind === 'audio' ? KEYS : '') + '<video playsinline preload="auto"></video><button type="button" class="sh-play" aria-label="Play"></button>' + (r.kind === 'video' ? '<button type="button" class="sh-big" aria-label="Fill the screen">' + ico('big') + '</button>' : '') + '</div>' +
      '<div class="sh-line"><i class="sh-loop" hidden></i><input type="range" min="0" max="' + T + '" step="0.1" value="0" aria-label="Moment in the ' + (r.kind === 'audio' ? 'recording' : 'video') + '"><div class="sh-dots"></div></div><div class="sh-tm"><span>0:00</span><span>' + clock(T) + '</span></div>';
    V = $('video', at); R = $('input', at); var B = $('.sh-play', at), now = $('.sh-tm span', at), held = false;
    var paint = function () { var t = held ? +R.value : Math.min(T, V.currentTime || 0); if (!held) R.value = t; R.style.setProperty('--p', (T ? t / T * 100 : 0) + '%'); R.setAttribute('aria-valuetext', clock(t) + ' of ' + clock(T)); now.textContent = clock(t); if (o.time) o.time(t); if (loop && loop.b && t >= loop.b && !V.paused) V.currentTime = loop.a; };
    var state = function () { at.classList.toggle('on', !V.paused); B.setAttribute('aria-label', V.paused ? 'Play' : 'Pause'); };
    var play = function () { var p = V.play(); if (p && p.catch) p.catch(function () {}); };
    var tick = setInterval(function () { if (!V.paused) paint(); }, 100);
    B.addEventListener('click', function () { if (V.paused) { if (V.currentTime >= T - .15) V.currentTime = 0; play(); } else V.pause(); });
    ['play', 'pause', 'ended'].forEach(function (e) { V.addEventListener(e, function () { state(); paint(); }); }); V.addEventListener('timeupdate', paint); V.addEventListener('seeked', paint);
    R.addEventListener('input', function () { held = true; V.currentTime = +R.value; paint(); held = false; });
    if ($('.sh-big', at)) $('.sh-big', at).addEventListener('click', function () { var f = V.requestFullscreen || V.webkitRequestFullscreen || V.webkitEnterFullscreen; if (f) f.call(V); });
    // some browsers write no length into a recording: going past its end once makes them read it, and the line of time can then be used
    V.addEventListener('loadedmetadata', function () { if (V.duration === Infinity) { V.currentTime = 1e7; V.addEventListener('timeupdate', function f() { V.removeEventListener('timeupdate', f); V.currentTime = 0; }); } });
    V.addEventListener('error', function () { if (!V.getAttribute('src')) return; var v = $('.sh-v', at); v.classList.add('bad'); v.insertAdjacentHTML('beforeend', '<p>' + (who.teacher ? "This video can't play in this browser. Open it on a phone or in another browser." : "This video can't play back here. Record it on this page instead, and it will.") + '</p>'); });
    store.url(r.file).then(function (u) { url = u; if (at.isConnected) V.src = u + (r.kind === 'video' ? '#t=0.001' : ''); } /* an iPhone shows no first picture without it */, function () { $('.sh-v', at).insertAdjacentHTML('beforeend', "<p>This recording isn't on this device any more.</p>"); });
    bye.push(function () { clearInterval(tick); V.pause(); V.removeAttribute('src'); V.load(); if (/^blob:/.test(url || '')) URL.revokeObjectURL(url); });
    paint();
    var me = { video: V, time: function () { return +R.value; }, pause: function () { V.pause(); }, seek: function (t, on) { V.currentTime = Math.min(t, Math.max(0, T - .1)); if (on) play(); else V.pause(); paint(); },
      dots: function (tips, pick) { $('.sh-dots', at).innerHTML = tips.filter(function (t) { return t.at != null; }).map(function (t) { return '<button type="button" class="k-' + t.kind + '" data-t="' + esc(t.id) + '" style="left:' + Math.min(100, t.at / T * 100) + '%" aria-label="Tip at ' + clock(t.at) + '"></button>'; }).join(''); all('.sh-dots button', at).forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.t); }); }); },
      speed: function (n) { V.preservesPitch = V.webkitPreservesPitch = true; V.defaultPlaybackRate = V.playbackRate = n; },
      loop: function (a, b) { var i = $('.sh-loop', at); loop = a == null ? null : { a: a, b: b }; i.hidden = !loop; if (loop) { i.style.left = a / T * 100 + '%'; i.style.width = ((b || a) - a) / T * 100 + '%'; } if (b) { V.currentTime = a; play(); } } };
    return me;
  }

  // ---------- one tip, as both sides see it ----------
  function tipLine(t, mine) {
    var what = t.kind === 'voice' ? 'Voice, ' + long(t.seconds) : t.kind === 'video' ? 'Video, ' + long(t.seconds) : '';
    return '<li class="sh-tip k-' + t.kind + '" data-tip="' + esc(t.id) + '"><div class="sh-at">' + (t.at == null ? '<span>All of it</span>' : '<button type="button" data-go="' + esc(t.id) + '" aria-label="Go to ' + clock(t.at) + '">' + clock(t.at) + '</button>') + '</div><div class="sh-say2">' + (t.text ? '<p>' + esc(t.text) + '</p>' : '') + (t.file ? '<button type="button" class="sh-hear" data-hear="' + esc(t.id) + '"><i></i><span>' + what + '</span></button><div class="sh-in"></div>' : '') + '</div>' + (mine ? '<button type="button" class="sh-ic" data-off="' + esc(t.id) + '" aria-label="Take this tip out">&times;</button>' : '') + '</li>';
  }
  function tipsReady(tips, pl) {
    var find = function (i) { return tips.filter(function (t) { return t.id === i; })[0]; }, playing;
    var show = function (i) { all('.sh-tip').forEach(function (l) { l.classList.toggle('now', l.dataset.tip === i); }); };
    var to = function (i) { var t = find(i); if (!pl || !t) return; show(i); pl.seek(Math.max(0, t.at - 2), true); };
    click('[data-go]', function (b) { to(b.dataset.go); });
    click('[data-hear]', function (b) {
      var t = find(b.dataset.hear), slot = b.nextSibling, m = $('audio,video', slot);
      if (m) { if (m.paused) m.play(); else m.pause(); return; }
      if (pl) { pl.pause(); show(t.id); if (t.at != null) pl.seek(t.at, false); }
      store.url(t.file).then(function (u) {
        if (!b.isConnected || $('audio,video', slot)) return;
        slot.innerHTML = t.kind === 'video' ? '<video playsinline controls></video>' : '<audio></audio>'; m = slot.firstChild;
        m.addEventListener('play', function () { if (playing && playing !== m) playing.pause(); playing = m; if (pl) pl.pause(); b.classList.add('on'); }); ['pause', 'ended'].forEach(function (e) { m.addEventListener(e, function () { b.classList.remove('on'); }); });
        m.addEventListener('timeupdate', function () { b.style.setProperty('--p', Math.min(100, m.currentTime / t.seconds * 100) + '%'); });
        if (pl) pl.video.addEventListener('play', function () { m.pause(); });
        bye.push(function () { m.pause(); if (/^blob:/.test(u)) URL.revokeObjectURL(u); }); m.src = u; m.play().catch(function () {});
      }, function () { slot.innerHTML = "<p class=\"dim\">This one isn't on this device any more.</p>"; });
    });
    if (pl) pl.dots(tips, to);
  }

  // ---------- recording, on the device itself ----------
  // The sound settings matter most: a phone's own clean-up is made for voices and cuts a piano's long notes, so all three are off.
  var SOUND = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  var TYPES = { video: ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'], audio: ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] };
  var can = function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); };
  function whyNot(e, kind) {
    var n = e && e.name, it = kind === 'audio' ? 'microphone' : 'camera';
    if (n === 'NotAllowedError' || n === 'SecurityError') return window.top !== window ? 'This page is inside another page, which keeps the ' + it + ' closed. Open the portal in its own window.' : 'Your ' + it + " is blocked for this page. Allow it in your browser's settings, then try again.";
    if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'No ' + it + ' was found on this device.';
    if (n === 'NotReadableError' || n === 'AbortError') return 'Another app is using your ' + it + '. Close it (Zoom, for example), then try again.';
    return "The " + it + " couldn't start. Try again, or restart your browser.";
  }
  // o: kind 'video' or 'audio', max seconds, count (seconds to get ready), done(blob, seconds, quiet), stuck(message)
  function capture(at, o) {
    var stream, rec, parts = [], t0, tick, face = 'user', cams = 0, dead = false, state = '', ac, peak = 0, lock, turnNo = 0;
    at.innerHTML = '<div class="sh-cap k-' + o.kind + '"><div class="sh-v">' + (o.kind === 'audio' ? KEYS : '<video muted playsinline autoplay></video>') + '<b class="sh-num" aria-hidden="true"></b><span class="sh-rec" hidden><i></i><em>0:00</em></span></div><div class="sh-lvl" aria-hidden="true"><i></i></div><p class="sh-hint" role="status">' + (o.kind === 'audio' ? 'Allow the microphone' : 'Allow the camera and microphone') + ' when your browser asks.</p>' +
      '<div class="sh-ctl"><button type="button" class="soft" data-c="stop">Cancel</button><button type="button" class="sh-dot" data-c="rec" aria-label="Start recording" disabled><i></i></button>' + (o.kind === 'video' ? '<button type="button" class="soft" data-c="flip" hidden>' + ico('flip') + '<span>Flip</span></button>' : '<span></span>') + '</div></div>';
    var me = $('video', at), dot = $('[data-c=rec]', at), hint = $('.sh-hint', at), num = $('.sh-num', at), recM = $('.sh-rec', at), flip = $('[data-c=flip]', at), bar = $('.sh-lvl i', at);
    var off = function () { if (stream) stream.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); stream = null; };
    var end = function () { dead = true; turnNo++; clearInterval(tick); busy = false; off(); if (ac) ac.close().catch(function () {}); ac = null; if (lock) lock.release().catch(function () {}); lock = null; document.removeEventListener('visibilitychange', hid); };
    var stop = function () { if (state !== 'rec') return; state = 'end'; dot.disabled = true; try { rec.stop(); } catch (e) { finish(); } };
    var hid = function () { if (document.hidden) stop(); }; // a call or another app: what was played so far is kept
    var finish = function () { if (dead) return; var s = Math.min(o.max, (performance.now() - t0) / 1000), b = new Blob(parts, { type: (rec.mimeType || parts[0] && parts[0].type || o.kind + '/mp4').split(';')[0] }); end(); if (!b.size || s < .6) return o.stuck("That one didn't record. Try again."); o.done(b, s, peak < .012); };
    var meter = function () {
      try { var A = window.AudioContext || window.webkitAudioContext; ac = ac || new A(); if (ac.state === 'suspended') ac.resume(); var an = ac.createAnalyser(), buf = new Uint8Array(1024), mine = stream; an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
        (function look() { if (dead || stream !== mine) return; an.getByteTimeDomainData(buf); var m = 0, i; for (i = 0; i < 1024; i++) m = Math.max(m, Math.abs(buf[i] - 128) / 128); if (state === 'rec') peak = Math.max(peak, m); bar.style.width = Math.min(100, m * 160) + '%'; requestAnimationFrame(look); })();
      } catch (e) { peak = 1; }
    };
    var ready = function () {
      var run = ++turnNo; dot.disabled = true; off();
      navigator.mediaDevices.getUserMedia({ audio: SOUND, video: o.kind === 'video' ? { facingMode: face, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } : false }).then(function (s) {
        if (dead || run !== turnNo) return s.getTracks().forEach(function (t) { t.stop(); });
        stream = s; s.getTracks().forEach(function (t) { t.onended = stop; }); if (me) { me.srcObject = s; me.classList.toggle('mirror', face === 'user'); me.play().catch(function () {}); }
        meter(); dot.disabled = false; state = 'ready'; hint.textContent = o.hint || (o.kind === 'video' ? 'Prop your phone up so your hands and the keys show.' : 'Set your phone near the piano.');
        if (flip && navigator.mediaDevices.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(function (d) { cams = d.filter(function (x) { return x.kind === 'videoinput'; }).length; flip.hidden = cams < 2; });
      }, function (e) { if (dead) return; end(); o.stuck(whyNot(e, o.kind)); });
    };
    var begin = function () {
      var t = TYPES[o.kind].filter(function (x) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x); })[0], q = { audioBitsPerSecond: 128000 }; if (t) q.mimeType = t; if (o.kind === 'video') q.videoBitsPerSecond = 2000000;
      try { rec = new MediaRecorder(stream, q); } catch (e) { rec = new MediaRecorder(stream); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); }; rec.onstop = finish; rec.onerror = stop; rec.start(1000);
      t0 = performance.now(); state = 'rec'; busy = true; num.textContent = ''; recM.hidden = false; dot.disabled = false; dot.classList.add('on'); dot.setAttribute('aria-label', 'Stop recording'); if (flip) flip.hidden = true;
      hint.textContent = 'Recording. Press the button when you finish.'; document.addEventListener('visibilitychange', hid);
      tick = setInterval(function () { var s = (performance.now() - t0) / 1000; $('em', recM).textContent = clock(s); if (o.max - s < 30.5 && o.max - s > 29.5) hint.textContent = '30 seconds left.'; if (s >= o.max) stop(); }, 250);
    };
    var count = function () {
      state = 'count'; busy = true; dot.disabled = true; if (flip) flip.hidden = true; var n = o.count || 0; hint.textContent = 'Get your hands ready.';
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (dead) l.release(); else lock = l; }, function () {});
      if (!n) return begin(); num.textContent = n; tick = setInterval(function () { n--; if (n > 0) num.textContent = n; else { clearInterval(tick); begin(); } }, 1000);
    };
    dot.addEventListener('click', function () { if (state === 'ready') count(); else stop(); });
    if (flip) flip.addEventListener('click', function () { face = face === 'user' ? 'environment' : 'user'; ready(); });
    $('[data-c=stop]', at).addEventListener('click', function () { end(); o.cancel(); });
    bye.push(end); ready();
  }

  // ---------- the student's side ----------
  var mineRows = function () { return rows.filter(function (r) { return r.student === kid; }); };
  var fresh = function (r) { return r.answered && !r.seen; };
  var status = function (r) { return r.state === 'saved' ? '<em class="gold">Not sent yet</em>' : r.state === 'queued' ? '<em class="gold">Waiting for internet</em>' : fresh(r) ? '<em class="gold">New tips</em>' : r.answered ? '<em>' + r.tips.length + (r.tips.length === 1 ? ' tip' : ' tips') + '</em>' : '<em class="dim">Sent</em>'; };
  var line = function (r, lead) { return '<li><button type="button" data-open="' + esc(r.id) + '">' + (lead || '') + '<span><b>' + esc(who.teacher ? name(r.student) : r.song) + '</b><small>' + (who.teacher ? esc(r.song) + ', ' : '') + kindOf(r) + ', ' + ago(r.at) + '</small></span>' + (who.teacher ? '' : status(r)) + '</button></li>'; };
  function chips() { return who.students.length > 1 ? '<div class="pick" role="group" aria-label="Student">' + who.students.map(function (s) { return '<button type="button" data-kid data-v="' + esc(s.id) + '" aria-pressed="' + (s.id === kid) + '">' + esc(first(s.name)) + '</button>'; }).join('') + '</div>' : ''; }
  function openRow(b) { var r = row(b.dataset.open); if (r.state === 'saved') review(r); else feedback(r); }
  function home() {
    if (!who.students.some(function (s) { return s.id === kid; })) { var f = rows.filter(fresh)[0]; kid = f ? f.student : who.students[0].id; }
    var n = first(name(kid)), L = mineRows(), list = store.songs(kid), S = song[kid] = song[kid] || { t: list[0] || '', from: !!list[0] };
    var past = L.length ? '<h3 class="sh-h">' + (who.view ? 'What ' + esc(n) + ' shared' : 'Your videos and tips') + '</h3><ul class="sh-list">' + L.map(function (r) { return line(r); }).join('') + '</ul>' : '';
    var act = function () { click('[data-kid]', function (b, v) { kid = v; home(); }); click('[data-open]', openRow); };
    if (who.view) { go('<h2>' + (L.length ? esc(n) + "'s playing" : 'Nothing shared yet') + '</h2>' + past); return act(); }
    // a child's first video waits for a parent's yes, given once, from the parent's own sign-in
    if (store.child(kid) && !yes[kid]) {
      go(chips() + (who.parent ? '<h2>One yes, before ' + esc(n) + "'s first video</h2><div class=\"card\"><p>" + esc(n) + ' will be able to record piano playing here and send it to Bryant for tips.</p><ul class="sh-pts"><li>Only your family and Bryant can open it.</li><li>It deletes itself after ' + DAYS + ' days, unless you keep it.</li><li>You can delete any video, any time.</li></ul></div><button type="button" class="go" id="shYes">Yes, ' + esc(n) + ' can share videos</button><p class="sh-mid dim">You only do this once.</p>'
        : '<h2>Ask your parent first</h2><div class="card"><p>Your parent opens the portal with their email and says yes, one time. Then you can record here.</p></div>') + past);
      act(); if (who.parent) $('#shYes').addEventListener('click', function () { this.disabled = true; yes[kid] = true; store.yes(kid).then(home); }); return;
    }
    var news = L.filter(fresh)[0];
    go(chips() + (news ? '<button type="button" class="sh-news" data-open="' + esc(news.id) + '"><b>Your tips are here</b><span>' + esc(news.song) + '</span></button>' : '') + '<h2>What did ' + (who.parent ? esc(n) + ' work on?' : 'you work on, ' + esc(n) + '?') + '</h2>' +
      '<div class="card sh-song"><div><b>' + (S.t ? esc(S.t) : 'Name your song') + '</b>' + (S.from ? '<small>From your practice list</small>' : '') + '</div><button type="button" class="plain" id="shSong" aria-expanded="false">Change</button></div><div id="shPick" hidden><div class="pick" role="group" aria-label="Your practice list">' + list.map(function (t) { return '<button type="button" data-song data-v="' + esc(t) + '" aria-pressed="' + (t === S.t) + '">' + esc(t) + '</button>'; }).join('') + '</div><label class="field">Something else<input id="shOwn" maxlength="80" autocomplete="off" value="' + (S.from ? '' : esc(S.t)) + '"></label></div>' +
      '<div class="sh-start"><button type="button" class="sh-go" id="shRec">' + ico('cam') + '<span>Record a video</span></button><p class="dim">Up to 5 minutes, as many tries as you like</p></div>' +
      '<label class="soft sh-file">Choose a video I already have<input type="file" id="shFile" accept="video/*"></label><div class="sh-two"><button type="button" class="soft" id="shSnd">' + ico('mic') + 'Sound only</button><button type="button" class="soft" id="shNote">' + ico('pen') + 'Ask a question</button></div><p class="sh-say" role="alert"></p>' + past);
    act(); var pick = $('#shPick'), set = function (t, from) { S.t = t; S.from = from; $('.sh-song b').textContent = t || 'Name your song'; var s = $('.sh-song small'); if (s) s.hidden = !from; };
    $('#shSong').addEventListener('click', function () { pick.hidden = !pick.hidden; this.setAttribute('aria-expanded', !pick.hidden); });
    click('[data-song]', function (b, v) { set(v, true); all('[data-song]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $('#shOwn').value = ''; pick.hidden = true; $('#shSong').setAttribute('aria-expanded', false); $('#shSong').focus(); });
    $('#shOwn').addEventListener('input', function () { var v = this.value.trim(); if (v) { set(v, false); all('[data-song]').forEach(function (x) { x.setAttribute('aria-pressed', false); }); } });
    $('#shRec').addEventListener('click', function () { record('video'); }); $('#shSnd').addEventListener('click', function () { record('audio'); }); $('#shNote').addEventListener('click', function () { question(); }); $('#shFile').addEventListener('change', function () { if (this.files[0]) chosen(this.files[0]); });
  }
  function made(o) { return Object.assign({ id: store.id(), student: kid, song: (song[kid] || {}).t || 'My playing', note: '', kind: 'video', file: null, seconds: 0, state: 'saved', at: 0, answered: null, seen: false, keep: false, tips: [], draft: [] }, o); }
  function record(kind, old) { // old: the take this one replaces. It goes only once the new one is saved
    if (!can()) { home(); return oops("This browser can't record here. Choose a video you already have, or open this page in Safari or Chrome."); }
    go('<h2 class="sh-small">' + esc((song[kid] || {}).t || 'Your playing') + '</h2><div id="shCap"></div>', home);
    capture($('#shCap'), { kind: kind, max: MAX, count: 3, cancel: home, stuck: function (t) { home(); oops(t); }, done: function (b, s, quiet) { keepIt(b, s, kind, quiet).then(function () { if (old) { store.remove(old); rows = rows.filter(function (x) { return x !== old; }); } }); } });
  }
  function keepIt(blob, seconds, kind, quiet) { return store.putFile(blob).then(function (f) { var r = made({ kind: kind, file: f, seconds: seconds }); return save(r).then(function () { review(r, quiet); }); }); }
  function chosen(file) {
    if (file.size > BIG) return oops('That video is too big to send. Record it here, or choose a shorter one.');
    var u = URL.createObjectURL(file), v = document.createElement('video'), over = false, end = function (t) { if (over) return; over = true; clearTimeout(wait); URL.revokeObjectURL(u); v.removeAttribute('src'); if (t) oops(t); }, wait = setTimeout(function () { end("That video couldn't be opened. Record it here instead."); }, 20000);
    oops('Opening your video...'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = function () { var d = v.duration; if (d === Infinity) { v.currentTime = 1e7; v.ontimeupdate = function () { v.ontimeupdate = null; use(v.duration === Infinity ? v.currentTime : v.duration); }; } else use(d); };
    var use = function (d) { if (over) return; if (!(d > 0)) return end("That video couldn't be opened. Record it here instead."); if (d > MAX + 1) return end('That video is ' + clock(d) + ' long. Choose one up to 5 minutes.'); end(); keepIt(file, d, 'video'); };
    v.onerror = function () { end("That video can't play in this browser. Record it here instead."); }; v.src = u;
  }
  function review(r, quiet) {
    kid = r.student; var n = first(name(kid));
    go('<h2>' + (r.kind === 'audio' ? 'Listen back first' : 'Watch it back first') + '</h2>' + (quiet ? '<p class="sh-say">This one sounds very quiet. Check the sound before you send it.</p>' : '') + '<div id="shPl"></div><div class="card sh-saved">' + (store.room() ? '<b>Saved on this device</b><p class="dim">If the internet drops, it waits here and sends by itself later.</p>' : '<b>This device is almost full</b><p class="dim">Keep this page open until you send it.</p>') + '</div><label class="field">Anything you want help with?<textarea id="shHelp" maxlength="600" placeholder="The jump in the third line">' + esc(r.note) + '</textarea></label><button type="button" class="go" id="shSend">Send to my teacher</button><div class="sh-two"><button type="button" class="soft" id="shRedo">Try again</button><button type="button" class="soft" id="shDel">Delete</button></div>', home);
    player($('#shPl'), r); var t = $('#shHelp'), put = function () { r.note = t.value.trim(); }; t.addEventListener('change', function () { put(); save(r); });
    $('#shSend').addEventListener('click', function () { this.disabled = true; put(); send(r); });
    $('#shRedo').addEventListener('click', function () { clean(); song[kid] = { t: r.song, from: store.songs(kid).indexOf(r.song) >= 0 }; record(r.kind, r); });
    click('#shDel', undo(r, 'Yes, delete it', home));
  }
  function question() {
    go('<h2>Ask a question</h2><p class="dim">About ' + esc((song[kid] || {}).t || 'your playing') + '</p><label class="field">What would you like help with?<textarea id="shHelp" rows="5" maxlength="600"></textarea></label><button type="button" class="go" id="shSend">Send to my teacher</button><p class="sh-say" role="alert"></p>', home);
    var t = $('#shHelp'); t.focus(); $('#shSend').addEventListener('click', function () { var v = t.value.trim(); if (!v) { oops('Write your question first.'); return t.focus(); } this.disabled = true; send(made({ kind: 'note', note: v })); });
  }
  function send(r) {
    var on = navigator.onLine !== false; r.state = on ? 'sent' : 'queued';
    return save(r).then(function () {
      var n = first(name(r.student));
      go('<div class="sh-done">' + (on ? '<span>' + ico('check') + '</span><h2>' + (who.parent ? 'Sent. Tell ' + esc(n) + ' great work.' : 'Sent. Great work, ' + esc(n) + '.') + '</h2><p>Your tips will show up here, right on the moment they help.</p>' : '<span>' + ico('check') + '</span><h2>Saved. It sends when you\'re back online.</h2><p>Leave it here. Opening the portal with internet sends it.</p>') + '<button type="button" class="go" id="shMore">Share another</button><button type="button" class="soft" id="shEnd">Done</button></div>');
      $('#shMore').addEventListener('click', home); $('#shEnd').addEventListener('click', shut);
    }, function () { r.state = 'saved'; var b = $('#shSend'); if (b) b.disabled = false; });
  }
  function flush() { if (navigator.onLine === false) return Promise.resolve(); return Promise.all(rows.filter(function (r) { return r.state === 'queued'; }).map(function (r) { r.state = 'sent'; return store.save(r); })); }
  var until = function (r) { return r.kind === 'note' ? '' : r.keep ? 'Kept until you delete it.' : 'Deletes itself ' + tools.fmt(r.at + DAYS * 864e5, { month: 'long', day: 'numeric' }) + ', unless you keep it.'; };
  function feedback(r) {
    kid = r.student; if (fresh(r) && !who.view) { r.seen = true; store.save(r); }
    go('<p class="sh-k">' + esc(r.song) + '</p><h2>' + (r.answered ? (who.view ? 'What you answered' : 'Your tips are here') : r.state === 'queued' ? 'Waiting for internet' : 'Sent, ' + ago(r.at)) + '</h2>' + (r.kind === 'note' ? '' : '<div id="shPl"></div>') + (r.note ? '<div class="card sh-note"><small>' + (r.kind === 'note' ? 'The question' : 'What to help with') + '</small><p>' + esc(r.note) + '</p></div>' : '') +
      (r.tips.length ? '<ul class="sh-tips">' + r.tips.map(function (t) { return tipLine(t); }).join('') + '</ul>' : '<p class="sh-mid dim">Your tips will show up here.</p>') + (who.view ? '' : '<button type="button" class="go" id="shAgain">' + (r.kind === 'note' ? 'Record a video' : 'Record it again') + '</button><div class="sh-two">' + (r.kind === 'note' ? '' : '<button type="button" class="soft" id="shKeep" aria-pressed="' + r.keep + '">' + (r.keep ? 'Kept' : 'Keep this one') + '</button>') + '<button type="button" class="soft" id="shDel">Delete</button></div>') + '<p class="sh-mid dim">Only your family and your teacher can open this.<br><span id="shUntil">' + until(r) + '</span></p>', home);
    tipsReady(r.tips, r.kind === 'note' ? null : player($('#shPl'), r)); if (who.view) return;
    $('#shAgain').addEventListener('click', function () { song[kid] = { t: r.song, from: store.songs(kid).indexOf(r.song) >= 0 }; record(r.kind === 'audio' ? 'audio' : 'video'); });
    keeps(r); click('#shDel', undo(r, 'Yes, delete it', home));
  }
  function keeps(r) { var k = $('#shKeep'); if (k) k.addEventListener('click', function () { r.keep = !r.keep; save(r); k.setAttribute('aria-pressed', r.keep); k.textContent = r.keep ? 'Kept' : 'Keep this one'; $('#shUntil').textContent = until(r); }); }

  // ---------- the teacher's side ----------
  var waits = function () { return rows.filter(function (r) { return r.state === 'sent' && !r.answered; }).sort(function (a, b) { return a.at - b.at; }); }; // who has waited longest comes first
  var face = function (r) { return '<i class="sh-f c' + (r.student.charCodeAt(0) + r.student.length) % 4 + '" aria-hidden="true">' + esc(name(r.student).charAt(0)) + '</i>'; };
  var side = function (r) { var W = waits(), A = rows.filter(function (x) { return x.answered; }), mark = function (h) { return r ? h.replace('data-open="' + esc(r.id) + '"', '$& aria-current="true"') : h; };
    return '<h3 class="sh-h">Waiting for you: ' + W.length + '</h3>' + (W.length ? '<ul class="sh-list">' + W.map(function (x) { return mark(line(x, face(x))); }).join('') + '</ul>' : '<p class="dim">All answered.</p>') + (A.length ? '<h3 class="sh-h">Answered</h3><ul class="sh-list old">' + A.map(function (x) { return mark(line(x, face(x))).replace('</small>', ', ' + (x.seen ? 'seen' : 'not seen yet') + '</small>'); }).join('') + '</ul>' : ''); };
  function desk(id, said) {
    var W = waits(), r = id && row(id); if (r) return answer(r, said);
    if (W.length && matchMedia('(min-width:1000px)').matches) return answer(W[0], said);
    go((said ? '<p class="sh-ok" role="status">' + said + '</p>' : '') + '<h2>' + (W.length ? 'Who played for you' : 'All caught up') + '</h2>' + side(), null, true); $('.sh-body').classList.add('list'); click('[data-open]', function (b) { answer(row(b.dataset.open)); });
  }
  function answer(r, said) {
    var n = first(name(r.student)), note = r.kind === 'note', whole = note, t0 = 0, pl, made2;
    go((said ? '<p class="sh-ok" role="status">' + said + '</p>' : '') + '<div class="sh-desk"><aside>' + side(r) + '</aside><section><p class="sh-k">' + esc(r.song) + '</p><h2>' + esc(name(r.student)) + '</h2>' + (note ? '' : '<div id="shPl"></div>') + (r.note ? '<div class="card sh-note"><small>' + esc(n) + (note ? ' asks' : "'s note") + '</small><p>' + esc(r.note) + '</p></div>' : '') +
      (note ? '' : '<div class="sh-tools" role="group" aria-label="How it plays">' + [['1', 'Full speed'], ['.75', 'Slower'], ['.5', 'Half']].map(function (s) { return '<button type="button" data-speed data-v="' + s[0] + '" aria-pressed="' + (s[0] === '1') + '">' + s[1] + '</button>'; }).join('') + '<button type="button" id="shLoop" aria-pressed="false">Loop a part</button></div>') +
      '<div class="sh-more"><div class="sh-two">' + (note ? '' : '<button type="button" class="soft" id="shKeep" aria-pressed="' + r.keep + '">' + (r.keep ? 'Kept' : 'Keep this one') + '</button>') + '<button type="button" class="soft" id="shDel">Delete</button></div><p class="sh-mid dim" id="shUntil">' + until(r) + '</p></div></section>' +
      '<section class="sh-ans"><h3 class="sh-h" id="shAt"></h3>' + (note ? '' : '<div class="pick sh-where" role="group" aria-label="What this tip is about"><button type="button" data-where data-v="" aria-pressed="true">This moment</button><button type="button" data-where data-v="1" aria-pressed="false">All of it</button></div>') + '<div id="shNew"></div><ul class="sh-tips" id="shTips"></ul><button type="button" class="go" id="shSend">Send my answer</button><p class="sh-mid dim">' + esc(n) + "'s family gets an email, and a gold dot shows in the portal.</p></section></div>", function () { clean(); go('<h2>Who played for you</h2>' + side(), null, true); $('.sh-body').classList.add('list'); click('[data-open]', function (b) { answer(row(b.dataset.open)); }); }, true);
    click('.sh-desk aside [data-open]', function (b) { answer(row(b.dataset.open)); });
    var head = function () { if ($('#shAt')) $('#shAt').textContent = whole ? 'Your answer' : 'Your tip at ' + clock(made2 == null ? t0 : made2); };
    if (!note) pl = player($('#shPl'), r, { time: function (t) { t0 = t; head(); } });
    var tips = function () { var A = r.tips.concat(r.draft).sort(function (a, b) { return (a.at == null ? 1e9 : a.at) - (b.at == null ? 1e9 : b.at); }); $('#shTips').innerHTML = A.map(function (t) { return tipLine(t, r.draft.indexOf(t) >= 0); }).join(''); tipsReady(A, pl); $('#shSend').disabled = !r.draft.length; $('#shSend').textContent = r.answered ? 'Send this too' : 'Send my answer';
      click('[data-off]', function (b) { var t = r.draft.filter(function (x) { return x.id === b.dataset.off; })[0]; r.draft = r.draft.filter(function (x) { return x !== t; }); if (t.file) store.drop(t.file); save(r).then(tips); }); };
    var add = function (t) { r.draft.push(Object.assign({ id: store.id(), at: whole ? null : Math.round(made2 * 10) / 10 }, t)); made2 = null; save(r).then(function () { ways(); tips(); }); };
    var ways = function (say) { made2 = null; head(); $('#shNew').innerHTML = '<div class="sh-ways"><button type="button" data-way data-v="voice">' + ico('mic') + 'Talk</button><button type="button" data-way data-v="video">' + ico('cam') + 'Video</button><button type="button" data-way data-v="text">' + ico('pen') + 'Write</button></div>' + (say ? '<p class="sh-say" role="alert">' + esc(say) + '</p>' : ''); click('[data-way]', function (b, v) { if (pl) pl.pause(); made2 = t0; head(); if (v === 'text') words(); else talk(v); }); };
    var words = function (f) { // written, or a few words beside what was just recorded
      $('#shNew').innerHTML = '<div class="sh-new">' + (f ? '<div id="shMine"></div>' : '') + '<label class="field">' + (f ? 'A few words with it, if you like' : 'Your tip') + '<textarea id="shText" maxlength="600"></textarea></label><div class="sh-two"><button type="button" class="soft" id="shNo">' + (f ? 'Try again' : 'Cancel') + '</button><button type="button" class="soft fill" id="shAdd">Add it</button></div></div>';
      var x = $('#shText'), m; if (f) { m = document.createElement(f.kind === 'video' ? 'video' : 'audio'); m.controls = true; m.playsInline = true; var u = URL.createObjectURL(f.blob); m.src = u; $('#shMine').appendChild(m); bye.push(function () { m.pause(); URL.revokeObjectURL(u); }); } else x.focus();
      $('#shNo').addEventListener('click', function () { if (f) { m.pause(); talk(f.kind); } else ways(); });
      $('#shAdd').addEventListener('click', function () { var v = x.value.trim(); if (!f) { if (!v) return x.focus(); return add({ kind: 'text', text: v }); } this.disabled = true; m.pause(); store.putFile(f.blob).then(function (k) { add({ kind: f.kind, text: v, file: k, seconds: f.seconds }); }); });
    };
    var talk = function (kind) {
      if (!can()) return ways("This browser can't record here. Open this page in Chrome or Safari, or write your tip.");
      $('#shNew').innerHTML = '<div class="sh-new" id="shCap"></div>'; capture($('#shCap'), { kind: kind === 'video' ? 'video' : 'audio', max: TALK, hint: 'Press the gold button and talk, or play it for them.', cancel: function () { ways(); }, stuck: function (t) { ways(t); }, done: function (b, s) { words({ kind: kind, blob: b, seconds: s }); } });
    };
    click('[data-where]', function (b, v) { whole = !!v; all('[data-where]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); head(); });
    click('[data-speed]', function (b, v) { pl.speed(+v); all('[data-speed]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); });
    var L = null; if (!note) $('#shLoop').addEventListener('click', function () { if (L && L.b) { L = null; pl.loop(); this.textContent = 'Loop a part'; } else if (L && t0 > L.a + .4) { L.b = t0; pl.loop(L.a, L.b); this.textContent = 'Stop the loop'; } else { L = { a: t0 }; pl.loop(L.a); this.textContent = 'From ' + clock(L.a) + ' to here'; } this.setAttribute('aria-pressed', !!L); });
    $('#shSend').addEventListener('click', function () { this.disabled = true; r.tips = r.tips.concat(r.draft).sort(function (a, b) { return (a.at == null ? 1e9 : a.at) - (b.at == null ? 1e9 : b.at); }); r.draft = []; r.answered = tools.now(); r.seen = false; save(r).then(function () { var W = waits(); sentTo(r, W[0]); }); });
    keeps(r); click('#shDel', undo(r, 'Yes, delete it', function () { desk(); })); ways(); tips();
  }
  function sentTo(r, next) {
    var n = first(name(r.student));
    go('<div class="sh-done"><span>' + ico('check') + '</span><h2>Sent to ' + esc(n) + '</h2>' + (next ? '<button type="button" class="go" id="shNext">Next: ' + esc(first(name(next.student))) + '</button>' : '<p>Everyone has an answer.</p>') + (store.preview ? '<button type="button" class="soft" id="shSee">See it as ' + esc(n) + '</button>' : '') + '<button type="button" class="' + (next ? 'soft' : 'go') + '" id="shEnd">Done</button></div>');
    if (next) $('#shNext').addEventListener('click', function () { answer(next); }); $('#shEnd').addEventListener('click', shut); if ($('#shSee')) $('#shSee').addEventListener('click', function () { store.other(r.student); });
  }

  // ---------- what portal.js asks for ----------
  function load(D, view) {
    var list = D.students.slice(), payer = D.payers && D.payers[0]; who = { D: D, view: !!view, teacher: !!D.teacher && !view, students: list, parent: !!payer && !list.some(function (s) { return s.name === payer.name; }) };
    if (who.teacher) who.students = (D.roster || []).map(function (s) { return { id: s.id, name: s.name }; });
    return store.list(who.teacher ? null : list.map(function (s) { return s.id; })).then(function (a) { rows = a.rows.filter(function (r) { return who.teacher ? name(r.student) : !view || r.state === 'sent'; }); yes = a.yes; if (!who.teacher && !view) return flush(); }, function () { rows = []; });
  }
  addEventListener('online', function () { if (!who.teacher && !who.view) flush(); });
  return {
    load: load,
    news: function () { return !who.teacher && !who.view && rows.some(fresh); },
    waiting: waits,
    line: function (r) { return { id: r.id, name: name(r.student), about: r.song + ', ' + kindOf(r) }; },
    card: function () {
      var n = rows.filter(fresh).length;
      if (who.view) return rows.length ? '<div class="card"><h3>Shared playing</h3><p class="dim" style="margin-top:8px">' + rows.length + (rows.length === 1 ? ' thing' : ' things') + ' shared so far.</p><div class="row"><button type="button" class="soft" data-do="share">See it</button></div></div>' : '';
      return '<div class="card sh-card"><h3>Share your playing' + (n ? '<i class="sh-new-dot"></i>' : '') + '</h3><p class="dim">' + (n ? 'Your tips are here, right on the moments they help.' : 'Record yourself at the piano. Get tips on the exact moment they help.') + '</p><button type="button" class="go" data-do="share"' + (n ? ' data-id="news"' : '') + '>' + (n ? 'See your tips' : 'Record and send') + '</button></div>';
    },
    open: function (id, t, then) {
      tools = t; after = then || after; kid = '';
      if (!box) { box = document.createElement('dialog'); box.className = 'sh-box'; box.setAttribute('aria-label', 'Share your playing'); document.body.appendChild(box);
        box.addEventListener('cancel', function (e) { if (busy) e.preventDefault(); }); box.addEventListener('close', function () { clean(); box.innerHTML = ''; document.documentElement.classList.remove('sh-open'); after(); }); addEventListener('beforeunload', function (e) { if (busy) e.preventDefault(); }); }
      document.documentElement.classList.add('sh-open'); box.showModal();
      if (who.teacher) desk(id); else { var f = id === 'news' && rows.filter(fresh); if (f && f.length === 1) feedback(f[0]); else home(); }
    }
  };
})(window.SHARE_STORE) : null;
