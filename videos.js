// ===== Video lessons, all in one place (Bryant, Dec 30) =====
// "add these video lesson into the one path away app", "so its easy to find". The same lessons as the student portal's Learn tab,
// in the same groups and order, from the same list (portal_watch, or portal_code_watch for a QR code), so a lesson added or
// swapped there shows here too. The server answers only students, parents and the teacher who are on the portal: anyone else
// gets no button, and the lessons' addresses are never in this page.
(() => {
  const q = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clock = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const many = s => { const n = s.videos.length, m = Math.max(1, Math.round(s.videos.reduce((t, v) => t + v.seconds, 0) / 60)); return n + (n === 1 ? ' lesson, ' : ' lessons, ') + m + (m === 1 ? ' minute' : ' minutes'); };
  let sets = null, state = '', forId = null, asked = 0, openSet = -1, find = '', now = null;

  // the Home button shows only for someone the server gives the lessons to; the last answer is kept on the device
  function button(on){
    const a = q('#hmVid'); if (!a || a.hidden === !on) return;
    a.hidden = !on; const m = q('#libMenu'); if (m && !m.hidden) hrLayout(true);
  }
  function check(again){
    if (!opaUser || !opaSb) { if (!opaUser) { sets = null; forId = null; state = ''; button(false); close(); paint(); } return; }
    const id = opaUser.id, key = 'opaVids:' + id;
    if (forId !== id) { forId = id; sets = null; state = ''; asked = 0; openSet = -1; find = ''; const f = q('#vlFind'); if (f) f.value = ''; }
    let was = null; try { was = localStorage.getItem(key); } catch (e) {}
    button(was === '1' || !!(sets && sets.length));
    if (state === 'asking' || (!again && asked && Date.now() - asked < 300000)) return;
    state = 'asking'; asked = Date.now(); paint();
    (opaUser.code ? opaSb.rpc('portal_code_watch', { p_session: opaCode.s }) : opaSb.rpc('portal_watch')).then(r => {
      if (forId !== id) return;
      const no = !!r.error && /no_access|not_linked|sign_in/.test(r.error.message || '');
      if (r.error && !no) { state = 'lost'; asked = 0; paint(); return; }
      sets = no ? [] : (Array.isArray(r.data) ? r.data : []).filter(s => s && Array.isArray(s.videos) && s.videos.length);
      state = sets.length ? 'ready' : 'none';
      try { if (sets.length) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch (e) {}
      button(!!sets.length); paint();
    }, () => { if (forId !== id) return; state = 'lost'; asked = 0; paint(); });
  }

  const row = (i, k, v) => '<li><button type="button" class="vl-row" data-vl="' + i + '.' + k + '"><span class="vl-num">' + (k + 1) + '</span><span class="vl-nm">' + esc(v.title) + '</span><span class="vl-len">' + clock(v.seconds) + '</span></button></li>';
  const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function list(){
    const want = find.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let part = '', out = '';
    sets.forEach((s, i) => {
      const hits = s.videos.map((v, k) => [v, k]).filter(([v]) => { const t = (s.title + ' ' + (s.part || '') + ' ' + v.title).toLowerCase(); return want.every(w => t.includes(w)); });
      if (!hits.length) return;
      const open = want.length > 0 || i === openSet;
      if (s.part && s.part !== part) out += '<h3 class="vl-part">' + esc(s.part) + '</h3>';
      part = s.part || part;
      out += '<section class="vl-set"><h4><button type="button" data-vlset="' + i + '" aria-expanded="' + open + '"' + (want.length ? ' disabled' : '') + '><span><b>' + esc(s.title) + '</b><i>' + many(s) + '</i></span>' + chevron + '</button></h4>' +
        (open ? (s.note ? '<p class="vl-note">' + esc(s.note) + '</p>' : '') + '<ol>' + hits.map(([v, k]) => row(i, k, v)).join('') + '</ol>' : '') + '</section>';
    });
    return out || '<p class="vl-say">No lesson has those words. Try one word, like scale or notes.</p>';
  }
  function paint(){
    const host = q('#vlBody'); if (!host) return;
    const box = q('#vlList'), search = q('#vlSearch');
    search.hidden = state !== 'ready' && !(sets && sets.length);
    if (sets && sets.length) box.innerHTML = list();
    else box.innerHTML = '<p class="vl-say">' + (!opaUser ? 'Sign in to watch the video lessons.' : state === 'none' ? 'Video lessons are for Durham Music Academy students. Sign in with your student code, or the email you use for lessons.' : state === 'lost' ? 'The lessons didn’t load. Check your connection.' : 'Getting your lessons...') + '</p>' +
      (state === 'lost' ? '<button type="button" class="id-main vl-again" data-vlagain>Try again</button>' : '');
  }
  function render(){ try { opaClient(); } catch (e) {} paint(); check(); }

  // one lesson on its own page, with the one before and the one after
  function play(i, k){
    const s = sets && sets[i], v = s && s.videos[k]; if (!v) return;
    try { fsVidClose(); } catch (e) {}
    try { stopAllSound(); } catch (e) {}
    now = [i, k];
    const pg = q('#vlPage'), ok = /^\w{6,20}$/.test(v.file || '');
    q('#vlTitle').textContent = 'Lesson ' + (k + 1) + ' of ' + s.videos.length;
    q('#vlPlay').innerHTML = ok ? '<iframe src="https://app.membership.io/file/' + v.file + '/embed" title="' + esc(v.title) + '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>' : '<p>This lesson isn’t ready yet.</p>';
    q('#vlName').innerHTML = '<b>' + esc(v.title) + '</b><br>' + esc(s.title);
    const prev = q('#vlPrev'), next = q('#vlNext');
    prev.hidden = k === 0; next.hidden = k >= s.videos.length - 1;
    if (!next.hidden) next.textContent = 'Next: ' + s.videos[k + 1].title;
    pg.hidden = false; pg.scrollTop = 0; q('#vlBack').focus({ preventScroll: true });
  }
  // leaving the page takes the player out, so it stops
  function close(){ const pg = q('#vlPage'); if (!pg || pg.hidden) return; pg.hidden = true; q('#vlPlay').innerHTML = ''; now = null; }

  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-vl],[data-vlset],[data-vlagain],#vlBack,#vlPrev,#vlNext'); if (!t) return;
    if (t.dataset.vl) { const [i, k] = t.dataset.vl.split('.').map(Number); play(i, k); }
    else if (t.dataset.vlset) { const i = Number(t.dataset.vlset); openSet = openSet === i ? -1 : i; paint(); const b = q('[data-vlset="' + i + '"]'); if (b) { b.focus({ preventScroll: true }); const y = b.getBoundingClientRect().top; if (openSet === i && (y < 70 || y > innerHeight * .6)) scrollBy(0, y - 80); } }
    else if (t.hasAttribute('data-vlagain')) check(true);
    else if (t.id === 'vlBack') { const n = now; close(); const b = n && q('[data-vl="' + n[0] + '.' + n[1] + '"]'); if (b) b.focus(); }
    else if (now) play(now[0], now[1] + (t.id === 'vlNext' ? 1 : -1));
  });
  document.addEventListener('input', e => { if (e.target.id === 'vlFind') { find = e.target.value; if (sets && sets.length) q('#vlList').innerHTML = list(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('hashchange', close);
  window.opaVids = { render, check };
  check();
  if (location.hash === '#videos') route();
})();
