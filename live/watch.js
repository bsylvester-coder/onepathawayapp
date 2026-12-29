// What a student's One Path Away looks like right now, for the teacher in that lesson (Bryant, Dec 23). It only looks:
// the page is redrawn inside a frame where no script can run and nothing can be pressed. The changes come from the
// student's device through the lesson call, handed over by the lesson room page around this one.
(() => {
const HOME = /^https:\/\/(lessons\.durhammusicacademy\.com|dma-lesson-room\.netlify\.app)$/, ok = o => o === location.origin || HOME.test(o);
const fit = document.getElementById('fit'), page = document.getElementById('page'), note = document.getElementById('note');
let D = null, map = new Map, num = new WeakMap, parts = new Map, epoch = 0, want = 0, W = 390, H = 844, home = '', stuck = 0;
const up = (k, more) => { if (parent !== window && home) parent.postMessage({ opa: 1, k, ...more }, home); };
const tell = t => { note.textContent = t; note.hidden = !t; };
const BAD = new Set(['script', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'frame', 'frameset', 'audio', 'video', 'source', 'template', 'noscript', 'animate', 'set', 'animatemotion', 'animatetransform']);
const fair = (n, v) => !/^on/i.test(n) && !/^(srcdoc|action|formaction|ping|srcset|poster|target)$/i.test(n) && (!/href$/i.test(n) || v[0] === '#') && (n !== 'src' || /^data:image\//.test(v) || !/^([a-z][a-z0-9+.-]*:|\/\/|\\)/i.test(v));
function attr(el, n, v){ try { if (v === null) el.removeAttribute(n); else if (typeof v === 'string' && fair(n, v)) el.setAttribute(n === 'xlink:href' ? 'href' : n, v); } catch (e) {} }
function val(el, v){ if (el.tagName === 'SELECT') el.selectedIndex = v; else if (typeof v === 'boolean') el.checked = v; else el.value = v; }
function build(o, after){
  if (Array.isArray(o)) { const t = D.createTextNode(String(o[1])); map.set(o[0], t); num.set(t, o[0]); return t; }
  const g = /^[a-z][a-z0-9-]*$/i.test(o.g) && !BAD.has(o.g.toLowerCase()) ? o.g : 'span', el = o.s ? D.createElementNS('http://www.w3.org/2000/svg', g) : D.createElement(g); map.set(o.i, el); num.set(el, o.i);
  for (const n in o.a || {}) attr(el, n, o.a[n]);
  if (o.z) el.textContent = ''; for (const c of o.c || []) el.append(build(c, after));
  if (o.v !== undefined) val(el, o.v); if (o.y) after.push(() => { el.scrollLeft = o.y[0]; el.scrollTop = o.y[1]; }); return el;
}
const lose = n => { away.delete(n); const i = num.get(n); if (i && map.get(i) === n) map.delete(i); n.childNodes.forEach(lose); };
// The teacher can scroll on the student's page (Bryant, Dec 28). It moves this copy and nothing on the student's device. away: the parts moved here,
// and where the student has each of them, which is where they go back to.
const away = new Map, back = document.getElementById('back'), bring = document.getElementById('bring'), both = document.getElementById('both');
let scale = 1;
const root = () => D.scrollingElement || D.documentElement, isRoot = el => el === root();
const put = (el, x, y) => el.scrollTo({ left: x, top: y, behavior: 'instant' });
const shown = () => { both.hidden = !away.size; };
function theirs(el, x, y){ if (away.has(el)) { away.set(el, [x, y]); if (Math.abs(el.scrollLeft - x) < 3 && Math.abs(el.scrollTop - y) < 3) { away.delete(el); shown(); } } else put(el, x, y); }
function rejoin(){ for (const [el, [x, y]] of away) if (el.isConnected) put(el, x, y); away.clear(); shown(); }
// The part under the pointer that can still move that way, inside out, then the page itself
function part(x, y, dx, dy){
  const can = el => { const mx = el.scrollWidth - el.clientWidth, my = el.scrollHeight - el.clientHeight; return dy && my > 1 && (dy > 0 ? el.scrollTop < my - 1 : el.scrollTop > 0) || dx && mx > 1 && (dx > 0 ? el.scrollLeft < mx - 1 : el.scrollLeft > 0); };
  const hits = [...D.body.querySelectorAll('*')].filter(el => { if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) return false; const r = el.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false; const s = page.contentWindow.getComputedStyle(el); return s.visibility !== 'hidden' && /auto|scroll/.test((dy ? s.overflowY : '') + (dx ? s.overflowX : '')); });
  return hits.reverse().find(can) || (can(root()) ? root() : null);
}
let held = null, heldAt = 0;
function scroll(cx, cy, dx, dy){
  if (!D || !note.hidden) return; const r = fit.getBoundingClientRect(); dx /= scale; dy /= scale; if (Math.abs(dx) < Math.abs(dy)) dx = 0; else dy = 0;
  // one gesture stays with the part it started on
  if (!held || !held.isConnected || performance.now() - heldAt > 350) held = part((cx - r.left) / scale, (cy - r.top) / scale, dx, dy); heldAt = performance.now(); if (!held) return;
  const was = [held.scrollLeft, held.scrollTop]; put(held, was[0] + dx, was[1] + dy); if (!away.has(held) && (held.scrollLeft !== was[0] || held.scrollTop !== was[1])) { away.set(held, was); shown(); }
}
addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); const k = e.deltaMode === 1 ? 30 : e.deltaMode ? innerHeight : 1; scroll(e.clientX, e.clientY, (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k, (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k); }, { passive: false });
let finger = null;
addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; finger = [e.pointerId, e.clientX, e.clientY]; held = null; try { document.documentElement.setPointerCapture(e.pointerId); } catch (x) {} });
addEventListener('pointermove', e => { if (!finger || finger[0] !== e.pointerId) return; const dx = finger[1] - e.clientX, dy = finger[2] - e.clientY; if (Math.abs(dx) + Math.abs(dy) < 3) return; finger = [e.pointerId, e.clientX, e.clientY]; heldAt = performance.now(); scroll(e.clientX, e.clientY, dx, dy); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { finger = null; });
addEventListener('keydown', e => { const d = { ArrowDown: 80, ArrowUp: -80, PageDown: innerHeight * .8, PageUp: -innerHeight * .8 }[e.key]; if (d) { e.preventDefault(); held = null; scroll(innerWidth / 2, innerHeight / 2, 0, d); } });
back.addEventListener('click', rejoin);
bring.addEventListener('click', () => { for (const el of away.keys()) { const i = isRoot(el) ? 0 : num.get(el); if (i !== undefined) up('move', { i, x: el.scrollLeft, y: el.scrollTop }); } });
// A tap by the student shows where that spot is now, wherever the teacher has scrolled to
function moved(x, y){ for (const [el, [tx, ty]] of away) { const r = isRoot(el) ? null : el.getBoundingClientRect(); if (r && (x < r.left || x > r.right || y < r.top || y > r.bottom)) continue; x += tx - el.scrollLeft; y += ty - el.scrollTop; } return [x, y]; }
function lay(){ const s = scale = Math.min(innerWidth / W, innerHeight / H); fit.style.width = W + 'px'; fit.style.height = H + 'px'; fit.style.transform = `translate(${(innerWidth - W * s) / 2}px,${(innerHeight - H * s) / 2}px) scale(${s})`; }
function dot(x, y, big){ const d = document.createElement('i'); d.className = big ? 'dot' : 'dot go'; d.style.left = x + 'px'; d.style.top = y + 'px'; fit.append(d); setTimeout(() => d.remove(), 900); }
function draw(d){
  const after = []; if (Array.isArray(d.s)) { let e = D.getElementById('late'); if (!e) { e = D.createElement('style'); e.id = 'late'; D.head.append(e); } e.textContent = d.s.join('\n').replace(/@import[^;]*;/gi, ''); } if (d.w) { [W, H] = d.w.map(n => Math.max(200, Math.min(5000, +n || 400))); lay(); up('size', { w: W, h: H }); }
  if (d.p === 1) { away.clear(); shown(); map.clear(); D.body.replaceChildren(); tell('They have a private page open. You see the app again when they leave it.'); return; }
  if (d.all) { const r = root(), mine = away.has(r) && [r.scrollLeft, r.scrollTop]; away.clear(); map.clear(); map.set(0, D.documentElement); map.set(1, D.body); for (const [el, a] of [[D.documentElement, d.h], [D.body, d.b]]) { for (const x of [...el.attributes]) el.removeAttribute(x.name); for (const n in a) attr(el, n, a[n]); } D.body.replaceChildren(...d.c.map(c => build(c, after))); after.push(() => { put(r, d.y[0], d.y[1]); if (mine) { put(r, ...mine); away.set(r, d.y); } shown(); }); tell(''); }
  else {
    for (const [i, c] of d.c || []) { const el = map.get(i); if (!el) throw Error('lost'); const was = [...el.childNodes], now = c.map(k => { if (typeof k !== 'number') return build(k, after); const n = map.get(k); if (!n) throw Error('lost'); return n; }); const keep = new Set(now); for (const n of was) if (!keep.has(n)) { lose(n); n.remove(); }
      let at = el.firstChild; for (const n of now) { if (n === at) at = at.nextSibling; else el.insertBefore(n, at); } }
    for (const [i, n, v] of d.a || []) { const el = map.get(i); if (el) attr(el, n, v); }
    for (const [i, t] of d.t || []) { const n = map.get(i); if (n) n.data = t; }
    for (const [i, v] of d.v || []) { const el = map.get(i); if (el) val(el, v); }
    for (const [i, x, y] of d.y || []) after.push(() => { const el = i ? map.get(i) : root(); if (el) theirs(el, x, y); });
    if (d.n) rejoin(); shown();
  }
  after.forEach(f => f()); for (const p of d.p || []) dot(...moved(p[0], p[1]), p[2]);
}
async function read(p){ let s = atob(p.s.join('')); const b = Uint8Array.from(s, c => c.charCodeAt(0)); return JSON.parse(p.z ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(b)); }
let run = Promise.resolve();
function bit(m){
  if (![m.e, m.f, m.i, m.n].every(Number.isInteger) || typeof m.s !== 'string' || m.n > 800 || m.i >= m.n || m.e < epoch) return;
  if (m.e > epoch) { epoch = m.e; want = 0; parts.clear(); }
  if (m.f < want) return; let p = parts.get(m.f); if (!p) parts.set(m.f, p = { s: Array(m.n), left: m.n, z: m.z }); if (p.s[m.i] === undefined) { p.s[m.i] = m.s; p.left--; }
  while (parts.get(want) && !parts.get(want).left) { const q = parts.get(want), e = epoch, f = want; parts.delete(want++); run = run.then(async () => { if (e !== epoch) return; draw(await read(q)); up('ack', { f: e + ':' + f }); }).catch(() => { if (e === epoch) again(); }); }
  clearTimeout(stuck); if (parts.size) stuck = setTimeout(again, 1800);
}
// Something got lost: ask for the whole page again, and ignore the rest of this round
function again(){ parts.clear(); want = Infinity; up('again'); }
addEventListener('message', e => { const m = e.data; if (e.source !== parent || !ok(e.origin) || !m || m.opa !== 1) return; home = e.origin;
  if (m.k === 'hi') { if (D) up('ready'); } else if (m.k === 'bit' && D) bit(m); else if (m.k === 'clear') { parts.clear(); epoch = 0; want = 0; map.clear(); away.clear(); shown(); if (D) D.body.replaceChildren(); tell('Opening the app'); } });
addEventListener('resize', lay);
// The app's own styles, the ones in files of their own too (songs, improvising, just the music), so it looks the same here
fetch('../index.html').then(r => r.text()).then(t => { const x = new DOMParser().parseFromString(t, 'text/html'), css = [...x.querySelectorAll('style,link[rel=stylesheet]')].filter(s => s.tagName === 'STYLE' || /^[\w-]+\.css(\?[\w.=-]*)?$/.test(s.getAttribute('href'))).map(s => s.outerHTML).join('') + '<link rel="stylesheet" href="live/lesson.css">', font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500;600;700;800&display=swap">';
  page.addEventListener('load', () => { D = page.contentDocument; lay(); if (home) up('ready'); }, { once: true }); page.srcdoc = '<!doctype html><html><head><base href="' + location.origin + '/">' + font + css + '<style>*{scrollbar-width:none!important}</style></head><body></body></html>'; }).catch(() => tell("The app's look didn't load. Close this and open it again."));
})();
