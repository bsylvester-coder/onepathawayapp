/* One sign-in for the teacher (Bryant, Dec 29: "I shouldn't have to put another password in just to get in"). His links to the Session Room open it
   with the sign-in he already has here. It goes in the body of a form, never in an address, and the room asks the database whose it is, so anyone
   else's sign-in opens nothing. With no sign-in here, in a preview or in the iPhone app, the link opens the room's page as it always did. */
(function () {
  var ROOM = 'https://dma-lesson-room.netlify.app/teacher.html', going = false;
  var plain = /^deploy-preview-|^localhost$/.test(location.hostname) || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  function open(sb, target) {
    target = target || (window.top !== window ? '_top' : '_self'); if (going) return; going = true; setTimeout(function () { going = false; }, 1500);
    var go = function (key) {
      if (!key) { if (target === '_blank') window.open(ROOM, '_blank', 'noopener'); else if (target === '_top') window.top.location.href = ROOM; else location.assign(ROOM); return; }
      var f = document.createElement('form'), i = document.createElement('input'); f.method = 'post'; f.action = new URL('/api/login', ROOM).href; f.target = target; f.hidden = true; if (target === '_blank') f.rel = 'noopener';
      i.type = 'hidden'; i.name = 'key'; i.value = key; f.append(i); document.body.append(f); f.submit(); f.remove();
    };
    if (plain || !sb) return go('');
    sb.auth.getSession().then(function (r) { go(r.data && r.data.session && r.data.session.access_token || ''); }, function () { go(''); });
  }
  var who = function () { return window.OPA_ROOM_IN.sb || window.opaSb; }; // the page's own sign-in: opaSb in the app itself
  window.OPA_ROOM_IN = { page: ROOM, sb: null, open: function (target) { open(who(), target); } };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="' + ROOM + '"]'); if (!a || plain || !who() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); open(who(), a.target);
  });
})();
