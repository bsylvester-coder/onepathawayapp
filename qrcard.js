// One student's QR code as a picture: the code, the student's name under it, one line on what it does.
// Bryant (Dec 28): "make sure it looks like this with their name on the bottom, so I can tell them apart from each other."
// Same layout as the sign-in cards he already prints. Used by the student portal and by Students in the app. It only draws: no code is made or changed here.
(function () {
  var INK = '#263439', FONT = 'OPA Marcellus', font = null, here = false;
  function ready() { // the letters are fetched when a code is opened, so they are there by the time it is saved
    if (!font) font = (window.FontFace && document.fonts ? new FontFace(FONT, 'url(fonts/Marcellus-Regular.ttf)').load().then(function (f) { document.fonts.add(f); }) : Promise.reject())
      .then(function () { here = true; }, function () { font = null; });
    return font;
  }
  function draw(q, name) {
    var v = document.createElement('canvas'), x = v.getContext('2d'), n = q.getModuleCount(), c = 1125 / n, at = function (k) { return Math.round(187.5 + k * c); }, size = 146, face = 'px "' + FONT + '", Georgia, serif';
    v.width = 1500; v.height = 1875; x.fillStyle = '#fff'; x.fillRect(0, 0, 1500, 1875); x.fillStyle = INK;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(at(j), at(i), at(j + 1) - at(j), at(i + 1) - at(i));
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    do { size -= 2; x.font = size + face; } while (size > 40 && x.measureText(name).width > 1200);
    x.fillText(name, 750, 1550); x.font = 64 + face; x.fillText('Scan to sign in to One Path Away', 750, 1677);
    return v;
  }
  function save(q, name) {
    var go = function () { var a = document.createElement('a'); a.href = draw(q, name).toDataURL('image/png'); a.download = name.replace(/[\\/:*?"<>|]+/g, ' ') + ' sign-in QR code.png'; document.body.appendChild(a); a.click(); a.remove(); };
    if (here) go(); else Promise.race([ready(), new Promise(function (ok) { setTimeout(ok, 3000); })]).then(go);
  }
  window.opaQrCard = { ready: ready, draw: draw, save: save };
})();
