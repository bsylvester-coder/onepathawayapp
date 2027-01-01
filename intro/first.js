/* Plays the app's opening video in front of start.html, then shows the page. Bryant, Jan 1, 2027: "when you click on one path away, the video should play.
   And then it should open up the thing about finding your path". He means One Path Away App in his website's menu (plans.html, which sends a new person here) and
   Find Your Path. It plays on every arrival, but not on Back and not from the plans page's own link here (start.html#again).
   A browser may refuse sound until the page is tapped: it starts silent with "Tap for sound", as in the app. The piano fades out on Skip, as in the app
   (ISND in index.html says why the sound is its own file). A video that won't play never keeps anyone out. New videos or sound: change V here too. */
window.OPA_FIRST = function (then) {
  var V = '31', how = '', d = document;
  try { how = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
  if (how === 'back_forward' || location.hash === '#again' || /bot|crawl|spider/i.test(navigator.userAgent)) { then(); return; }
  var box = d.createElement('div'); box.className = 'opa-intro auto'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Intro'); box.tabIndex = -1;
  box.innerHTML = '<video playsinline preload="auto" disablepictureinpicture></video><div class="intro-logo" role="img" aria-label="Durham Music Academy"></div>' +
    '<div class="intro-start"><h2>You\u2019re One Path Away</h2><button type="button" id="introGo" aria-label="Play the intro, with sound"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 6.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><p>Hear the path, then see it</p></div>' +
    '<button type="button" class="intro-sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Tap for sound</button><button type="button" class="intro-skip">Skip</button>';
  d.body.appendChild(box); d.documentElement.classList.add('intro-on');
  var v = box.querySelector('video'), on = true, ctx = null, buf = null, off = 0, src = null, gain = null, at = -1, still = 0, c = box.classList;
  function state(s) { c.remove('auto', 'playing', 'quiet'); if (s) s.split(' ').forEach(function (x) { c.add(x); }); }
  function wake() { try { if (ctx && ctx.state !== 'running') { var r = ctx.resume(); if (r && r.catch) r.catch(function () {}); } } catch (e) {} }
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    fetch('intro/intro-sound.mp3?v=' + V).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (y, n) { var p = ctx.decodeAudioData(b, y, n); if (p && p.catch) p.catch(n); }); })
      .then(function (b) { var s = b.getChannelData(0), i = 0, o; while (i < s.length && Math.abs(s[i]) < .02) i++; o = i / b.sampleRate - .7016; off = Math.abs(o) < .2 ? o : 0; buf = b; sound(); }).catch(function () {});
  } catch (e) {}
  // the app's sound engine way: the picture is silent, the piano plays beside it
  function start() {
    var t = v.currentTime, n = ctx.currentTime, p = t + Math.min(.4, ctx.outputLatency || 0); if (p > buf.duration - .05) return;
    src = ctx.createBufferSource(); gain = ctx.createGain(); src.buffer = buf; gain.gain.setValueAtTime(t > .6 ? 0 : 1, n); if (t > .6) gain.gain.linearRampToValueAtTime(1, n + .03);
    src.connect(gain); gain.connect(ctx.destination); src.start(0, Math.max(0, p + off)); v.muted = true; mine = true;
  }
  var mine = false;
  function sound() {
    if (!on || src || !buf || !c.contains('playing') || c.contains('quiet') || v.paused || v.seeking || v.ended || ctx.state !== 'running') return;
    if (mine || v.currentTime <= .6) start();
  }
  function hush() { if (!src) return; var s = src, g = gain, n = ctx.currentTime; src = gain = null; try { g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(Math.min(1, Math.max(0, g.gain.value)), n); g.gain.setTargetAtTime(0, n, .07); s.stop(n + .6); } catch (e) {} }
  function play(quiet) {
    v.muted = quiet; if (!quiet) wake();
    var p = v.play(), ok = function () { if (on && !v.paused) { state(quiet ? 'playing quiet' : 'playing'); sound(); } };
    if (!p || !p.then) { ok(); return; }
    p.then(ok, function (e) { if (!on || !c.contains('auto')) return; if (e && e.name === 'NotAllowedError' && !quiet) play(true); else if (!v.error) { state(''); go.focus({ preventScroll: true }); } });
  }
  function close() {
    if (!on) return; on = false; clearInterval(watch); removeEventListener('keydown', keys, true);
    if (!src && !v.paused && !v.ended && !v.muted) { var t0 = performance.now(), r = setInterval(function () { var k = 1 - (performance.now() - t0) / 300; if (k > 0) v.volume = k * k; else { v.pause(); clearInterval(r); } }, 12); } else { hush(); v.pause(); }
    then(); d.documentElement.classList.remove('intro-on'); c.add('out');
    setTimeout(function () { v.removeAttribute('src'); v.load(); box.remove(); if (ctx) ctx.close().catch(function () {}); }, 750);
  }
  function loud() { mine = false; v.muted = false; wake(); if (c.contains('quiet')) v.currentTime = 0; state('playing'); var p = v.play(); if (p && p.catch) p.catch(function () { close(); }); }
  var go = box.querySelector('#introGo'), skip = box.querySelector('.intro-skip'), snd = box.querySelector('.intro-sound');
  function keys(e) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); var other = c.contains('quiet') ? snd : c.contains('playing') || c.contains('auto') ? skip : go; (d.activeElement === skip ? other : skip).focus(); }
  }
  addEventListener('keydown', keys, true);
  skip.addEventListener('click', function (e) { e.stopPropagation(); close(); });
  go.addEventListener('click', function (e) { e.stopPropagation(); loud(); });
  box.addEventListener('click', function () { if (on && c.contains('quiet')) loud(); });
  ['playing', 'timeupdate'].forEach(function (n) { v.addEventListener(n, sound); });
  ['pause', 'waiting', 'seeking', 'emptied'].forEach(function (n) { v.addEventListener(n, hush); });
  v.addEventListener('timeupdate', function () { c.toggle('lg', v.currentTime > .3); });
  v.addEventListener('ended', close); v.addEventListener('error', close);
  d.addEventListener('visibilitychange', function () { if (!on || !c.contains('playing') || v.ended) return; if (d.hidden) v.pause(); else if (v.paused) { state(''); } });
  // nothing comes, or it stops halfway: after 8 seconds they get the page instead
  var watch = setInterval(function () { if (d.hidden || v.currentTime !== at || !(c.contains('playing') || c.contains('auto'))) { at = v.currentTime; still = 0; return; } if (++still >= 8) close(); }, 1000);
  var w = innerWidth, h = innerHeight; v.src = 'intro/intro-' + (h > w ? 'phone' : 'wide') + '.mp4?v=' + V; v.load(); box.focus({ preventScroll: true });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) state(''); else play(false);
};
