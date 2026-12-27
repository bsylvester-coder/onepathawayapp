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
const lose = n => { const i = num.get(n); if (i && map.get(i) === n) map.delete(i); n.childNodes.forEach(lose); };
function lay(){ const s = Math.min(innerWidth / W, innerHeight / H); fit.style.width = W + 'px'; fit.style.height = H + 'px'; fit.style.transform = `translate(${(innerWidth - W * s) / 2}px,${(innerHeight - H * s) / 2}px) scale(${s})`; }
function dot(x, y, big){ const d = document.createElement('i'); d.className = big ? 'dot' : 'dot go'; d.style.left = x + 'px'; d.style.top = y + 'px'; fit.append(d); setTimeout(() => d.remove(), 900); }
function draw(d){
  const after = []; if (d.w) { [W, H] = d.w.map(n => Math.max(200, Math.min(5000, +n || 400))); lay(); up('size', { w: W, h: H }); }
  if (d.p === 1) { map.clear(); D.body.replaceChildren(); tell('They have a private page open. You see the app again when they leave it.'); return; }
  if (d.all) { map.clear(); map.set(0, D.documentElement); map.set(1, D.body); for (const [el, a] of [[D.documentElement, d.h], [D.body, d.b]]) { for (const x of [...el.attributes]) el.removeAttribute(x.name); for (const n in a) attr(el, n, a[n]); } D.body.replaceChildren(...d.c.map(c => build(c, after))); after.push(() => page.contentWindow.scrollTo(d.y[0], d.y[1])); tell(''); }
  else {
    for (const [i, c] of d.c || []) { const el = map.get(i); if (!el) throw Error('lost'); const was = [...el.childNodes], now = c.map(k => { if (typeof k !== 'number') return build(k, after); const n = map.get(k); if (!n) throw Error('lost'); return n; }); const keep = new Set(now); for (const n of was) if (!keep.has(n)) { lose(n); n.remove(); }
      let at = el.firstChild; for (const n of now) { if (n === at) at = at.nextSibling; else el.insertBefore(n, at); } }
    for (const [i, n, v] of d.a || []) { const el = map.get(i); if (el) attr(el, n, v); }
    for (const [i, t] of d.t || []) { const n = map.get(i); if (n) n.data = t; }
    for (const [i, v] of d.v || []) { const el = map.get(i); if (el) val(el, v); }
    for (const [i, x, y] of d.y || []) after.push(() => { if (!i) page.contentWindow.scrollTo(x, y); else { const el = map.get(i); if (el) { el.scrollLeft = x; el.scrollTop = y; } } });
  }
  after.forEach(f => f()); for (const p of d.p || []) dot(p[0], p[1], p[2]);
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
  if (m.k === 'hi') { if (D) up('ready'); } else if (m.k === 'bit' && D) bit(m); else if (m.k === 'clear') { parts.clear(); epoch = 0; want = 0; map.clear(); if (D) D.body.replaceChildren(); tell('Opening the app'); } });
addEventListener('resize', lay);
// The app's own styles, so it looks the same here
fetch('../index.html').then(r => r.text()).then(t => { const x = new DOMParser().parseFromString(t, 'text/html'), css = [...x.querySelectorAll('style')].map(s => s.outerHTML).join(''), font = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@400;500;600;700;800&display=swap">';
  page.addEventListener('load', () => { D = page.contentDocument; lay(); if (home) up('ready'); }, { once: true }); page.srcdoc = '<!doctype html><html><head><base href="' + location.origin + '/">' + font + css + '<style>*{scrollbar-width:none!important}</style></head><body></body></html>'; }).catch(() => tell("The app's look didn't load. Close this and open it again."));
})();
